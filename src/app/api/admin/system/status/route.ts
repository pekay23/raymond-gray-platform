import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { activeAIProvider } from "@/lib/ai";

const AI_PROVIDER_LABELS: Record<string, string> = {
  gemini: "Google Gemini",
  openrouter: "OpenRouter",
  openai: "OpenAI",
};

export async function GET() {
  const session = await auth();
  
  if (!session || session.user.role !== "ADMIN" && session.user.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const startTime = Date.now();
  let dbStatus = "Disconnected";
  let dbHost = "PostgreSQL";
  const serviceStatus = process.env.RESEND_API_KEY ? "Operational" : "Not Configured";
  const serviceHost = "Resend API";
  const engineVersion = "Next.js 15.x";
  
  // Supabase Check
  let supabaseStatus = "Disconnected";
  let supabaseHost = "Supabase";
  if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
    try {
      // Quick health check to Supabase
      const sbPingStart = Date.now();
      const sbRes = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/auth/v1/settings`, {
        method: "GET",
        headers: {
          apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || ""
        },
        signal: AbortSignal.timeout(2000) 
      });
      const sbLatencyMs = Date.now() - sbPingStart;
      supabaseStatus = sbRes.ok ? "Operational" : "Error";
      supabaseHost = `${sbLatencyMs}ms Edge`;
    } catch {
      supabaseStatus = "Error";
      supabaseHost = "Timeout";
    }
  }

  // Redis / Cache Check
  let cacheStatus = "Disconnected";
  const cacheHost = "Upstash Redis";
  if (process.env.UPSTASH_REDIS_REST_URL) {
    cacheStatus = "Operational"; // Assume operational if env is set, or ping
  }
  
  let dbLatencyMs = 0;
  try {
    // Test database connection
    const dbPingStart = Date.now();
    await prisma.$queryRaw`SELECT 1`;
    dbLatencyMs = Date.now() - dbPingStart;
    dbStatus = "Connected";
    dbHost = process.env.DATABASE_URL?.includes(".supabase.com") ? "Supabase PostgreSQL" : "PostgreSQL";
  } catch (error) {
    console.error("Database connection check failed:", error);
    dbStatus = "Error";
  }

  // AI provider check (resolves DB-managed config first, then env)
  let aiStatus = "Not Configured";
  let aiHost = "No provider";
  try {
    const active = await activeAIProvider();
    if (active) {
      aiStatus = "Operational";
      aiHost = `${AI_PROVIDER_LABELS[active.provider] || active.provider} · ${active.model}`;
    }
  } catch {
    aiStatus = "Error";
    aiHost = "Lookup failed";
  }

  const totalLatency = Date.now() - startTime;
  
  // Additional System Metrics
  const memoryUsage = process.memoryUsage().heapUsed;
  const memoryMB = Math.round(memoryUsage / 1024 / 1024);
  const region = process.env.RG_RUNTIME === "cloudflare" ? "Cloudflare" : "Local";
  const nodeVersion = process.version;
  const envStatus = process.env.NODE_ENV === "production" ? "Production" : "Development";

  return NextResponse.json({
    database: { status: dbStatus, host: dbHost },
    service: { status: serviceStatus, host: serviceHost },
    engine: { status: "Production", host: engineVersion },
    supabase: { status: supabaseStatus, host: supabaseHost },
    ai: { status: aiStatus, host: aiHost },
    cache: { status: cacheStatus, host: cacheHost },
    latency: { status: "Optimal", host: `${dbLatencyMs}ms DB / ${totalLatency}ms Edge` },
    memory: { status: "Optimal", host: `${memoryMB} MB Used` },
    environment: { status: envStatus, host: region },
    runtime: { status: "Active", host: `Node ${nodeVersion}` }
  });
}
