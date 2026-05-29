import { NextResponse } from 'next/server';
import { verifyRegistrationResponse } from '@simplewebauthn/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { rpConfig } from '@/lib/passkey-config';

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const body = await req.json();
    const { credential, name } = body;

    if (!credential) {
      return new NextResponse('Missing credential', { status: 400 });
    }

    // Atomically consume the challenge to prevent replay race conditions
    const storedChallenge = await prisma.$transaction(async (tx) => {
      const challenge = await tx.passkeyChallenge.findFirst({
        where: {
          userId: session.user.id,
          type: 'registration',
          expiresAt: { gt: new Date() },
        },
        orderBy: { createdAt: 'desc' },
      });
      if (!challenge) return null;
      await tx.passkeyChallenge.delete({ where: { id: challenge.id } });
      return challenge;
    });

    if (!storedChallenge) {
      return new NextResponse('Challenge expired or not found. Please try again.', { status: 400 });
    }

    const verification = await verifyRegistrationResponse({
      response: credential,
      expectedChallenge: storedChallenge.challenge,
      expectedOrigin: rpConfig.origin as string[],
      expectedRPID: rpConfig.rpID,
      // Must match the 'preferred' policy used in register-options so older
      // authenticators that skip user verification can still enrol.
      requireUserVerification: false,
    });

    if (!verification.verified || !verification.registrationInfo) {
      return NextResponse.json(
        { error: 'Verification failed. Ensure you are on the correct domain.' },
        { status: 400 }
      );
    }

    const {
      credential: cred,
      credentialDeviceType,
      credentialBackedUp,
    } = verification.registrationInfo;

    // Count existing passkeys for auto-naming
    const existingCount = await prisma.passkey.count({
      where: { userId: session.user.id },
    });

    const passkeyName = name || `Passkey ${existingCount + 1}`;

    const publicKeyBytes =
      cred.publicKey instanceof Uint8Array
        ? Buffer.from(cred.publicKey)
        : Buffer.from(cred.publicKey as unknown as ArrayBuffer);

    const passkey = await prisma.passkey.create({
      data: {
        userId: session.user.id,
        credentialId: cred.id,
        publicKey: publicKeyBytes,
        counter: BigInt(cred.counter ?? 0),
        deviceType: credentialDeviceType || 'singleDevice',
        backedUp: credentialBackedUp ?? false,
        transports: Array.isArray(credential.response?.transports)
          ? credential.response.transports
          : [],
        name: passkeyName,
      },
    });

    return NextResponse.json({
      success: true,
      passkeyId: passkey.id,
      name: passkeyName,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error('[PASSKEY_REGISTER_VERIFY]', msg);
    return NextResponse.json(
      { error: 'Registration verification failed', detail: msg },
      { status: 500 }
    );
  }
}
