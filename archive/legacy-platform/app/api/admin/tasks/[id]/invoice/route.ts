import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, apiError } from "@/lib/api-helpers";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const r = await requireRole("ADMIN");
  if ("error" in r) return r.error;
  try {
    const { id } = await params;
    const task = await prisma.task.findUnique({
      where: { id },
      include: { invoice: true, company: true, facility: true }
    });
    if (!task) return apiError("Task not found", 404);
    if (task.status !== "COMPLETED") return apiError("Task must be completed to generate an invoice", 400);
    if (task.invoice) return apiError("Invoice already exists for this task", 400);

    const invoiceNo = `INV-${Date.now().toString(36).toUpperCase()}`;

    // Here we could calculate amount based on parts, labor, or quoted amount.
    // Since we don't have a specific field for this in Task, we'll set a default or use a placeholder calculation
    // Wait, we need an amount. Let's just set 0 and allow editing later, or something simple.
    const amount = 500; // Placeholder

    // get the payment methods from SystemSettings
    const settings = await prisma.systemSettings.findUnique({ where: { id: "singleton" } });
    const paymentMethod = settings?.paymentDetails ? JSON.stringify(settings.paymentDetails) : null;

    const invoice = await prisma.invoice.create({
      data: {
        invoiceNo,
        taskId: id,
        amount,
        status: "DRAFT",
        paymentMethod,
        issuedAt: new Date(),
        dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // +14 days
      },
    });

    return NextResponse.json(invoice, { status: 201 });
  } catch (e) {
    return apiError("Failed to generate invoice", 500, e);
  }
}
