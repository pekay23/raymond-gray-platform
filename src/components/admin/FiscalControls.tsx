"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { DollarSign, Receipt, FileText, Save, Loader2, ShieldCheck, Wallet } from "lucide-react";

interface FiscalControlsProps {
  apiUrl: string;
  initialQuoted?: number | null;
  initialApproved?: number | null;
  initialInvoice?: string | null;
  initialPaymentStatus?: string | null;
  initialNotes?: string | null;
}

export function FiscalControls({
  apiUrl,
  initialQuoted,
  initialApproved,
  initialInvoice,
  initialPaymentStatus,
  initialNotes
}: FiscalControlsProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const [quoted, setQuoted] = useState<string>(initialQuoted?.toString() || "");
  const [approved, setApproved] = useState<string>(initialApproved?.toString() || "");
  const [invoice, setInvoice] = useState<string>(initialInvoice || "");
  const [paymentStatus, setPaymentStatus] = useState<string>(initialPaymentStatus || "UNPAID");
  const [notes, setNotes] = useState<string>(initialNotes || "");

  const handleSave = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(apiUrl, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quotedAmount: quoted ? parseFloat(quoted) : undefined,
          approvedAmount: approved ? parseFloat(approved) : undefined,
          invoiceNo: invoice || undefined,
          paymentStatus: paymentStatus,
          notes: notes || undefined
        })
      });

      if (res.ok) {
        toast.success("Ledger entry validated and saved");
        router.refresh();
      } else {
        toast.error("Failed to save operational finance data");
      }
    } catch (err) {
      toast.error("Strategic networking fault encountered");
    }
    setIsLoading(false);
  };

  return (
    <Card className="overflow-hidden border-border/50 shadow-xl bg-card group">
      <CardHeader className="bg-emerald-500/5 border-b border-border/50 p-5 flex flex-row items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform">
            <Wallet className="w-5 h-5" />
          </div>
          <CardTitle className="text-xs font-black uppercase tracking-widest text-foreground">Financial Ledger</CardTitle>
        </div>
        
        <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${
          paymentStatus === "PAID" ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-600" :
          paymentStatus === "PARTIAL" ? "bg-amber-500/10 border-amber-500/20 text-amber-600" :
          "bg-slate-500/10 border-slate-500/20 text-slate-500"
        }`}>
          {paymentStatus}
        </div>
      </CardHeader>

      <CardContent className="p-6 space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Estimate (GHS)</Label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground/60" />
              <Input
                type="number"
                placeholder="0.00"
                className="pl-8 h-11 font-bold rounded-xl border-border/50"
                value={quoted}
                onChange={(e) => setQuoted(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Final Cost (GHS)</Label>
            <div className="relative">
              <ShieldCheck className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground/60" />
              <Input
                type="number"
                placeholder="0.00"
                className="pl-8 h-11 font-bold rounded-xl border-border/50 bg-muted/20"
                value={approved}
                onChange={(e) => setApproved(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Invoice Reference</Label>
          <div className="relative">
            <Receipt className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground/60" />
            <Input
              type="text"
              placeholder="Reference Code"
              className="pl-8 h-11 font-bold rounded-xl border-border/50"
              value={invoice}
              onChange={(e) => setInvoice(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Payment Status</Label>
          <select
            className="w-full h-11 px-4 font-bold text-sm bg-background border border-border/50 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none appearance-none cursor-pointer shadow-sm"
            style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b7280'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E\")", backgroundPosition: "right 1rem center", backgroundRepeat: "no-repeat", backgroundSize: "1em" }}
            value={paymentStatus}
            onChange={(e) => setPaymentStatus(e.target.value)}
          >
            <option value="UNPAID">Unpaid</option>
            <option value="PARTIAL">Partially Settled</option>
            <option value="PAID">Fully Settled</option>
          </select>
        </div>

        <div className="space-y-2 pt-2 border-t border-border/50">
          <Label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Transaction Notes</Label>
          <div className="relative">
             <FileText className="absolute left-3 top-3 w-3.5 h-3.5 text-muted-foreground/60" />
             <textarea
               className="w-full min-h-[80px] p-3 pl-8 bg-background text-sm font-medium border border-border/50 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none resize-none shadow-sm"
               placeholder="Log payments, refunds, or terms..."
               value={notes}
               onChange={(e) => setNotes(e.target.value)}
             />
          </div>
        </div>

        <Button
          onClick={handleSave}
          disabled={isLoading}
          className="w-full h-11 rounded-xl gap-2 font-black uppercase tracking-widest text-xs shadow-xl shadow-emerald-500/20 hover:bg-emerald-600 transition-all active:scale-[0.98]"
        >
          {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Finalize Commit
        </Button>
      </CardContent>
    </Card>
  );
}
