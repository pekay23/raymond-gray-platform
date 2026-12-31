/**
 * Validates required environment variables at startup.
 * Import this in layout.tsx or instrumentation.ts to fail fast.
 */
const requiredEnvVars = [
  "DATABASE_URL",
] as const;

const recommendedEnvVars = [
  "NEXTAUTH_SECRET",
  "RESEND_API_KEY",
  "AUTH_URL",
  "EMAIL_FROM",
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  // Web Push (VAPID). Push notifications no-op gracefully without these.
  "NEXT_PUBLIC_VAPID_PUBLIC_KEY",
  "VAPID_PRIVATE_KEY",
] as const;

export function validateEnv() {
  // Deliberate marketing-only stage receives no database or provider credentials.
  const marketingReadonly = process.env.RG_RUNTIME === "cloudflare" && process.env.RG_STAGE_RELEASE_MODE === "marketing-readonly";
  const missing = requiredEnvVars.filter((key) => !process.env[key] && !(key==="DATABASE_URL" && (marketingReadonly || (process.env.RG_RUNTIME==="cloudflare" && process.env.RG_PLATFORM_DB_MODE==="hyperdrive"))));
  const warnings = recommendedEnvVars.filter((key) => !process.env[key]);

  if (warnings.length > 0) {
    console.warn(
      `[Env] Missing recommended variables: ${warnings.join(", ")}. ` +
        "Some features (email, auth) may not work correctly."
    );
  }

  if (missing.length > 0) {
    throw new Error(
      `[Env] Missing required environment variables: ${missing.join(", ")}. ` +
        "The application cannot start without these."
    );
  }
}

// Auto-validate on import in server context
if (typeof window === "undefined") {
  validateEnv();
}
