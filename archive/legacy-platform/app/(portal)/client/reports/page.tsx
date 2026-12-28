import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { BarChart3, CheckCircle, FileText, ArrowRight, Clock, Receipt } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import Link from "next/link";
import { format } from "date-fns";
import { PageHeader } from "@/components/portal/PageHeader";
import { KpiCard } from "@/components/portal/KpiCard";
import { SectionCard } from "@/components/portal/SectionCard";
import { ClientAiInsights } from "@/components/client/ClientAiInsights";

export default async function ClientReportsPage() {
  const session = await auth();
  if (!session) {
    redirect("/signin?callbackUrl=/client/reports");
  }

  const email = session.user.email || "";

  const [inquiries, vehicleBookings] = await Promise.all([
    prisma.inquiry.findMany({
      where: { email },
      select: {
        id: true,
        message: true,
        status: true,
        createdAt: true,
        completedAt: true,
        address: true,
        technician: { select: { name: true } },
        quotedAmount: true,
        approvedAmount: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.vehicleBooking.findMany({
      where: { email },
      select: {
        id: true,
        vehicleMake: true,
        vehicleModel: true,
        serviceType: true,
        status: true,
        createdAt: true,
        location: true,
        technician: { select: { name: true } },
        quotedAmount: true,
        approvedAmount: true,
        jobId: true,
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const completedInquiries = inquiries.filter((i) => i.status === "RESOLVED");
  const completedVehicles = vehicleBookings.filter(
    (v) => v.status === "COMPLETED" || v.status === "PAID"
  );

  const allCompleted = [
    ...completedInquiries.map((i) => ({
      id: i.id,
      label: i.message.substring(0, 60),
      kind: "Service" as const,
      location: i.address || "—",
      technician: i.technician?.name || "—",
      completedAt: i.completedAt,
      createdAt: i.createdAt,
      cost: i.approvedAmount ?? i.quotedAmount ?? null,
    })),
    ...completedVehicles.map((v) => ({
      id: v.id,
      label: `${v.vehicleMake} ${v.vehicleModel} — ${v.serviceType}`,
      kind: "Vehicle" as const,
      location: v.location || "—",
      technician: v.technician?.name || "—",
      completedAt: null as Date | null,
      createdAt: v.createdAt,
      cost: v.approvedAmount ?? v.quotedAmount ?? null,
    })),
  ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  const totalJobs = inquiries.length + vehicleBookings.length;
  const totalCompleted = allCompleted.length;
  const totalPending = totalJobs - totalCompleted;
  const totalSpent = allCompleted.reduce((sum, item) => sum + (item.cost || 0), 0);

  // Monthly breakdown (last 6 months)
  const monthlyBreakdown: { month: string; count: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const monthStr = format(d, "MMM yyyy");
    const count = allCompleted.filter((item) => {
      const itemDate = item.completedAt || item.createdAt;
      return format(new Date(itemDate), "MMM yyyy") === monthStr;
    }).length;
    monthlyBreakdown.push({ month: format(d, "MMM"), count });
  }

  const maxCount = Math.max(...monthlyBreakdown.map((m) => m.count), 1);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      <PageHeader title="Service Reports" subtitle="Summary of completed work and service history." />

      {/* AI estate insights (corporate clients only) */}
      <ClientAiInsights />

      {/* Stats */}
      <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-4 no-scrollbar">
        <div className="snap-center shrink-0 w-[75vw] sm:w-auto">
          <KpiCard label="Total Jobs" value={totalJobs} icon={FileText} tone="info" hint="All-time requests" />
        </div>
        <div className="snap-center shrink-0 w-[75vw] sm:w-auto">
          <KpiCard label="Completed" value={totalCompleted} icon={CheckCircle} tone="success" hint="Successfully resolved" />
        </div>
        <div className="snap-center shrink-0 w-[75vw] sm:w-auto">
          <KpiCard label="In Progress" value={totalPending} icon={Clock} tone="warning" hint="Pending completion" />
        </div>
        <div className="snap-center shrink-0 w-[75vw] sm:w-auto">
          <KpiCard label="Total Cost" value={totalSpent > 0 ? `GHS ${totalSpent.toLocaleString()}` : "—"} icon={Receipt} tone="default" hint="Total expenditure" />
        </div>
      </div>

      {/* Monthly Activity Chart */}
      <SectionCard title="Monthly Completions (Last 6 Months)" icon={BarChart3}>
        <div className="flex items-end gap-3 h-32 pt-4">
          {monthlyBreakdown.map((m) => (
            <div key={m.month} className="flex-1 flex flex-col items-center gap-1">
              <span className="text-[10px] font-bold text-muted-foreground tabular-nums">{m.count}</span>
              <div
                className="w-full bg-primary/20 rounded-t-md transition-all"
                style={{ height: `${Math.max((m.count / maxCount) * 100, 4)}%` }}
              >
                <div
                  className="w-full bg-primary rounded-t-md h-full transition-all duration-700"
                  style={{ opacity: m.count > 0 ? 1 : 0.2 }}
                />
              </div>
              <span className="text-[10px] font-medium text-muted-foreground">{m.month}</span>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Completed Work Table */}
      <SectionCard title="Completed Work History" icon={CheckCircle}>
        {allCompleted.length === 0 ? (
          <div className="py-12 text-center">
            <FileText className="w-10 h-10 text-muted-foreground/20 mx-auto mb-4" />
            <p className="text-sm text-muted-foreground">No completed work yet.</p>
          </div>
        ) : (
          <>
            {/* Desktop */}
            <div className="hidden md:block">
              <Table>
                <TableHeader>
                  <TableRow className="border-b border-border/50 bg-muted/20 hover:bg-muted/20">
                    <TableHead className="py-4 pl-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Date</TableHead>
                    <TableHead className="py-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Type</TableHead>
                    <TableHead className="py-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground w-full">Description</TableHead>
                    <TableHead className="py-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Technician</TableHead>
                    <TableHead className="py-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground text-right">Cost</TableHead>
                    <TableHead className="py-4 pr-4" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {allCompleted.map((item) => (
                    <TableRow key={`${item.kind}-${item.id}`} className="group hover:bg-muted/30 border-b border-border/50">
                      <TableCell className="pl-4 text-xs font-medium text-muted-foreground whitespace-nowrap">
                        {format(new Date(item.completedAt || item.createdAt), "MMM d, yyyy")}
                      </TableCell>
                      <TableCell>
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded border uppercase ${
                          item.kind === "Vehicle" ? "bg-amber-500/10 text-amber-600 border-amber-500/30" : "bg-blue-500/10 text-blue-600 border-blue-500/30"
                        }`}>
                          {item.kind}
                        </span>
                      </TableCell>
                      <TableCell className="text-sm font-semibold text-foreground/80 max-w-xs truncate">
                        {item.label}
                      </TableCell>
                      <TableCell className="text-sm font-medium text-muted-foreground whitespace-nowrap">
                        {item.technician}
                      </TableCell>
                      <TableCell className="text-sm font-bold tabular-nums text-right whitespace-nowrap">
                        {item.cost ? `GHS ${item.cost.toLocaleString()}` : "—"}
                      </TableCell>
                      <TableCell className="pr-4 text-right">
                        <Link href={`/client/requests/${item.id}`} className="text-primary hover:text-primary/80 transition-colors">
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
              {allCompleted.map((item) => (
                <Link
                  key={`${item.kind}-${item.id}`}
                  href={`/client/requests/${item.id}`}
                  className="block p-4 bg-card/60 backdrop-blur-md rounded-2xl border border-border/50 shadow-sm hover:shadow-md hover:border-primary/30 transition-all"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border uppercase ${
                      item.kind === "Vehicle" ? "bg-amber-500/10 text-amber-600 border-amber-500/30" : "bg-blue-500/10 text-blue-600 border-blue-500/30"
                    }`}>
                      {item.kind}
                    </span>
                    <span className="text-[11px] font-medium text-muted-foreground">
                      {format(new Date(item.completedAt || item.createdAt), "MMM d")}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-foreground line-clamp-1 mb-2">{item.label}</p>
                  <div className="flex items-center justify-between pt-2 border-t border-border/30">
                    <span className="text-xs text-muted-foreground">{item.technician || "Unassigned"}</span>
                    {item.cost && (
                      <span className="text-xs font-bold text-foreground tabular-nums">GHS {item.cost.toLocaleString()}</span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}
      </SectionCard>
    </div>
  );
}
