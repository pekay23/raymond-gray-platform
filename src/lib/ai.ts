/**
 * Unified, provider-agnostic AI text generation.
 *
 * One entry point (`generateAIText` / `generateAIJson`) used by every AI feature
 * in the app. The provider is chosen entirely from environment variables, so you
 * can switch between Gemini, OpenRouter, OpenAI (or any OpenAI-compatible host)
 * by editing `.env` — no code changes.
 *
 * Defaults are tuned for "free and simple": Gemini (Google AI Studio free tier)
 * is the primary, OpenRouter is the fallback. If the primary has no key or fails,
 * the next configured provider is tried automatically.
 *
 * Relevant env vars (all optional — features degrade gracefully if none are set):
 *   AI_PROVIDER            primary provider: "gemini" | "openrouter" | "openai"  (default "gemini")
 *   AI_FALLBACK_PROVIDER   fallback provider (default "openrouter")
 *
 *   GOOGLE_AI_API_KEY / GEMINI_API_KEY   Gemini key (https://aistudio.google.com/app/apikey)
 *   GEMINI_MODEL                          default "gemini-2.0-flash"
 *
 *   OPENROUTER_API_KEY                    OpenRouter key (https://openrouter.ai/keys)
 *   OPENROUTER_MODEL                      default "google/gemini-2.0-flash-exp:free"
 *
 *   OPENAI_API_KEY                        OpenAI key
 *   OPENAI_MODEL                          default "gpt-4o-mini"
 *
 * Admins can also manage all of the above from the UI (Settings → Infrastructure).
 * Those values are stored encrypted in SystemSettings and take precedence over
 * the environment variables (DB-first, env-fallback). If the DB is unreachable,
 * the env values are used so AI features keep working.
 */
import { prisma } from "@/lib/prisma";
import { decryptString } from "@/lib/crypto";

export type AIProvider = "gemini" | "openrouter" | "openai";

export interface GenerateOptions {
  /** System / instruction prompt (persona, output rules). */
  system?: string;
  /** The user prompt / question. */
  prompt: string;
  temperature?: number;
  maxTokens?: number;
  /** Hint the model to return JSON (enables JSON response mode where supported). */
  json?: boolean;
}

export interface GenerateResult {
  text: string;
  provider: AIProvider;
}

interface ProviderConfig {
  apiKey: string | undefined;
  model: string;
}

export interface ResolvedAIConfig {
  order: AIProvider[];
  primary: AIProvider;
  fallback: AIProvider;
  gemini: ProviderConfig;
  openrouter: ProviderConfig;
  openai: ProviderConfig;
}

const DEFAULT_MODELS = {
  gemini: "gemini-2.0-flash",
  openrouter: "google/gemini-2.0-flash-exp:free",
  openai: "gpt-4o-mini",
} as const;

const ALL_PROVIDERS: AIProvider[] = ["gemini", "openrouter", "openai"];

/** Read admin-managed settings from the DB (decrypting keys). Null-safe. */
async function loadDbSettings() {
  try {
    return await prisma.systemSettings.findUnique({
      where: { id: "singleton" },
      select: {
        aiProvider: true,
        aiFallbackProvider: true,
        aiGeminiKey: true,
        aiGeminiModel: true,
        aiOpenRouterKey: true,
        aiOpenRouterModel: true,
        aiOpenAIKey: true,
        aiOpenAIModel: true,
      },
    });
  } catch {
    return null; // DB unavailable → fall back to env entirely
  }
}

function dec(value: string | null | undefined): string | undefined {
  if (!value) return undefined;
  const out = decryptString(value);
  return out || undefined;
}

/**
 * Resolve the effective AI configuration. DB-managed values take precedence over
 * environment variables; environment variables are the fallback.
 */
export async function resolveAIConfig(): Promise<ResolvedAIConfig> {
  const db = await loadDbSettings();

  const primary = (db?.aiProvider || process.env.AI_PROVIDER || "gemini").toLowerCase() as AIProvider;
  const fallback = (db?.aiFallbackProvider || process.env.AI_FALLBACK_PROVIDER || "openrouter").toLowerCase() as AIProvider;

  const order = [...new Set([primary, fallback, ...ALL_PROVIDERS])].filter(
    (p): p is AIProvider => ALL_PROVIDERS.includes(p as AIProvider)
  );

  return {
    order,
    primary: ALL_PROVIDERS.includes(primary) ? primary : "gemini",
    fallback: ALL_PROVIDERS.includes(fallback) ? fallback : "openrouter",
    gemini: {
      apiKey: dec(db?.aiGeminiKey) || process.env.GOOGLE_AI_API_KEY || process.env.GEMINI_API_KEY,
      model: db?.aiGeminiModel || process.env.GEMINI_MODEL || DEFAULT_MODELS.gemini,
    },
    openrouter: {
      apiKey: dec(db?.aiOpenRouterKey) || process.env.OPENROUTER_API_KEY,
      model: db?.aiOpenRouterModel || process.env.OPENROUTER_MODEL || DEFAULT_MODELS.openrouter,
    },
    openai: {
      apiKey: dec(db?.aiOpenAIKey) || process.env.OPENAI_API_KEY,
      model: db?.aiOpenAIModel || process.env.OPENAI_MODEL || DEFAULT_MODELS.openai,
    },
  };
}

function providerConfig(config: ResolvedAIConfig, provider: AIProvider): ProviderConfig {
  return config[provider];
}

// ────────────────────────────────────────────────
// Provider callers
// ────────────────────────────────────────────────

async function callGemini(cfg: ProviderConfig, opts: GenerateOptions): Promise<string | null> {
  const { apiKey, model } = cfg;
  if (!apiKey) return null;

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...(opts.system && { systemInstruction: { parts: [{ text: opts.system }] } }),
        contents: [{ role: "user", parts: [{ text: opts.prompt }] }],
        generationConfig: {
          temperature: opts.temperature ?? 0.4,
          maxOutputTokens: opts.maxTokens ?? 1024,
          ...(opts.json && { responseMimeType: "application/json" }),
        },
      }),
    }
  );

  if (!res.ok) return null;
  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text).join("") ?? "";
  return text.trim() || null;
}

/** OpenAI-compatible Chat Completions — works for OpenRouter and OpenAI. */
async function callOpenAICompatible(
  endpoint: string,
  cfg: ProviderConfig,
  opts: GenerateOptions
): Promise<string | null> {
  if (!cfg.apiKey) return null;

  const messages = [
    ...(opts.system ? [{ role: "system", content: opts.system }] : []),
    { role: "user", content: opts.prompt },
  ];

  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${cfg.apiKey}`,
    },
    body: JSON.stringify({
      model: cfg.model,
      messages,
      temperature: opts.temperature ?? 0.4,
      max_tokens: opts.maxTokens ?? 1024,
      ...(opts.json && { response_format: { type: "json_object" } }),
    }),
  });

  if (!res.ok) return null;
  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content?.trim();
  return text || null;
}

async function callProvider(
  provider: AIProvider,
  cfg: ProviderConfig,
  opts: GenerateOptions
): Promise<string | null> {
  switch (provider) {
    case "gemini":
      return callGemini(cfg, opts);
    case "openrouter":
      return callOpenAICompatible("https://openrouter.ai/api/v1/chat/completions", cfg, opts);
    case "openai":
      return callOpenAICompatible("https://api.openai.com/v1/chat/completions", cfg, opts);
    default:
      return null;
  }
}

// ────────────────────────────────────────────────
// Public API
// ────────────────────────────────────────────────

/** True if at least one provider has an API key configured (DB or env). */
export async function isAIConfigured(): Promise<boolean> {
  const cfg = await resolveAIConfig();
  return Boolean(cfg.gemini.apiKey || cfg.openrouter.apiKey || cfg.openai.apiKey);
}

/**
 * The provider that will actually be used (first in order with a key), or null.
 * Useful for status displays.
 */
export async function activeAIProvider(): Promise<{ provider: AIProvider; model: string } | null> {
  const cfg = await resolveAIConfig();
  for (const provider of cfg.order) {
    if (providerConfig(cfg, provider).apiKey) {
      return { provider, model: providerConfig(cfg, provider).model };
    }
  }
  return null;
}

/**
 * Generate text, trying each configured provider in order until one succeeds.
 * Returns null if no provider is configured or all of them fail.
 */
export async function generateAIText(opts: GenerateOptions): Promise<GenerateResult | null> {
  const cfg = await resolveAIConfig();
  for (const provider of cfg.order) {
    try {
      const text = await callProvider(provider, providerConfig(cfg, provider), opts);
      if (text) return { text, provider };
    } catch {
      // try next provider
    }
  }
  return null;
}

/** Strip markdown code fences and isolate the JSON object/array in a string. */
function extractJson(raw: string): string {
  const cleaned = raw.replace(/```json?\s*/gi, "").replace(/```/g, "").trim();
  const start = cleaned.search(/[[{]/);
  if (start === -1) return cleaned;
  const lastObj = cleaned.lastIndexOf("}");
  const lastArr = cleaned.lastIndexOf("]");
  const end = Math.max(lastObj, lastArr);
  return end > start ? cleaned.slice(start, end + 1) : cleaned;
}

/** Generate and parse a JSON response. Returns null on any failure. */
export async function generateAIJson<T>(opts: GenerateOptions): Promise<T | null> {
  const result = await generateAIText({ ...opts, json: true });
  if (!result) return null;
  try {
    return JSON.parse(extractJson(result.text)) as T;
  } catch {
    return null;
  }
}
