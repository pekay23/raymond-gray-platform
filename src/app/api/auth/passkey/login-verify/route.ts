import { NextResponse } from 'next/server'
import { verifyAuthenticationResponse } from '@simplewebauthn/server'
import { prisma } from '@/lib/prisma'
import { rpConfig } from '@/lib/passkey-config'
import crypto from 'crypto'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { credential } = body

    if (!credential) {
      return new NextResponse('Missing credential', { status: 400 })
    }

    // Find the passkey
    const passkey = await prisma.passkey.findUnique({
      where: { credentialId: credential.id },
      include: { user: true },
    })

    if (!passkey || !passkey.user) {
      return new NextResponse('Passkey not found', { status: 401 })
    }

    // Extract challenge from clientDataJSON
    const clientDataJSON = Buffer.from(credential.response.clientDataJSON, 'base64').toString(
      'utf8'
    )
    const parsedClientData = JSON.parse(clientDataJSON)
    const signedChallenge = parsedClientData.challenge

    // Atomically consume the challenge to prevent replay race conditions
    const challenge = await prisma.passkeyChallenge.findFirst({
      where: { challenge: signedChallenge, type: 'login' },
    })
    
    if (challenge) {
      await prisma.passkeyChallenge.delete({ where: { id: challenge.id } })
    }
    const storedChallenge = challenge;

    if (
      !storedChallenge ||
      storedChallenge.expiresAt < new Date()
    ) {
      return new NextResponse('Challenge expired or not found', { status: 401 })
    }

    // Validate challenge-user binding (if present)
    if (storedChallenge.userId && storedChallenge.userId !== passkey.userId) {
      return new NextResponse('Challenge-user mismatch', { status: 401 })
    }

    const verification = await verifyAuthenticationResponse({
      response: credential,
      expectedChallenge: storedChallenge.challenge,
      expectedOrigin: rpConfig.origin as string[],
      expectedRPID: rpConfig.rpID,
      credential: {
        id: passkey.credentialId,
        publicKey: new Uint8Array(passkey.publicKey),
        counter: Number(passkey.counter),
      },
      // Must match the 'preferred' policy used in login-options. Setting this to
      // true rejects older/roaming authenticators that don't perform user
      // verification, breaking sign-in on those devices.
      requireUserVerification: false,
    })

    if (!verification.verified || !verification.authenticationInfo) {
      return new NextResponse('Verification failed', { status: 401 })
    }

    const { newCounter } = verification.authenticationInfo

    // Update counter and last used
    await prisma.passkey.update({
      where: { id: passkey.id },
      data: {
        counter: BigInt(newCounter),
        updatedAt: new Date(),
      },
    })

    // Create a one-time token for NextAuth
    const token = crypto.randomBytes(32).toString('hex');
    await prisma.passkeyChallenge.create({
      data: {
        challenge: token,
        type: 'login_token',
        expiresAt: new Date(Date.now() + 1000 * 60 * 5),
        userId: passkey.user.id
      }
    });

    const role = passkey.user.role
    let rolePath = '/client'
    if (role === 'ADMIN' || role === 'SUPER_ADMIN') rolePath = '/admin'
    else if (role === 'STAFF') rolePath = '/staff'
    else if (role === 'TECHNICIAN') rolePath = '/technician'

    return NextResponse.json({ success: true, passkeyToken: token, redirectTo: `${rolePath}/dashboard` })
  } catch (error) {
    console.error('[PASSKEY_LOGIN_VERIFY]', error)
    return new NextResponse('Internal Error', { status: 500 })
  }
}
