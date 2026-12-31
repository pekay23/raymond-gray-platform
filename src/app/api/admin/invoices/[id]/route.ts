import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole, apiError } from "@/lib/api-helpers";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const r = await requireRole("ADMIN");
  if ("error" in r) return r.error;
  try {
    const { id } = await params;
    
    if (id === "preview") {
      return NextResponse.json({
        id: "preview",
        invoiceNo: "INV-PREVIEW-001",
        amount: 1500,
        status: "DRAFT",
        issuedAt: new Date().toISOString(),
        dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
        paymentMethod: null,
        task: {
          ref: "TSK-0000",
          title: "General Maintenance Services",
          company: { name: "Sample Client LLC" },
          facility: { name: "Main HQ" },
        }
      });
    }

    const invoice = await prisma.invoice.findUnique({
      where: { id },
      include: {
        task: {
          include: {
            company: true,
            facility: true,
            assignee: true,
          }
        }
      }
    });
    if (!invoice) return apiError("Invoice not found", 404);
    return NextResponse.json(invoice);
  } catch (e) {
    return apiError("Failed to fetch invoice", 500, e);
  }
}
