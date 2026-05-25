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
    <div className="space-y-6 pb-12">
      <PageHeader title="My Dashboard" subtitle={`Welcome back, ${session.user.name}. Track your service requests here.`}>
        <Button asChild className="gap-2 rounded-xl font-bold">
          <Link href="/client/requests/new">
            <Plus className="h-4 w-4" /> New Request
          </Link>
        </Button>
      </PageHeader>

      {activeJobs.length > 0 && <ActiveJobsCarousel jobs={activeJobs} />}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard label="Active" value={stats.pending} icon={Clock} tone="warning" hint="Open requests" />
        <KpiCard label="Completed" value={stats.resolved} icon={CheckCircle} tone="success" hint="Resolved & closed" />
        <KpiCard label="Total" value={stats.total} icon={FileText} tone="info" hint="All-time requests" />
      </div>

      <SectionCard
        title="Recent Activity"
        description="Your latest service requests"
        action={{ label: "View all", href: "/client/requests" }}
        bodyClassName={allRequests.length === 0 ? "p-5" : "p-0"}
      >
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
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="pl-5">Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-full">Request</TableHead>
                    <TableHead className="pr-5" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {allRequests.slice(0, 10).map((req) => (
                    <TableRow key={`${req.type}-${req.id}`}>
                      <TableCell className="pl-5 whitespace-nowrap text-xs text-muted-foreground">
                        {format(new Date(req.createdAt), "MMM d, yyyy")}
                      </TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold ${statusBadgeClasses(req.status)}`}>
                          {statusLabel(req.status)}
                        </span>
                      </TableCell>
                      <TableCell className="max-w-xs text-sm text-muted-foreground">
                        <span className="line-clamp-1">{req.message}</span>
                      </TableCell>
                      <TableCell className="pr-5">
                        <Link href={`/client/requests/${req.id}`} className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline">
                          Details <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <div className="divide-y divide-border md:hidden">
              {allRequests.slice(0, 10).map((req) => (
                <Link key={`${req.type}-${req.id}`} href={`/client/requests/${req.id}`} className="block p-4 transition-colors hover:bg-muted/40">
                  <div className="mb-2 flex items-center justify-between">
                    <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${statusBadgeClasses(req.status)}`}>
                      {statusLabel(req.status)}
                    </span>
                    <span className="text-[11px] text-muted-foreground">{format(new Date(req.createdAt), "MMM d")}</span>
                  </div>
                  <p className="line-clamp-2 text-sm text-foreground">{req.message}</p>
                </Link>
              ))}
            </div>
          </>
        )}
      </SectionCard>
    </div>
  );
}