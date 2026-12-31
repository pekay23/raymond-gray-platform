import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { supportServiceUpdateSchema } from "@/lib/validations/support-services";

async function requireAdmin() {
  const session = await auth();
  if (!session) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  if (session.user?.role !== "ADMIN" && session.user?.role !== "SUPER_ADMIN") {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }
  return { error: null };
}

// ADMIN: Get a single support request
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;

  try {
    const supportRequest = await prisma.supportServiceRequest.findUnique({
      where: { id },
    });
    if (!supportRequest) {
      return NextResponse.json({ error: "Request not found" }, { status: 404 });
    }
    return NextResponse.json(supportRequest);
  } catch (err) {
    console.error("[Support Service GET]", err);
    return NextResponse.json({ error: "Failed to fetch request" }, { status: 500 });
  }
}

// ADMIN: Update a support request (status, notes)
export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;
  const body = await req.json();
  const result = supportServiceUpdateSchema.safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      { error: "Validation failed", details: result.error.format() },
      { status: 400 }
    );
  }

  try {
    const existing = await prisma.supportServiceRequest.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Request not found" }, { status: 404 });
    }

    const updated = await prisma.supportServiceRequest.update({
      where: { id },
      data: result.data,
    });

    return NextResponse.json(updated);
  } catch (err) {
    console.error("[Support Service PATCH]", err);
    return NextResponse.json({ error: "Failed to update request" }, { status: 500 });
  }
}

// ADMIN: Delete a support request
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireAdmin();
  if (error) return error;

  const { id } = await params;

  try {
    const existing = await prisma.supportServiceRequest.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Request not found" }, { status: 404 });
    }
    await prisma.supportServiceRequest.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[Support Service DELETE]", err);
    return NextResponse.json({ error: "Failed to delete request" }, { status: 500 });
  }
}
