import { NextResponse } from 'next/server';
import { generateRegistrationOptions } from '@simplewebauthn/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { rpConfig } from '@/lib/passkey-config';

type AuthenticatorTransport = 'ble' | 'cable' | 'hybrid' | 'internal' | 'nfc' | 'smart-card' | 'usb';

const VALID_TRANSPORTS = new Set<string>(['ble', 'cable', 'hybrid', 'internal', 'nfc', 'smart-card', 'usb']);

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const { attachment } = body;

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: {
        passkeys: { select: { credentialId: true, transports: true } },
      },
    });

    if (!user) {
      return new NextResponse('User not found', { status: 404 });
    }

    // Cleanup expired challenges
    await prisma.passkeyChallenge.deleteMany({
      where: { expiresAt: { lt: new Date() } },
    });

    const displayName = user.name || user.email || 'User';

    const excludeCredentials = user.passkeys
      .filter((pk) => pk.credentialId)
      .map((pk) => ({
        id: pk.credentialId,
        transports: (pk.transports || []).filter(
          (t) => VALID_TRANSPORTS.has(t)
        ) as AuthenticatorTransport[],
      }));

    const options = await generateRegistrationOptions({
      rpName: rpConfig.rpName,
      rpID: rpConfig.rpID,
      userName: user.email || user.id,
      userDisplayName: displayName,
      timeout: 300000, // 5 minutes (gives plenty of time for iCloud Keychain or QR scanning)
      excludeCredentials,
      authenticatorSelection: {
        residentKey: 'preferred',
        userVerification: 'preferred',
        ...(attachment ? { authenticatorAttachment: attachment } : {}),
      },
      attestationType: 'none',
    });

    // Store challenge for verification
    await prisma.passkeyChallenge.create({
      data: {
        userId: session.user.id,
        challenge: options.challenge,
        type: 'registration',
        expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
      },
    });

    return NextResponse.json({ options });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error('[PASSKEY_REGISTER_OPTIONS]', msg);
    return NextResponse.json(
      { error: 'Failed to generate registration options', detail: msg },
      { status: 500 }
    );
  }
}
