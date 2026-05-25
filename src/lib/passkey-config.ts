/**
 * WebAuthn Relying Party (RP) configuration for passkey authentication.
 *
 * IMPORTANT: rpID is permanently bound to stored credentials.
 * Changing the domain after passkeys are registered will invalidate them all.
 */

const isDev = process.env.NODE_ENV === 'development'

const devRpID = process.env.NEXT_PUBLIC_DOMAIN || 'localhost'
const prodDomain = process.env.NEXT_PUBLIC_DOMAIN || 'raymond-gray.com'

export const rpConfig = {
  rpName: 'Raymond Gray Platform',
  rpID: isDev ? devRpID : prodDomain,
  origin: isDev
    ? [`http://${devRpID}:3000`, 'http://localhost:3000']
    : [`https://${prodDomain}`, `https://www.${prodDomain}`],
} as const
