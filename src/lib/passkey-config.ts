/**
 * WebAuthn Relying Party (RP) configuration for passkey authentication.
 *
 * IMPORTANT: rpID is permanently bound to stored credentials.
 * Changing the domain after passkeys are registered will invalidate them all.
 *
 * Set NEXT_PUBLIC_DOMAIN in your environment to match your deployment:
 *   - Production: NEXT_PUBLIC_DOMAIN=www.raymond-gray.org
 *   - Dev:        defaults to localhost (no env var needed)
 */

const isDev = process.env.NODE_ENV === 'development'

const prodDomain = process.env.NEXT_PUBLIC_DOMAIN || 'www.raymond-gray.org'

export const rpConfig = {
  rpName: 'Raymond Gray Platform',
  rpID: isDev ? 'localhost' : prodDomain,
  origin: isDev
    ? ['http://localhost:3000']
    : [`https://${prodDomain}`, `https://www.${prodDomain}`],
} as const
