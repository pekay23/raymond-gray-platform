import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import crypto from "crypto";
import { assignTechSchema } from "@/lib/validations/inquiries";

/**
 * Generate a secure 8-character alphanumeric code.
 */
function generateSecureCode(): string {
  return crypto.randomBytes(6).toString("base64url").slice(0, 8).toUpperCase();
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.user?.role !== "ADMIN" && session.user?.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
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

  const startCode = generateSecureCode();
  const endCode = generateSecureCode();

  try {
    await prisma.$transaction(async (tx) => {
      const [technician, inquiry] = await Promise.all([
        tx.user.findUnique({
          where: { id: technicianId },
          select: { id: true, role: true, status: true },
        }),
        tx.inquiry.findUnique({
          where: { id: inquiryId },
          select: { id: true },
        }),
      ]);

      if (!technician || technician.role !== "TECHNICIAN" || technician.status !== "APPROVED") {
        throw new Error("INVALID_TECHNICIAN");
      }
      if (!inquiry) {
        throw new Error("INQUIRY_NOT_FOUND");
      }

      await tx.inquiry.update({
        where: { id: inquiryId },
        data: {
          technicianId,
          status: "ASSIGNED",
          startCode,
          endCode,
          autoSuggested: false, // Officially lock manual assignment
        },
      });
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Error && error.message === "INVALID_TECHNICIAN") {
      return NextResponse.json({ error: "Invalid technician" }, { status: 400 });
    }
    if (error instanceof Error && error.message === "INQUIRY_NOT_FOUND") {
      return NextResponse.json({ error: "Inquiry not found" }, { status: 404 });
    }
    console.error("[Assign Technician]", error);
    return NextResponse.json({ error: "Failed to assign" }, { status: 500 });
  }
}
