"use client";

import { useEffect, useState, use, useRef } from "react";
import { PageHeader } from "@/components/portal/PageHeader";
import { Loader2, FileText, Download, CheckCircle2, AlertCircle, Edit2 as Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import Link from "next/link";
import Image from "next/image";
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

interface PaymentMethod {
  id?: string;
  type?: string;
  name?: string;
  label?: string;
  isDefault?: boolean;
  provider?: string;
  bankName?: string;
  accountName?: string;
  accountNumber?: string;
  routingNumber?: string;
  phoneNumber?: string;
  momoNumbers?: string[];
  payCode?: string;
  payCodes?: string[];
  qrCode?: string;
  instructions?: string;
}

export default function AdminInvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [invoice, setInvoice] = useState<InvoiceData | null>(null);
  const [previewInvoice, setPreviewInvoice] = useState<InvoiceData | null>(null);
  const [loading, setLoading] = useState(true);
  const invoiceRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch(`/api/admin/invoices/${id}`)
      .then((res) => res.json())
      .then((data) => {
        if (!data.error) {
          setInvoice(data);
          setPreviewInvoice(data);
        }
        else toast.error(data.error);
      })
      .catch(() => toast.error("Failed to load invoice"))
      .finally(() => setLoading(false));
  }, [id]);

  const downloadPDF = async () => {
    if (!invoiceRef.current || !previewInvoice) return;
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
      pdf.save(`${previewInvoice.invoiceNo}.pdf`);
      toast.success("PDF Downloaded successfully");
    } catch (err) {
      console.error(err);
      toast.error("Failed to generate PDF");
    }
  };

  if (loading) {
    return <div className="p-16 text-center"><Loader2 className="mx-auto h-7 w-7 animate-spin text-primary/40" /></div>;
  }

  if (!previewInvoice) {
    return (
      <div className="p-16 text-center text-zinc-500">
        <AlertCircle className="mx-auto h-12 w-12 opacity-20 mb-4" />
        <p>Invoice not found</p>
      </div>
    );
  }

  const paymentDetails = previewInvoice.paymentMethod ? JSON.parse(previewInvoice.paymentMethod) : null;

  return (
    <div className="space-y-6 pb-12 max-w-4xl mx-auto">
      <PageHeader 
        title={id === "preview" ? "Invoice template preview" : `Invoice ${previewInvoice.invoiceNo}`}
        subtitle={id === "preview" ? "Sample data — use this to check the layout and test PDF export. Not a real invoice." : `Generated for task ${previewInvoice.task?.ref || "Unknown"}`}
      >
        <div className="flex items-center gap-3">
          <Button variant="outline" className="gap-2 rounded-xl" asChild>
            <Link href="/admin/tasks">Back to tasks</Link>
          </Button>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="secondary" className="gap-2 rounded-xl">
                <Pencil className="h-4 w-4" /> Edit Preview
              </Button>
            </SheetTrigger>
            <SheetContent className="overflow-y-auto sm:max-w-md">
              <SheetHeader>
                <SheetTitle>Edit Invoice Preview</SheetTitle>
              </SheetHeader>
              <div className="mt-6 space-y-4">
                <div className="space-y-2">
                  <Label>Invoice Number</Label>
                  <Input 
                    value={previewInvoice.invoiceNo} 
                    onChange={(e) => setPreviewInvoice({...previewInvoice, invoiceNo: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Amount</Label>
                  <Input 
                    type="number"
                    value={previewInvoice.amount} 
                    onChange={(e) => setPreviewInvoice({...previewInvoice, amount: parseFloat(e.target.value) || 0})}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Issued Date</Label>
                  <Input 
                    type="date"
                    value={previewInvoice.issuedAt ? new Date(previewInvoice.issuedAt).toISOString().split('T')[0] : ''} 
                    onChange={(e) => setPreviewInvoice({...previewInvoice, issuedAt: e.target.value ? new Date(e.target.value).toISOString() : previewInvoice.issuedAt})}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Due Date</Label>
                  <Input 
                    type="date"
                    value={previewInvoice.dueDate ? new Date(previewInvoice.dueDate).toISOString().split('T')[0] : ''} 
                    onChange={(e) => setPreviewInvoice({...previewInvoice, dueDate: e.target.value ? new Date(e.target.value).toISOString() : null})}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Company Name</Label>
                  <Input 
                    value={previewInvoice.task?.company?.name || ''} 
                    onChange={(e) => setPreviewInvoice({
                      ...previewInvoice, 
                      task: { ...previewInvoice.task, company: { name: e.target.value } }
                    })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Facility Name</Label>
                  <Input 
                    value={previewInvoice.task?.facility?.name || ''} 
                    onChange={(e) => setPreviewInvoice({
                      ...previewInvoice, 
                      task: { ...previewInvoice.task, facility: { name: e.target.value } }
                    })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Task Title (Description)</Label>
                  <Input 
                    value={previewInvoice.task?.title || ''} 
                    onChange={(e) => setPreviewInvoice({
                      ...previewInvoice, 
                      task: { ...previewInvoice.task, title: e.target.value }
                    })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Task Ref</Label>
                  <Input 
                    value={previewInvoice.task?.ref || ''} 
                    onChange={(e) => setPreviewInvoice({
                      ...previewInvoice, 
                      task: { ...previewInvoice.task, ref: e.target.value }
                    })}
                  />
                </div>
                <div className="pt-4 flex gap-3">
                  <Button variant="outline" className="flex-1" onClick={() => setPreviewInvoice(invoice)}>Reset to Original</Button>
                </div>
              </div>
            </SheetContent>
          </Sheet>
          <Button onClick={downloadPDF} className="gap-2 rounded-xl font-bold">
            <Download className="h-4 w-4" /> Download PDF
          </Button>
        </div>
      </PageHeader>

      {/* Always-light document so the downloaded PDF is print-correct regardless of theme */}
      <div ref={invoiceRef} className="rounded-3xl border border-zinc-200 bg-white text-zinc-900 p-8 md:p-12 shadow-sm">
        {/* Invoice Header */}
        <div className="flex flex-col md:flex-row justify-between gap-8 mb-12">
          <div>
            <Image
              src="/images/logos/RaymondgraylogoNoBG.png"
              alt="Raymond Gray"
              width={1224}
              height={357}
              priority
              className="mb-6 h-11 w-auto"
            />
            <div className="space-y-1 text-sm text-zinc-500">
              <p>123 Enterprise Way</p>
              <p>Business District</p>
              <p>contact@raymondgray.com</p>
            </div>
          </div>
          
          <div className="text-left md:text-right">
            <h2 className="text-4xl font-bold tracking-tight text-zinc-200 uppercase mb-4">Invoice</h2>
            <div className="space-y-2">
              <p className="text-sm"><span className="text-zinc-500 mr-4">Invoice No:</span> <span className="font-mono font-bold">{previewInvoice.invoiceNo}</span></p>
              <p className="text-sm"><span className="text-zinc-500 mr-4">Issued:</span> <span className="font-medium">{previewInvoice.issuedAt ? format(new Date(previewInvoice.issuedAt), "MMM dd, yyyy") : ""}</span></p>
              {previewInvoice.dueDate && (
                <p className="text-sm"><span className="text-zinc-500 mr-4">Due Date:</span> <span className="font-medium">{format(new Date(previewInvoice.dueDate), "MMM dd, yyyy")}</span></p>
              )}
            </div>
          </div>
        </div>

        {/* Bill To */}
        <div className="mb-12 border-t border-b border-zinc-200 py-8">
          <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-500 mb-4">Billed To</h3>
          <p className="text-lg font-bold">{previewInvoice.task?.company?.name || "Private Client"}</p>
          {previewInvoice.task?.facility && <p className="text-sm text-zinc-500 mt-1">{previewInvoice.task.facility.name}</p>}
        </div>

        {/* Invoice Items */}
        <div className="mb-12">
          <div className="flex items-center justify-between border-b border-zinc-200 pb-4 mb-4 text-xs font-bold uppercase tracking-widest text-zinc-500">
            <span>Description</span>
            <span>Amount</span>
          </div>
          <div className="flex items-center justify-between py-2">
            <div>
              <p className="font-bold">{previewInvoice.task?.title || "Maintenance Services"}</p>
              <p className="text-sm text-zinc-500 mt-1">Ref: {previewInvoice.task?.ref}</p>
            </div>
            <p className="font-mono text-lg font-bold">${previewInvoice.amount.toFixed(2)}</p>
          </div>
        </div>

        {/* Total & Payment Details */}
        <div className="flex flex-col md:flex-row justify-between gap-8 pt-8 border-t border-zinc-200">
          <div className="flex-1">
            <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-500 mb-4">Payment Instructions</h3>
            {paymentDetails ? (
              <div className="space-y-4">
                {(Array.isArray(paymentDetails) ? paymentDetails : [paymentDetails]).map((method: PaymentMethod, idx: number) => (
                  <div key={method.id || idx} className="rounded-2xl bg-zinc-100 p-5 space-y-3 relative overflow-hidden">
                    {method.isDefault && (
                      <div className="absolute top-0 right-0 bg-primary/10 text-primary text-[9px] font-bold uppercase tracking-wider px-2 py-1 rounded-bl-lg">
                        Default Method
                      </div>
                    )}
                    
                    {(!method.type || method.type === 'BANK_TRANSFER') && (
                      <>
                        {method.bankName && <p className="text-sm"><span className="text-zinc-500 w-24 inline-block">Bank Name:</span> <span className="font-medium">{method.bankName}</span></p>}
                        {method.accountName && <p className="text-sm"><span className="text-zinc-500 w-24 inline-block">Account Name:</span> <span className="font-medium">{method.accountName}</span></p>}
                        {method.accountNumber && <p className="text-sm"><span className="text-zinc-500 w-24 inline-block">Account No:</span> <span className="font-mono font-medium">{method.accountNumber}</span></p>}
                        {method.routingNumber && <p className="text-sm"><span className="text-zinc-500 w-24 inline-block">Routing No:</span> <span className="font-mono font-medium">{method.routingNumber}</span></p>}
                      </>
                    )}

                    {method.type === 'MOMO' && (
                      <>
                        <h4 className="text-sm font-bold flex items-center gap-2 mb-2">
                          Mobile Money (MoMo)
                          {method.provider && <span className="bg-primary/10 text-primary text-[10px] px-1.5 py-0.5 rounded-md uppercase">{method.provider}</span>}
                        </h4>
                        {method.accountName && <p className="text-sm"><span className="text-zinc-500 w-28 inline-block">Account Name:</span> <span className="font-medium">{method.accountName}</span></p>}
                        {(method.momoNumbers?.length ? true : !!method.phoneNumber) && (
                          <p className="text-sm"><span className="text-zinc-500 w-28 inline-block">MoMo Number(s):</span> <span className="font-mono font-medium">{method.momoNumbers?.join(', ') || method.phoneNumber}</span></p>
                        )}
                        {(method.payCodes?.length ? true : !!method.payCode) && (
                          <p className="text-sm"><span className="text-zinc-500 w-28 inline-block">Pay Code(s):</span> <span className="font-mono font-medium">{method.payCodes?.join(', ') || method.payCode}</span></p>
                        )}
                        {method.qrCode && (
                          <p className="text-sm"><span className="text-zinc-500 w-28 inline-block">QR Code/Link:</span> <span className="font-mono font-medium">{method.qrCode}</span></p>
                        )}
                      </>
                    )}

                    {(method.type === 'CARD' || method.type === 'CASH') && (
                      <h4 className="text-sm font-bold mb-2">
                        {method.name || (method.type === 'CARD' ? 'Card Payment' : 'Cash Payment')}
                      </h4>
                    )}

                    {method.instructions && (
                      <div className="pt-2 mt-2 border-t border-zinc-200">
                        <p className="text-xs text-zinc-500 leading-relaxed">{method.instructions}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-zinc-500 italic">No payment instructions configured.</p>
            )}
          </div>
          
          <div className="w-full md:w-64">
            <div className="rounded-2xl bg-primary text-primary-foreground p-6">
              <p className="text-sm font-medium text-primary-foreground/80 mb-1">Total Due</p>
              <p className="font-mono text-3xl font-bold">${previewInvoice.amount.toFixed(2)}</p>
            </div>
            {previewInvoice.status === "PAID" && (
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
