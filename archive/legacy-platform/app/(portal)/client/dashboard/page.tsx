import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { statusBadgeClasses, statusLabel } from "@/lib/status-colors";
import Link from "next/link";
import { FileText, CheckCircle, Clock, Plus, ArrowRight, MessageSquare } from "lucide-react";
import { format } from "date-fns";
import { ActiveJobsCarousel } from "@/components/client/ActiveJobsCarousel";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/portal/PageHeader";
import { KpiCard } from "@/components/portal/KpiCard";
import { SectionCard } from "@/components/portal/SectionCard";
import { redirect } from "next/navigation";

export default async function ClientDashboard() {
  const session = await auth();

  if (!session) {
    redirect("/signin?callbackUrl=/client/dashboard");
  }

  const [myInquiries, myVehicleBookings] = await Promise.all([
    prisma.inquiry.findMany({
      where: { email: session.user.email || "" },
      orderBy: { createdAt: "desc" },
      take: 50,
      select: { id: true, createdAt: true, startedAt: true, status: true, message: true, name: true, endCode: true },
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
    pending: allRequests.filter((i) => i.status !== "RESOLVED" && i.status !== "COMPLETED" && i.status !== "PAID").length,
    resolved: allRequests.filter((i) => i.status === "RESOLVED" || i.status === "COMPLETED" || i.status === "PAID").length,
  };

  const activeJobs = allRequests.filter((job) => job.status === "IN_PROGRESS" || job.status === "ASSIGNED");

  return (
    <div className="space-y-6 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <PageHeader title="My Dashboard" subtitle={`Welcome back, ${session.user.name}. Track your service requests here.`}>
        <Button asChild className="gap-2 rounded-xl font-bold">
          <Link href="/client/requests/new">
            <Plus className="h-4 w-4" /> New Request
          </Link>
        </Button>
      </PageHeader>

      {activeJobs.length > 0 && <ActiveJobsCarousel jobs={activeJobs} />}

      <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-3 no-scrollbar">
        <div className="snap-center shrink-0 w-[85vw] sm:w-auto">
          <KpiCard label="Active" value={stats.pending} icon={Clock} tone="warning" hint="Open requests" />
        </div>
        <div className="snap-center shrink-0 w-[85vw] sm:w-auto">
          <KpiCard label="Completed" value={stats.resolved} icon={CheckCircle} tone="success" hint="Resolved & closed" />
        </div>
        <div className="snap-center shrink-0 w-[85vw] sm:w-auto">
          <KpiCard label="Total" value={stats.total} icon={FileText} tone="info" hint="All-time requests" />
        </div>
      </div>

      <SectionCard title="Recent Requests">
        {allRequests.length === 0 ? (
          <div className="py-12 text-center">
            <MessageSquare className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" />
            <p className="mb-4 text-sm text-muted-foreground">You have no requests yet.</p>
            <Button asChild variant="outline" size="sm">
              <Link href="/client/requests/new">
                <Plus className="mr-2 h-4 w-4" /> Create Request
              </Link>
            </Button>
          </div>
        ) : (
          <>
            <div className="hidden md:block">
              <Table>
                <TableHeader>
                  <TableRow className="border-b border-border/50 bg-muted/20 hover:bg-muted/20">
                    <TableHead className="py-4 pl-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground w-24">ID</TableHead>
                    <TableHead className="py-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Type</TableHead>
                    <TableHead className="py-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground w-full">Request</TableHead>
                    <TableHead className="py-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Status</TableHead>
                    <TableHead className="py-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Date</TableHead>
                    <TableHead className="py-4 pr-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {allRequests.slice(0, 10).map((req) => (
                    <TableRow key={`${req.type}-${req.id}`} className="group hover:bg-muted/30 border-b border-border/50">
                      <TableCell className="pl-4 font-mono text-xs text-muted-foreground font-bold">
                        {String(req.id).slice(0, 8).toUpperCase()}
                      </TableCell>
                      <TableCell>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          req.type === "Vehicle" ? "bg-amber-500/10 text-amber-600 border-amber-500/30" :
                          "bg-blue-500/10 text-blue-600 border-blue-500/30"
                        }`}>
                          {req.type}
                        </span>
                      </TableCell>
                      <TableCell className="max-w-xs text-sm text-foreground font-medium">
                        <span className="line-clamp-1" title={req.message}>{req.message}</span>
                      </TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${statusBadgeClasses(req.status)}`}>
                          {statusLabel(req.status)}
                        </span>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-xs text-muted-foreground font-medium">
                        {format(new Date(req.createdAt), "MMM d, yyyy")}
                      </TableCell>
                      <TableCell className="pr-4 text-right">
                        <Link href={`/client/requests/${req.id}`} className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline">
                          Details <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-4 -mx-4 px-4 md:hidden no-scrollbar">
              {allRequests.slice(0, 10).map((req) => (
                <Link key={`${req.type}-${req.id}`} href={`/client/requests/${req.id}`} className="block shrink-0 w-[85vw] snap-center p-5 rounded-2xl border border-border/50 bg-card/60 backdrop-blur-md shadow-sm transition-all hover:shadow-md hover:border-primary/20">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-muted-foreground">{String(req.id).slice(0, 8).toUpperCase()}</span>
                    <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${statusBadgeClasses(req.status)}`}>
                      {statusLabel(req.status)}
                    </span>
                  </div>
                  <h3 className="line-clamp-2 text-sm font-bold text-foreground mb-4">{req.message}</h3>
                  <div className="flex items-center justify-between mt-auto pt-3 border-t border-border/30 text-xs font-medium text-muted-foreground">
                    <span className={`px-2 py-0.5 rounded-md border ${
                          req.type === "Vehicle" ? "bg-amber-500/10 text-amber-600 border-amber-500/30" :
                          "bg-blue-500/10 text-blue-600 border-blue-500/30"
                        }`}>
                          {req.type}
                    </span>
                    <span>{format(new Date(req.createdAt), "MMM d")}</span>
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