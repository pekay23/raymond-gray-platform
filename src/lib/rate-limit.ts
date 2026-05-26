import "server-only";

// ---------------------------------------------------------------------------
// Rate limiter — in-memory with periodic cleanup + Redis-ready async path
// ---------------------------------------------------------------------------
// When UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN are set, the async
// path uses Upstash Redis for distributed limiting across serverless instances.
// Otherwise falls back to a deterministic in-memory map with 60s cleanup.
// ---------------------------------------------------------------------------

const hasRedis = !!(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);

// ---------------------------------------------------------------------------
// In-memory fallback (with periodic cleanup)
// ---------------------------------------------------------------------------

const inMemoryMap = new Map<string, { count: number; resetAt: number }>();
const MAX_MAP_SIZE = 5000;

function inMemoryRateLimit(
  key: string,
  max: number,
  windowMs: number
): { allowed: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  const entry = inMemoryMap.get(key);

  if (!entry || now > entry.resetAt) {
    inMemoryMap.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: max - 1, resetAt: now + windowMs };
  }

  if (entry.count >= max) {
    return { allowed: false, remaining: 0, resetAt: entry.resetAt };
  }

  entry.count++;
  return { allowed: true, remaining: max - entry.count, resetAt: entry.resetAt };
}

// Periodic cleanup — runs every 60s, removes expired entries, caps map size
function cleanup() {
  const now = Date.now();
  for (const [key, entry] of inMemoryMap) {
    if (now > entry.resetAt) inMemoryMap.delete(key);
  }
  if (inMemoryMap.size > MAX_MAP_SIZE) {
    const entries = [...inMemoryMap.entries()].sort((a, b) => a[1].resetAt - b[1].resetAt);
    const toRemove = entries.slice(0, inMemoryMap.size - MAX_MAP_SIZE);
    for (const [key] of toRemove) inMemoryMap.delete(key);
  }
}

if (typeof setInterval !== "undefined") {
  setInterval(cleanup, 60_000);
}

// ---------------------------------------------------------------------------
// Public synchronous API (backward-compatible with existing callers)
// ---------------------------------------------------------------------------

/**
 * Synchronous rate-limit check using in-memory map.
 * Returns the existing `{ success, remaining }` shape for backward compatibility.
 */
export function rateLimit(
  key: string,
  { max = 5, windowMs = 15 * 60 * 1000 } = {}
): { success: boolean; remaining: number } {
  const result = inMemoryRateLimit(key, max, windowMs);
  return { success: result.allowed, remaining: result.remaining };
}

// ---------------------------------------------------------------------------
// Async API — uses Upstash Redis when configured, in-memory otherwise
// ---------------------------------------------------------------------------

export async function rateLimitAsync(
  key: string,
  limit: number = 10,
  windowMs: number = 60_000
): Promise<{ allowed: boolean; remaining: number; resetAt: number }> {
  if (!hasRedis) {
    return inMemoryRateLimit(key, limit, windowMs);
  }

  try {
    // Lazy-load Upstash packages only when Redis is configured (optional deps)
    // @ts-expect-error — @upstash/redis is an optional production dependency
    const { Redis } = await import("@upstash/redis");
    // @ts-expect-error — @upstash/ratelimit is an optional production dependency
    const { Ratelimit } = await import("@upstash/ratelimit");
    const redis = new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL!,
      token: process.env.UPSTASH_REDIS_REST_TOKEN!,
    });
    const windowSeconds = Math.ceil(windowMs / 1000);
    const limiter = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(limit, `${windowSeconds} s` as `${number} s`),
      prefix: "raymond-gray:rl",
      analytics: true,
    });
    const result = await limiter.limit(key);
    return {
      allowed: result.success,
      remaining: result.remaining,
      resetAt: result.reset,
    };
  } catch {
    // Fall back to in-memory on Redis error
    return inMemoryRateLimit(key, limit, windowMs);
  }
}

/**
 * Clear a specific rate-limit key from the in-memory map.
 */
export function clearRateLimit(key: string): void {
  inMemoryMap.delete(key);
}