import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { DollarSign, FileText, CheckCircle, AlertCircle, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import Link from "next/link";
import { format } from "date-fns";

export default async function ClientBillingPage() {
  const session = await auth();
  if (!session) {
    redirect("/signin?callbackUrl=/client/billing");
  }

  const email = session.user.email || "";

  const [inquiries, vehicleBookings] = await Promise.all([
    prisma.inquiry.findMany({
      where: {
        email,
        OR: [
          { quotedAmount: { not: null } },
          { approvedAmount: { not: null } },
          { invoiceNo: { not: null } },
        ],
      },
      select: {
        id: true,
        message: true,
        status: true,
        createdAt: true,
        quotedAmount: true,
        approvedAmount: true,
        invoiceNo: true,
        paymentStatus: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.vehicleBooking.findMany({
      where: {
        email,
        OR: [
          { quotedAmount: { not: null } },
          { approvedAmount: { not: null } },
          { invoiceNo: { not: null } },
        ],
      },
      select: {
        id: true,
        vehicleMake: true,
        vehicleModel: true,
        serviceType: true,
        status: true,
        createdAt: true,
        quotedAmount: true,
        approvedAmount: true,
        invoiceNo: true,
        paymentStatus: true,
        jobId: true,
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const allInvoices = [
    ...inquiries.map((i) => ({
      id: i.id,
      label: i.message.substring(0, 50),
      kind: "Service" as const,
      date: i.createdAt,
      quoted: i.quotedAmount,
      approved: i.approvedAmount,
      invoiceNo: i.invoiceNo,
      paymentStatus: i.paymentStatus || "UNPAID",
      ref: `#${i.id}`,
    })),
    ...vehicleBookings.map((v) => ({
      id: v.id,
      label: `${v.vehicleMake} ${v.vehicleModel} — ${v.serviceType}`,
      kind: "Vehicle" as const,
      date: v.createdAt,
      quoted: v.quotedAmount,
      approved: v.approvedAmount,
      invoiceNo: v.invoiceNo,
      paymentStatus: v.paymentStatus || "UNPAID",
      ref: v.jobId ? `#${v.jobId}` : `#${v.id.slice(0, 8)}`,
    })),
  ].sort((a, b) => b.date.getTime() - a.date.getTime());

  const totalOutstanding = allInvoices
    .filter((i) => i.paymentStatus !== "PAID")
    .reduce((sum, i) => sum + (i.approved ?? i.quoted ?? 0), 0);

  const totalPaid = allInvoices
    .filter((i) => i.paymentStatus === "PAID")
    .reduce((sum, i) => sum + (i.approved ?? i.quoted ?? 0), 0);

  const totalInvoices = allInvoices.length;
  const unpaidCount = allInvoices.filter((i) => i.paymentStatus !== "PAID").length;

  function paymentBadge(status: string) {
    switch (status) {
      case "PAID":
        return "bg-emerald-500/10 text-emerald-600 border-emerald-500/20";
      case "PARTIAL":
        return "bg-amber-500/10 text-amber-600 border-amber-500/20";
      default:
        return "bg-red-500/10 text-red-600 border-red-500/20";
    }
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      <div>
        <h1 className="text-2xl font-extrabold text-foreground tracking-tight">Invoices & Billing</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Track your invoices, payments, and outstanding balances.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-5">
            <p className="text-xs text-muted-foreground font-medium">Invoices</p>
            <p className="text-2xl font-extrabold text-foreground tabular-nums mt-1">{totalInvoices}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs text-muted-foreground font-medium">Unpaid</p>
            <p className="text-2xl font-extrabold text-red-600 tabular-nums mt-1">{unpaidCount}</p>
          </CardContent>
        </Card>
        <Card className="border-red-500/20">
          <CardContent className="p-5">
            <p className="text-xs text-muted-foreground font-medium">Outstanding</p>
            <p className="text-2xl font-extrabold text-red-600 tabular-nums mt-1">
              {totalOutstanding > 0 ? `GHS ${totalOutstanding.toLocaleString()}` : "—"}
            </p>
          </CardContent>
        </Card>
        <Card className="border-emerald-500/20">
          <CardContent className="p-5">
            <p className="text-xs text-muted-foreground font-medium">Total Paid</p>
            <p className="text-2xl font-extrabold text-emerald-600 tabular-nums mt-1">
              {totalPaid > 0 ? `GHS ${totalPaid.toLocaleString()}` : "—"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Invoices Table */}
      <Card>
        <CardHeader className="pb-0">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <FileText className="w-4 h-4 text-muted-foreground" />
            Invoice History
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          {allInvoices.length === 0 ? (
            <div className="py-12 text-center">
              <DollarSign className="w-10 h-10 text-muted-foreground/20 mx-auto mb-4" />
              <p className="text-sm text-muted-foreground">No invoices found.</p>
              <p className="text-xs text-muted-foreground mt-1">Invoices appear here once a quote or amount is assigned to your request.</p>
            </div>
          ) : (
            <>
              {/* Desktop */}
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Ref</TableHead>
                      <TableHead>Invoice #</TableHead>
                      <TableHead className="w-full">Description</TableHead>
                      <TableHead className="text-right">Quoted</TableHead>
                      <TableHead className="text-right">Approved</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {allInvoices.map((inv) => (
                      <TableRow key={`${inv.kind}-${inv.id}`}>
                        <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                          {format(new Date(inv.date), "MMM d, yyyy")}
                        </TableCell>
                        <TableCell className="text-xs font-mono text-muted-foreground">{inv.ref}</TableCell>
                        <TableCell className="text-xs font-mono">
                          {inv.invoiceNo || "—"}
                        </TableCell>
                        <TableCell className="text-sm text-foreground/80 max-w-xs truncate">
                          {inv.label}
                        </TableCell>
                        <TableCell className="text-sm tabular-nums text-right whitespace-nowrap">
                          {inv.quoted ? `GHS ${inv.quoted.toLocaleString()}` : "—"}
                        </TableCell>
                        <TableCell className="text-sm font-semibold tabular-nums text-right whitespace-nowrap">
                          {inv.approved ? `GHS ${inv.approved.toLocaleString()}` : "—"}
                        </TableCell>
                        <TableCell>
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider border ${paymentBadge(inv.paymentStatus)}`}>
                            {inv.paymentStatus}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Link href={`/client/requests/${inv.id}`} className="text-primary hover:underline">
                            <ArrowRight className="w-4 h-4" />
                          </Link>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile */}
              <div className="md:hidden space-y-3">
                {allInvoices.map((inv) => (
                  <Link
                    key={`${inv.kind}-${inv.id}`}
                    href={`/client/requests/${inv.id}`}
                    className="block p-4 bg-muted/20 rounded-xl border border-border hover:border-primary/30 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-muted-foreground">{inv.ref}</span>
                        {inv.invoiceNo && (
                          <span className="text-xs font-mono text-foreground">{inv.invoiceNo}</span>
                        )}
                      </div>
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase border ${paymentBadge(inv.paymentStatus)}`}>
                        {inv.paymentStatus}
                      </span>
                    </div>
                    <p className="text-sm text-foreground line-clamp-1">{inv.label}</p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-[11px] text-muted-foreground">
                        {format(new Date(inv.date), "MMM d, yyyy")}
                      </span>
                      <span className="text-sm font-semibold tabular-nums">
                        {inv.approved ? `GHS ${inv.approved.toLocaleString()}` : inv.quoted ? `GHS ${inv.quoted.toLocaleString()}` : "—"}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
