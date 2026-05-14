import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { statusBadgeClasses, statusLabel } from "@/lib/status-colors";
import { BarChart3, CheckCircle, Clock, FileText, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import Link from "next/link";
import { format } from "date-fns";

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
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      <div>
        <h1 className="text-2xl font-extrabold text-foreground tracking-tight">Service Reports</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Summary of completed work and service history.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-5">
            <p className="text-xs text-muted-foreground font-medium">Total Jobs</p>
            <p className="text-2xl font-extrabold text-foreground tabular-nums mt-1">{totalJobs}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs text-muted-foreground font-medium">Completed</p>
            <p className="text-2xl font-extrabold text-emerald-600 tabular-nums mt-1">{totalCompleted}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs text-muted-foreground font-medium">In Progress</p>
            <p className="text-2xl font-extrabold text-amber-600 tabular-nums mt-1">{totalPending}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs text-muted-foreground font-medium">Total Cost</p>
            <p className="text-2xl font-extrabold text-foreground tabular-nums mt-1">
              {totalSpent > 0 ? `GHS ${totalSpent.toLocaleString()}` : "—"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Activity Chart */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-muted-foreground" />
            Monthly Completions (Last 6 Months)
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="flex items-end gap-3 h-32">
            {monthlyBreakdown.map((m) => (
              <div key={m.month} className="flex-1 flex flex-col items-center gap-1">
                <span className="text-[10px] font-bold text-muted-foreground tabular-nums">{m.count}</span>
                <div
                  className="w-full bg-primary/20 rounded-t-md transition-all"
                  style={{ height: `${Math.max((m.count / maxCount) * 100, 4)}%` }}
                >
                  <div
                    className="w-full bg-primary rounded-t-md h-full"
                    style={{ opacity: m.count > 0 ? 1 : 0.2 }}
                  />
                </div>
                <span className="text-[10px] font-medium text-muted-foreground">{m.month}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Completed Work Table */}
      <Card>
        <CardHeader className="pb-0">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-muted-foreground" />
            Completed Work History
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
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
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead className="w-full">Description</TableHead>
                      <TableHead>Technician</TableHead>
                      <TableHead className="text-right">Cost</TableHead>
                      <TableHead />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {allCompleted.map((item) => (
                      <TableRow key={`${item.kind}-${item.id}`}>
                        <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                          {format(new Date(item.completedAt || item.createdAt), "MMM d, yyyy")}
                        </TableCell>
                        <TableCell>
                          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase ${
                            item.kind === "Vehicle" ? "bg-amber-500/10 text-amber-600" : "bg-blue-500/10 text-blue-600"
                          }`}>
                            {item.kind}
                          </span>
                        </TableCell>
                        <TableCell className="text-sm text-foreground/80 max-w-xs truncate">
                          {item.label}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                          {item.technician}
                        </TableCell>
                        <TableCell className="text-sm font-semibold tabular-nums text-right whitespace-nowrap">
                          {item.cost ? `GHS ${item.cost.toLocaleString()}` : "—"}
                        </TableCell>
                        <TableCell>
                          <Link href={`/client/requests/${item.id}`} className="text-primary hover:underline">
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
                    className="block p-4 bg-muted/20 rounded-xl border border-border hover:border-primary/30 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase ${
                        item.kind === "Vehicle" ? "bg-amber-500/10 text-amber-600" : "bg-blue-500/10 text-blue-600"
                      }`}>
                        {item.kind}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        {format(new Date(item.completedAt || item.createdAt), "MMM d")}
                      </span>
                    </div>
                    <p className="text-sm text-foreground line-clamp-1">{item.label}</p>
                    {item.cost && (
                      <p className="text-xs font-semibold text-foreground mt-1 tabular-nums">GHS {item.cost.toLocaleString()}</p>
                    )}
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
