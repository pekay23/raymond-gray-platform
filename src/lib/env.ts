/**
 * Validates required environment variables at startup.
 * Import this in layout.tsx or instrumentation.ts to fail fast.
 */
const requiredEnvVars = [
  "DATABASE_URL",
  "NEXTAUTH_SECRET",
  "RESEND_API_KEY",
] as const;

export function validateEnv() {
  const missing = requiredEnvVars.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(", ")}`
    );
  }
}

// Auto-validate on import in server context
if (typeof window === "undefined") {
  validateEnv();
}
