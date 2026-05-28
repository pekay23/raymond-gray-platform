"use client";

import { useEffect, useState, use, useRef } from "react";
import { PageHeader } from "@/components/portal/PageHeader";
import { Loader2, FileText, Download, Building, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import Link from "next/link";
import { format } from "date-fns";

interface InvoiceData {
  invoiceNo: string;
  amount: number;
  status?: string | null;
  issuedAt: string;
  dueDate?: string | null;
  paymentMethod?: string | null;
  task?: {
    ref?: string | null;
    title?: string | null;
    company?: { name?: string | null } | null;
    facility?: { name?: string | null } | null;
  } | null;
}

export default function AdminInvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [invoice, setInvoice] = useState<InvoiceData | null>(null);
  const [loading, setLoading] = useState(true);
  const invoiceRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch(`/api/admin/invoices/${id}`)
      .then((res) => res.json())
      .then((data) => {
        if (!data.error) setInvoice(data);
        else toast.error(data.error);
      })
      .catch(() => toast.error("Failed to load invoice"))
      .finally(() => setLoading(false));
  }, [id]);

  const downloadPDF = async () => {
    if (!invoiceRef.current || !invoice) return;
    try {
      const { toCanvas } = await import("html-to-image");
      const canvas = await toCanvas(invoiceRef.current, { pixelRatio: 2 });
      
      const { jsPDF } = await import("jspdf");
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(canvas.toDataURL("image/png", 1.0), "PNG", 0, 0, pdfWidth, pdfHeight, "", "FAST");
      pdf.save(`${invoice.invoiceNo}.pdf`);
      toast.success("PDF Downloaded successfully");
    } catch (err) {
      console.error(err);
      toast.error("Failed to generate PDF");
    }
  };

  if (loading) {
    return <div className="p-16 text-center"><Loader2 className="mx-auto h-7 w-7 animate-spin text-primary/40" /></div>;
  }

  if (!invoice) {
    return (
      <div className="p-16 text-center text-muted-foreground">
        <AlertCircle className="mx-auto h-12 w-12 opacity-20 mb-4" />
        <p>Invoice not found</p>
      </div>
    );
  }

  const paymentDetails = invoice.paymentMethod ? JSON.parse(invoice.paymentMethod) : null;

  return (
    <div className="space-y-6 pb-12 max-w-4xl mx-auto">
      <PageHeader 
        title={`Invoice ${invoice.invoiceNo}`} 
        subtitle={`Generated for task ${invoice.task?.ref || "Unknown"}`}
      >
        <div className="flex items-center gap-3">
          <Button variant="outline" className="gap-2 rounded-xl" asChild>
            <Link href="/admin/tasks">Back to tasks</Link>
          </Button>
          <Button onClick={downloadPDF} className="gap-2 rounded-xl font-bold">
            <Download className="h-4 w-4" /> Download PDF
          </Button>
        </div>
      </PageHeader>

      <div ref={invoiceRef} className="rounded-3xl border bg-card p-8 md:p-12 shadow-sm">
        {/* Invoice Header */}
        <div className="flex flex-col md:flex-row justify-between gap-8 mb-12">
          <div>
            <div className="flex items-center gap-3 text-primary mb-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                <Building className="h-5 w-5" />
              </div>
              <span className="text-xl font-bold tracking-tight">Raymond Gray</span>
            </div>
            <div className="space-y-1 text-sm text-muted-foreground">
              <p>123 Enterprise Way</p>
              <p>Business District</p>
              <p>contact@raymondgray.com</p>
            </div>
          </div>
          
          <div className="text-left md:text-right">
            <h2 className="text-4xl font-bold tracking-tight text-foreground/20 uppercase mb-4">Invoice</h2>
            <div className="space-y-2">
              <p className="text-sm"><span className="text-muted-foreground mr-4">Invoice No:</span> <span className="font-mono font-bold">{invoice.invoiceNo}</span></p>
              <p className="text-sm"><span className="text-muted-foreground mr-4">Issued:</span> <span className="font-medium">{format(new Date(invoice.issuedAt), "MMM dd, yyyy")}</span></p>
              {invoice.dueDate && (
                <p className="text-sm"><span className="text-muted-foreground mr-4">Due Date:</span> <span className="font-medium">{format(new Date(invoice.dueDate), "MMM dd, yyyy")}</span></p>
              )}
            </div>
          </div>
        </div>

        {/* Bill To */}
        <div className="mb-12 border-t border-b border-border/50 py-8">
          <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4">Billed To</h3>
          <p className="text-lg font-bold">{invoice.task?.company?.name || "Private Client"}</p>
          {invoice.task?.facility && <p className="text-sm text-muted-foreground mt-1">{invoice.task.facility.name}</p>}
        </div>

        {/* Invoice Items */}
        <div className="mb-12">
          <div className="flex items-center justify-between border-b border-border/50 pb-4 mb-4 text-xs font-bold uppercase tracking-widest text-muted-foreground">
            <span>Description</span>
            <span>Amount</span>
          </div>
          <div className="flex items-center justify-between py-2">
            <div>
              <p className="font-bold">{invoice.task?.title || "Maintenance Services"}</p>
              <p className="text-sm text-muted-foreground mt-1">Ref: {invoice.task?.ref}</p>
            </div>
            <p className="font-mono text-lg font-bold">${invoice.amount.toFixed(2)}</p>
          </div>
        </div>

        {/* Total & Payment Details */}
        <div className="flex flex-col md:flex-row justify-between gap-8 pt-8 border-t border-border/50">
          <div className="flex-1">
            <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4">Payment Instructions</h3>
            {paymentDetails ? (
              <div className="rounded-2xl bg-muted/40 p-5 space-y-3">
                {paymentDetails.bankName && <p className="text-sm"><span className="text-muted-foreground w-24 inline-block">Bank Name:</span> <span className="font-medium">{paymentDetails.bankName}</span></p>}
                {paymentDetails.accountName && <p className="text-sm"><span className="text-muted-foreground w-24 inline-block">Account Name:</span> <span className="font-medium">{paymentDetails.accountName}</span></p>}
                {paymentDetails.accountNumber && <p className="text-sm"><span className="text-muted-foreground w-24 inline-block">Account No:</span> <span className="font-mono font-medium">{paymentDetails.accountNumber}</span></p>}
                {paymentDetails.routingNumber && <p className="text-sm"><span className="text-muted-foreground w-24 inline-block">Routing No:</span> <span className="font-mono font-medium">{paymentDetails.routingNumber}</span></p>}
                {paymentDetails.instructions && (
                  <div className="pt-2 mt-2 border-t border-border/50">
                    <p className="text-xs text-muted-foreground leading-relaxed">{paymentDetails.instructions}</p>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground italic">No payment instructions configured.</p>
            )}
          </div>
          
          <div className="w-full md:w-64">
            <div className="rounded-2xl bg-primary text-primary-foreground p-6">
              <p className="text-sm font-medium text-primary-foreground/80 mb-1">Total Due</p>
              <p className="font-mono text-3xl font-bold">${invoice.amount.toFixed(2)}</p>
            </div>
            {invoice.status === "PAID" && (
              <div className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-success/20 py-3 text-success font-bold">
                <CheckCircle2 className="h-5 w-5" /> PAID
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
