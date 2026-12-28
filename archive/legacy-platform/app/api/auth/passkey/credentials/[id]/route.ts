import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const { id } = await params;

    // Ensure the passkey belongs to the current user
    const passkey = await prisma.passkey.findFirst({
      where: { id, userId: session.user.id },
    });

    if (!passkey) {
      return NextResponse.json(
        { error: 'Passkey not found or does not belong to you.' },
        { status: 404 }
      );
    }

    await prisma.passkey.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[PASSKEY_CREDENTIALS_DELETE]', error);
    return new NextResponse('Internal Error', { status: 500 });
  }
}
