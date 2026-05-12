import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await auth();
  if (!session || session.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorised access." }, { status: 401 });
  }

  try {
    await prisma.newsUpdate.delete({
      where: { id },
    });
    return NextResponse.json({ success: true, message: "Record purged from system storage." });
  } catch (error) {
    console.error("[NEWS_API_DELETE_ERROR]:", error);
    return NextResponse.json({ error: "Unable to execute purge command." }, { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await auth();
  if (!session || session.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorised access." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const updatedUpdate = await prisma.newsUpdate.update({
      where: { id },
      data: body,
    });
    return NextResponse.json(updatedUpdate);
  } catch (error) {
    console.error("[NEWS_API_PATCH_ERROR]:", error);
    return NextResponse.json({ error: "Field update sequence fractured." }, { status: 500 });
  }
}
