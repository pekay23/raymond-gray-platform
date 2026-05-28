import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { statusBadgeClasses, statusLabel } from "@/lib/status-colors";
import Link from "next/link";
import { FileText, AlertCircle, Clock, Users as UsersIcon, ArrowRight } from "lucide-react";
import { AnalyticsCharts } from "@/components/admin/AnalyticsCharts";
import { ActiveJobsList } from "@/components/admin/ActiveJobsList";
import { PageHeader } from "@/components/portal/PageHeader";
import { KpiCard } from "@/components/portal/KpiCard";
import { SectionCard } from "@/components/portal/SectionCard";
import { format, subDays } from "date-fns";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { redirect } from "next/navigation";

export default async function AdminDashboard() {
  const session = await auth();

  if (!session) {
    redirect("/signin?callbackUrl=/admin/dashboard");
  }
  if (!["ADMIN", "SUPER_ADMIN"].includes(session.user?.role ?? "")) {
    redirect(`/${session.user.role.toLowerCase()}/dashboard`);
  }

  const sevenDaysAgo = subDays(new Date(), 7);
  const fourteenDaysAgo = subDays(new Date(), 14);

  // Parallel data fetching split into batches to avoid exceeding Neon DB connection limits (pool_size: 15)
  
  // Batch 1: Recent records
  const [recentInquiries, recentVehicleBookings] = await Promise.all([
    prisma.inquiry.findMany({
      orderBy: { createdAt: "desc" },
      take: 15,
      select: {
        id: true,
        createdAt: true,
        startedAt: true,
        name: true,
        phone: true,
        message: true,
        status: true,
        technician: { select: { name: true } },
      },
    }),
    prisma.vehicleBooking.findMany({
      orderBy: { createdAt: "desc" },
      take: 15,
      select: {
        id: true,
        createdAt: true,
        updatedAt: true,
        fullName: true,
        whatsappNumber: true,
        vehicleMake: true,
        vehicleModel: true,
        serviceType: true,
        status: true,
        technician: { select: { name: true } },
      },
    }),
  ]);

  // Batch 2: Analytics queries
  const [analyticsInquiries, analyticsBookings] = await Promise.all([
    prisma.inquiry.findMany({
      where: { createdAt: { gte: fourteenDaysAgo } },
      select: { createdAt: true, message: true },
    }),
    prisma.vehicleBooking.findMany({
      where: { createdAt: { gte: fourteenDaysAgo } },
      select: { createdAt: true, serviceType: true },
    }),
  ]);

  // Batch 3: Total counts
  const [totalInquiries, totalVehicleBookings, totalTechs] = await Promise.all([
    prisma.inquiry.count(),
    prisma.vehicleBooking.count(),
    prisma.user.count({ where: { role: "TECHNICIAN" } }),
  ]);

  // Batch 4: Active state counts
  const [activeTechsCount, emergencyCount, activeInqCount, activeVehCount] = await Promise.all([
    prisma.user.count({
      where: {
        role: "TECHNICIAN",
        OR: [
          { assignedJobs: { some: { status: "IN_PROGRESS" } } },
          { vehicleJobs: { some: { status: "IN_PROGRESS" } } },
        ],
      },
    }),
    prisma.inquiry.count({ where: { message: { contains: "Emergency", mode: "insensitive" } } }),
    prisma.inquiry.count({ where: { status: "IN_PROGRESS" } }),
    prisma.vehicleBooking.count({ where: { status: "IN_PROGRESS" } }),
  ]);

  const totalActiveJobs = activeInqCount + activeVehCount;

  // Merge intake channels into one chronological list for display.
  const allJobs = [
    ...recentInquiries.map((i) => ({
      id: i.id,
      createdAt: i.createdAt,
      startedAt: i.startedAt,
      name: i.name,
      phone: i.phone,
      message: i.message,
      status: i.status,
      type: "INQUIRY" as const,
      detailLink: `/admin/inquiries/${i.id}`,
      technician: i.technician,
    })),
    ...recentVehicleBookings.map((v) => ({
      id: v.id,
      createdAt: v.createdAt,
      startedAt: v.updatedAt,
      name: v.fullName,
      phone: v.whatsappNumber,
      message: `[Service: Vehicle Repair] ${v.vehicleMake} ${v.vehicleModel} - ${v.serviceType}`,
      status: v.status,
      type: "VEHICLE" as const,
      detailLink: `/admin/vehicle-bookings/${v.id}`,
      technician: v.technician,
    })),
  ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  const activeJobs = allJobs.filter((i) => i.status === "IN_PROGRESS");

  // Accurate trend metrics from the 14-day analytics window.
  const analyticalContext = [
    ...analyticsInquiries.map((i) => ({ createdAt: i.createdAt, message: i.message })),
    ...analyticsBookings.map((b) => ({ createdAt: b.createdAt, message: `[Service: ${b.serviceType}]` })),
  ];

  const thisWeekCount = analyticalContext.filter((i) => i.createdAt >= sevenDaysAgo).length;
  const lastWeekCount = analyticalContext.filter(
    (i) => i.createdAt >= fourteenDaysAgo && i.createdAt < sevenDaysAgo
  ).length;
  const growthRate =
    lastWeekCount === 0 ? (thisWeekCount > 0 ? 100 : 0) : Math.round(((thisWeekCount - lastWeekCount) / lastWeekCount) * 100);
  const growthText = growthRate >= 0 ? `+${growthRate}% vs last week` : `${growthRate}% vs last week`;

  const serviceCounts: Record<string, number> = {};
  analyticalContext.forEach((inq) => {
    const match = inq.message.match(/\[Service: (.*?)\]/);
    const type = match ? match[1] : "General";
    serviceCounts[type] = (serviceCounts[type] || 0) + 1;
  });
  const serviceData = Object.keys(serviceCounts).map((key) => ({ name: key, value: serviceCounts[key] }));

  const timelineData = [];
  for (let i = 6; i >= 0; i--) {
    const dateStr = format(subDays(new Date(), i), "MMM dd");
    const count = analyticalContext.filter(
      (inq) => format(new Date(inq.createdAt), "MMM dd") === dateStr
    ).length;
    timelineData.push({ date: dateStr, count });
  }

  const stats = {
    total: totalInquiries + totalVehicleBookings,
    emergency: emergencyCount,
    active: totalActiveJobs,
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <PageHeader
        title="Overview"
        subtitle={`Welcome back, ${session.user.name}. Request volume is ${growthRate > 0 ? "up" : "steady"} — ${growthText}.`}
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-bold text-muted-foreground">
          <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" />
          System active
        </span>
      </PageHeader>

      {/* KPI row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiCard label="Total Requests" value={stats.total} icon={FileText} tone="accent" hint="All-time requests handled" href="/admin/entries?tab=requests" />
        <KpiCard label="In Progress" value={stats.active} icon={Clock} tone="warning" hint="Jobs being worked on now" />
        <KpiCard label="Emergencies" value={stats.emergency} icon={AlertCircle} tone="danger" hint="Flagged urgent" />
        <KpiCard label="Technicians" value={totalTechs} icon={UsersIcon} tone="info" hint={`${activeTechsCount} active now`} href="/admin/entries?tab=field" />
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-12 gap-6 min-w-0">
        <div className="col-span-12 space-y-6 lg:col-span-8 min-w-0">
          <SectionCard title="Work Summary" description="Requests by category over the last 14 days">
            <AnalyticsCharts timelineData={timelineData} serviceData={serviceData} />
          </SectionCard>

          <SectionCard
            title="Recent Requests"
            description="Latest help & maintenance requests received"
            action={{ label: "Full log", href: "/admin/entries?tab=requests" }}
            bodyClassName="p-0"
          >
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <Table>
                <TableHeader>
                  <TableRow className="border-b border-border/50 bg-muted/20 hover:bg-muted/20">
                    <TableHead className="py-4 pl-5 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground w-24">ID</TableHead>
                    <TableHead className="py-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground w-48">Client</TableHead>
                    <TableHead className="py-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground w-full">Details</TableHead>
                    <TableHead className="py-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Status</TableHead>
                    <TableHead className="py-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Date</TableHead>
                    <TableHead className="py-4 pr-5 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {allJobs.slice(0, 8).map((job) => (
                    <TableRow key={`${job.type}-${job.id}`} className="group hover:bg-muted/30 border-b border-border/50">
                      <TableCell className="pl-5 font-mono text-xs text-muted-foreground font-bold">
                        {String(job.id).slice(0, 8).toUpperCase()}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3 py-0.5">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-muted text-xs font-bold text-foreground">
                            {job.name ? job.name[0].toUpperCase() : "?"}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-foreground max-w-[140px]">{job.name}</p>
                            <p className="text-[11px] text-muted-foreground font-medium">{job.phone || "No phone"}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="max-w-md text-xs text-foreground font-medium">
                        <span className="line-clamp-1" title={job.message}>{job.message}</span>
                      </TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase ${statusBadgeClasses(job.status)}`}>
                          {statusLabel(job.status)}
                        </span>
                      </TableCell>
                      <TableCell className="whitespace-nowrap font-mono text-[11px] text-muted-foreground font-medium">
                        {format(new Date(job.createdAt), "MMM dd, HH:mm")}
                      </TableCell>
                      <TableCell className="pr-5 text-right">
                        <Link
                          href={job.detailLink}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
                          aria-label="View request"
                        >
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Mobile list */}
            <div className="divide-y divide-border md:hidden">
              {allJobs.slice(0, 6).map((job) => (
                <Link key={`${job.type}-${job.id}`} href={job.detailLink} className="block p-4 transition-colors hover:bg-muted/40">
                  <div className="mb-2 flex items-center justify-between">
                    <span className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${statusBadgeClasses(job.status)}`}>
                      {statusLabel(job.status)}
                    </span>
                    <span className="font-mono text-[11px] text-muted-foreground">{format(new Date(job.createdAt), "MMM dd, HH:mm")}</span>
                  </div>
                  <p className="text-sm font-bold text-foreground">{job.name}</p>
                  <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{job.message}</p>
                </Link>
              ))}
            </div>
          </SectionCard>
        </div>

        <div className="col-span-12 space-y-6 lg:col-span-4 min-w-0">
          <div className="lg:sticky lg:top-6">
            <ActiveJobsList jobs={activeJobs} />
          </div>
        </div>
      </div>
    </div>
  );
}
