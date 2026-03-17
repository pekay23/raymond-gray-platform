import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import crypto from "crypto";
import { assignTechSchema } from "@/lib/validations";

/**
 * Generate a secure 8-character alphanumeric code.
 */
function generateSecureCode(): string {
  return crypto.randomBytes(6).toString("base64url").slice(0, 8).toUpperCase();
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();

  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const inquiryId = parseInt(id, 10);
  if (isNaN(inquiryId)) {
    return NextResponse.json({ error: "Invalid inquiry ID" }, { status: 400 });
  }

  const body = await req.json();

  const result = assignTechSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ error: "Validation failed", details: result.error.format() }, { status: 400 });
  }

  const { technicianId } = result.data;

  // Verify technician exists and has the right role
  const technician = await prisma.user.findUnique({ where: { id: technicianId } });
  if (!technician || technician.role !== "TECHNICIAN") {
    return NextResponse.json({ error: "Invalid technician" }, { status: 400 });
  }

  const startCode = generateSecureCode();
  const endCode = generateSecureCode();

  try {
    const inquiry = await prisma.inquiry.findUnique({ where: { id: inquiryId } });
    if (!inquiry) {
      return NextResponse.json({ error: "Inquiry not found" }, { status: 404 });
    }

    await prisma.inquiry.update({
      where: { id: inquiryId },
      data: {
        technicianId,
        status: "ASSIGNED",
        startCode,
        endCode,
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[Assign Technician]", error);
    return NextResponse.json({ error: "Failed to assign" }, { status: 500 });
  }
}
