import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { statusBadgeClasses, statusLabel } from "@/lib/status-colors";
import Link from "next/link";
import { FileText, CheckCircle, Clock, Plus, ArrowRight, Activity, MessageSquare, ShieldCheck } from "lucide-react";
import { format } from "date-fns";
import { ActiveJobsCarousel } from "@/components/client/ActiveJobsCarousel";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { redirect } from "next/navigation";

export default async function ClientDashboard() {
  const session = await auth();

  if (!session) {
    redirect("/signin?callbackUrl=/client/dashboard");
  }

  // Parallel data fetching with granular selects
  const [myInquiries, myVehicleBookings] = await Promise.all([
    prisma.inquiry.findMany({
      where: { email: session.user.email || "" },
      orderBy: { createdAt: "desc" },
      take: 50,
      select: {
        id: true,
        createdAt: true,
        startedAt: true,
        status: true,
        message: true,
        name: true,
        endCode: true,
      },
    }),
    prisma.vehicleBooking.findMany({
      where: { email: session.user.email || "" },
      orderBy: { createdAt: "desc" },
      take: 50,
      select: {
        id: true,
        createdAt: true,
        updatedAt: true,
        status: true,
        vehicleMake: true,
        vehicleModel: true,
        serviceType: true,
        fullName: true,
      },
    }),
  ]);

  const allRequests = [
    ...myInquiries.map((i) => ({
      id: i.id,
      createdAt: i.createdAt,
      startedAt: i.startedAt,
      status: i.status,
      message: i.message,
      type: "Service" as const,
      name: i.name,
      endCode: i.endCode,
    })),
    ...myVehicleBookings.map((v) => ({
      id: v.id,
      createdAt: v.createdAt,
      startedAt: v.updatedAt,
      status: v.status,
      message: `${v.vehicleMake} ${v.vehicleModel} — ${v.serviceType}`,
      type: "Vehicle" as const,
      name: v.fullName,
      endCode: null,
    })),
  ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  const stats = {
    total: allRequests.length,
    pending: allRequests.filter(
      (i) => i.status !== "RESOLVED" && i.status !== "COMPLETED" && i.status !== "PAID"
    ).length,
    resolved: allRequests.filter(
      (i) => i.status === "RESOLVED" || i.status === "COMPLETED" || i.status === "PAID"
    ).length,
  };

  const activeJobs = allRequests.filter(
    (job) => job.status === "IN_PROGRESS" || job.status === "ASSIGNED"
  );

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-foreground tracking-tight">My Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Welcome back, {session.user.name}. Track your service requests here.
          </p>
        </div>
        <Button asChild size="lg" className="gap-2 px-5 py-2.5 rounded-xl text-sm font-bold shadow-sm shrink-0">
          <Link href="/services">
            <Plus className="w-4 h-4" /> New Request
          </Link>
        </Button>
      </div>

      {/* Active Jobs Carousel */}
      {activeJobs.length > 0 && <ActiveJobsCarousel jobs={activeJobs} />}

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-11 h-11 bg-amber-500/10 rounded-xl flex items-center justify-center shrink-0 border border-amber-500/20">
              <Clock className="w-5 h-5 text-amber-500" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-medium">Active</p>
              <p className="text-2xl font-extrabold text-foreground tabular-nums">{stats.pending}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-11 h-11 bg-emerald-500/10 rounded-xl flex items-center justify-center shrink-0 border border-emerald-500/20">
              <CheckCircle className="w-5 h-5 text-emerald-500" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-medium">Completed</p>
              <p className="text-2xl font-extrabold text-foreground tabular-nums">{stats.resolved}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-11 h-11 bg-blue-500/10 rounded-xl flex items-center justify-center shrink-0 border border-blue-500/20">
              <FileText className="w-5 h-5 text-blue-500" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-medium">Total</p>
              <p className="text-2xl font-extrabold text-foreground tabular-nums">{stats.total}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader className="pb-0">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <Activity className="w-4 h-4 text-muted-foreground" />
              Recent Activity
            </CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/client/requests">View All</Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="pt-4">
          {allRequests.length === 0 ? (
            <div className="py-16 text-center">
              <MessageSquare className="w-10 h-10 text-muted-foreground/20 mx-auto mb-4" />
              <p className="text-sm text-muted-foreground mb-4">You have no requests yet.</p>
              <Button asChild variant="outline" size="sm">
                <Link href="/services">
                  <Plus className="w-4 h-4 mr-2" /> Create Request
                </Link>
              </Button>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="w-full">Message</TableHead>
                      <TableHead />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {allRequests.slice(0, 10).map((req) => (
                      <TableRow key={req.id}>
                        <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                          {format(new Date(req.createdAt), "MMM d, yyyy")}
                        </TableCell>
                        <TableCell>
                          <span className={`inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border ${statusBadgeClasses(req.status)}`}>
                            {statusLabel(req.status)}
                          </span>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground italic max-w-xs">
                          <span className="line-clamp-1">{req.message}</span>
                        </TableCell>
                        <TableCell>
                          <Link
                            href={`/client/requests/${req.id}`}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                          >
                            Details <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden space-y-3">
                {allRequests.slice(0, 10).map((req) => (
                  <Link
                    key={req.id}
                    href={`/client/requests/${req.id}`}
                    className="block p-4 bg-muted/20 rounded-xl border border-border hover:border-primary/30 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border ${statusBadgeClasses(req.status)}`}>
                        {statusLabel(req.status)}
                      </span>
                      <span className="text-[11px] text-muted-foreground">{format(new Date(req.createdAt), "MMM d")}</span>
                    </div>
                    <p className="text-sm text-foreground line-clamp-2">{req.message}</p>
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
