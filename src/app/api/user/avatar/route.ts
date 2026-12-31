import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/api-helpers";
import { prisma } from "@/lib/prisma";

/** Update the signed-in user's profile image (avatar bucket URL). */
export async function PATCH(req: Request) {
  const r = await requireAuth();
  if ("error" in r) return r.error;

  const { image } = await req.json().catch(() => ({ image: undefined }));
  if (typeof image !== "string" || !image) {
    return NextResponse.json({ error: "image is required" }, { status: 400 });
  }

  await prisma.user.update({ where: { id: r.session.user.id }, data: { image } });
  return NextResponse.json({ success: true, image });
}
