import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const passkeys = await prisma.passkey.findMany({
      where: { userId: session.user.id },
      select: {
        id: true,
        name: true,
        createdAt: true,
        deviceType: true,
        backedUp: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({
      credentials: passkeys.map((pk) => ({
        id: pk.id,
        name: pk.name,
        createdAt: pk.createdAt.toISOString(),
        deviceType: pk.deviceType,
        backedUp: pk.backedUp,
      })),
    });
  } catch (error) {
    console.error('[PASSKEY_CREDENTIALS_LIST]', error);
    return new NextResponse('Internal Error', { status: 500 });
  }
}
