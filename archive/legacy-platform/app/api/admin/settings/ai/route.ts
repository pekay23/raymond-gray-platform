import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { encryptString, decryptString, maskSecret } from "@/lib/crypto";
import { resolveAIConfig, activeAIProvider, type AIProvider } from "@/lib/ai";

const PROVIDERS: AIProvider[] = ["gemini", "openrouter", "openai"];

// Sentinel sent by the client to mean "leave this key unchanged".
const UNCHANGED = "__UNCHANGED__";

async function guard() {
  const session = await auth();
  if (!session || (session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN")) {
    return null;
  }
  return session;
}

/**
 * GET — return the AI configuration for the admin UI.
 * Never returns raw API keys; only whether each is set and a masked preview.
 */
export async function GET() {
  if (!(await guard())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const settings = await prisma.systemSettings.findUnique({ where: { id: "singleton" } });
    const cfg = await resolveAIConfig();
    const active = await activeAIProvider();

    const maskOf = (encrypted: string | null | undefined) => {
      if (!encrypted) return "";
      const plain = decryptString(encrypted);
      return plain ? maskSecret(plain) : "";
    };

    return NextResponse.json({
      provider: settings?.aiProvider || cfg.primary,
      fallbackProvider: settings?.aiFallbackProvider || cfg.fallback,
      gemini: {
        model: settings?.aiGeminiModel || cfg.gemini.model,
        hasKey: Boolean(settings?.aiGeminiKey),
        keyMask: maskOf(settings?.aiGeminiKey),
        envFallback: Boolean(!settings?.aiGeminiKey && cfg.gemini.apiKey),
      },
      openrouter: {
        model: settings?.aiOpenRouterModel || cfg.openrouter.model,
        hasKey: Boolean(settings?.aiOpenRouterKey),
        keyMask: maskOf(settings?.aiOpenRouterKey),
        envFallback: Boolean(!settings?.aiOpenRouterKey && cfg.openrouter.apiKey),
      },
      openai: {
        model: settings?.aiOpenAIModel || cfg.openai.model,
        hasKey: Boolean(settings?.aiOpenAIKey),
        keyMask: maskOf(settings?.aiOpenAIKey),
        envFallback: Boolean(!settings?.aiOpenAIKey && cfg.openai.apiKey),
      },
      active, // { provider, model } | null
    });
  } catch (error) {
    console.error("[AI Settings GET]", error);
    return NextResponse.json({ error: "Failed to load AI settings" }, { status: 500 });
  }
}

/**
 * POST — save AI configuration.
 * Keys are encrypted at rest. A key value of UNCHANGED keeps the stored key;
 * an empty string clears it (falls back to env).
 */
export async function POST(request: Request) {
  if (!(await guard())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const data: Record<string, string | null> = {};

    if (typeof body.provider === "string" && PROVIDERS.includes(body.provider)) {
      data.aiProvider = body.provider;
    }
    if (typeof body.fallbackProvider === "string" && PROVIDERS.includes(body.fallbackProvider)) {
      data.aiFallbackProvider = body.fallbackProvider;
    }

    const keyFields: Array<[string, string]> = [
      ["gemini", "aiGeminiKey"],
      ["openrouter", "aiOpenRouterKey"],
      ["openai", "aiOpenAIKey"],
    ];
    const modelFields: Array<[string, string]> = [
      ["geminiModel", "aiGeminiModel"],
      ["openrouterModel", "aiOpenRouterModel"],
      ["openaiModel", "aiOpenAIModel"],
    ];

    for (const [bodyKey, column] of keyFields) {
      const val = body[bodyKey];
      if (val === undefined || val === UNCHANGED) continue; // keep existing
      data[column] = val ? encryptString(String(val).trim()) : null; // "" clears
    }
    for (const [bodyKey, column] of modelFields) {
      if (typeof body[bodyKey] === "string") data[column] = body[bodyKey].trim() || null;
    }

    await prisma.systemSettings.upsert({
      where: { id: "singleton" },
      update: data,
      create: { id: "singleton", ...data },
    });

    const active = await activeAIProvider();
    return NextResponse.json({ success: true, active });
  } catch (error) {
    console.error("[AI Settings POST]", error);
    return NextResponse.json({ error: "Failed to save AI settings" }, { status: 500 });
  }
}
