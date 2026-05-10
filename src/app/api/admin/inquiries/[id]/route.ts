import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { inquiryStatusSchema } from "@/lib/validations";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const inquiryId = parseInt(id, 10);
  if (isNaN(inquiryId)) {
    return NextResponse.json({ error: "Invalid inquiry ID" }, { status: 400 });
  }

  const body = await req.json();

  const result = inquiryStatusSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: "Invalid status value", details: result.error.format() }, { status: 400 });
  }

  try {
    const inquiry = await prisma.inquiry.findUnique({ where: { id: inquiryId } });
    if (!inquiry) {
      return NextResponse.json({ error: "Inquiry not found" }, { status: 404 });
    }

    const updatedInquiry = await prisma.inquiry.update({
      where: { id: inquiryId },
      data: { status: result.data.status },
    });

    return NextResponse.json(updatedInquiry);
  } catch (error) {
    console.error("[Inquiry PATCH]", error);
    return NextResponse.json({ error: "Failed to update inquiry" }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const inquiryId = parseInt(id, 10);
  if (isNaN(inquiryId)) {
    return NextResponse.json({ error: "Invalid inquiry ID" }, { status: 400 });
  }

  try {
    const inquiry = await prisma.inquiry.findUnique({ where: { id: inquiryId } });
    if (!inquiry) {
      return NextResponse.json({ error: "Inquiry not found" }, { status: 404 });
    }

    await prisma.inquiry.delete({
      where: { id: inquiryId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[Inquiry DELETE]", error);
    return NextResponse.json({ error: "Failed to delete inquiry" }, { status: 500 });
  }
}
