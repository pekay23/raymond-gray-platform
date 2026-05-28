import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { z } from "zod";

const newsUpdatePatchSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  date: z.string().min(1).optional(),
  kind: z.string().min(1).max(100).optional(),
  excerpt: z.string().min(1).max(5000).optional(),
  published: z.boolean().optional(),
});

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await auth();
  if (!session || session.user?.role !== "ADMIN" && session.user?.role !== "SUPER_ADMIN") {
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
  if (!session || session.user?.role !== "ADMIN" && session.user?.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Unauthorised access." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const result = newsUpdatePatchSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.format() },
        { status: 400 }
      );
    }

    const updatedUpdate = await prisma.newsUpdate.update({
      where: { id },
      data: result.data,
    });
    return NextResponse.json(updatedUpdate);
  } catch (error) {
    console.error("[NEWS_API_PATCH_ERROR]:", error);
    return NextResponse.json({ error: "Field update sequence fractured." }, { status: 500 });
  }
}
