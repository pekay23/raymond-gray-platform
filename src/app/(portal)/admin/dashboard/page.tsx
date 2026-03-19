import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { FileText, AlertCircle, CheckCircle, Clock, TrendingUp, Users as UsersIcon, ArrowRight } from "lucide-react";
import { AnalyticsCharts } from "@/components/admin/AnalyticsCharts";
import { ActiveJobsList } from "@/components/admin/ActiveJobsList";
import { format, subDays } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default async function AdminDashboard() {
  const session = await auth();

  if (!session || session.user?.role !== "ADMIN") {
    return <div className="p-8 text-center font-bold text-destructive">Access Denied</div>;
  }

  // Fetch ALL Inquiries (Include Technician data now)
  const inquiries = await prisma.inquiry.findMany({
    orderBy: { createdAt: 'desc' },
    include: { technician: true },
  });

  // Fetch ALL Vehicle Bookings
  const vehicleBookings = await prisma.vehicleBooking.findMany({
    orderBy: { createdAt: 'desc' },
    include: { technician: true },
  });

  // Map to a unified format for generic handling in the dashboard
  const allJobs = [
    ...inquiries.map(i => ({
      id: i.id,
      createdAt: i.createdAt,
      startedAt: i.startedAt,
      name: i.name,
      phone: i.phone,
      message: i.message,
      status: i.status,
      type: 'INQUIRY',
      detailLink: `/admin/inquiries/${i.id}`,
      technician: i.technician,
    })),
    ...vehicleBookings.map(v => ({
      id: v.id,
      createdAt: v.createdAt,
      startedAt: v.updatedAt, // Using updatedAt as proxy for startedAt for now
      name: v.fullName,
      phone: v.whatsappNumber,
      message: `[Service: Vehicle Repair] ${v.vehicleMake} ${v.vehicleModel} - ${v.serviceType}`,
      status: v.status,
      type: 'VEHICLE',
      detailLink: `/admin/vehicle-bookings/${v.id}`,
      technician: v.technician,
    }))
  ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());


  // Fetch Technician Counts
  const totalTechs = await prisma.user.count({ where: { role: 'TECHNICIAN' } });
  const activeTechsCount = await prisma.user.count({
    where: {
      role: 'TECHNICIAN',
      assignedJobs: { some: { status: 'IN_PROGRESS' } }
    }
  });

  // Filter ACTIVE jobs
  const activeJobs = allJobs.filter(i => i.status === "IN_PROGRESS");

  // --- GROWTH CALCULATIONS ---
  const sevenDaysAgo = subDays(new Date(), 7);
  const fourteenDaysAgo = subDays(new Date(), 14);

  const thisWeekCount = allJobs.filter(i => i.createdAt >= sevenDaysAgo).length;
  const lastWeekCount = allJobs.filter(i => i.createdAt >= fourteenDaysAgo && i.createdAt < sevenDaysAgo).length;

  const growthRate = lastWeekCount === 0
    ? (thisWeekCount > 0 ? 100 : 0)
    : Math.round(((thisWeekCount - lastWeekCount) / lastWeekCount) * 100);

  const growthText = growthRate >= 0 ? `+${growthRate}% from last week` : `${growthRate}% last week`;

  // --- 1. CALCULATE SERVICE DISTRIBUTION ---
  const serviceCounts: Record<string, number> = {};
  allJobs.forEach(inq => {
    const match = inq.message.match(/\[Service: (.*?)\]/);
    const type = match ? match[1] : "General";
    serviceCounts[type] = (serviceCounts[type] || 0) + 1;
  });
  const serviceData = Object.keys(serviceCounts).map(key => ({ name: key, value: serviceCounts[key] }));

  // --- 2. CALCULATE TIMELINE ---
  const timelineData = [];
  for (let i = 6; i >= 0; i--) {
    const date = subDays(new Date(), i);
    const dateStr = format(date, 'MMM dd');
    const count = allJobs.filter(inq => format(new Date(inq.createdAt), 'MMM dd') === dateStr).length;
    timelineData.push({ date: dateStr, count });
  }

  const stats = {
    total: allJobs.length,
    emergency: allJobs.filter(i => i.message.includes("Emergency")).length,
    audit: allJobs.filter(i => i.message.includes("Audit")).length,
    servicing: allJobs.filter(i => i.message.includes("Servicing") || i.type === 'VEHICLE').length,
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">System Overview</h1>
          <p className="text-muted-foreground mt-1 flex items-center gap-2 font-medium">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse shadow-[0_0_8px_rgba(var(--primary),0.5)]"></span>
            Operational status: <span className="text-foreground font-bold">Online</span> • Welcome, {session.user.name}
          </p>
        </div>
      </div>

      {/* QUICK STATS - REFINED CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Requests"
          value={stats.total}
          trend={growthText}
          icon={<FileText className="w-5 h-5" />}
          variant="primary"
        />
        <StatCard
          title="Emergency"
          value={stats.emergency}
          trend={`${Math.round((stats.emergency / (stats.total || 1)) * 100)}% of volume`}
          icon={<AlertCircle className="w-5 h-5" />}
          variant="destructive"
        />
        <StatCard
          title="System Audits"
          value={stats.audit}
          trend={`${stats.audit} reports generated`}
          icon={<CheckCircle className="w-5 h-5" />}
          variant="primary"
        />
        <StatCard
          title="Active Servicing"
          value={stats.servicing}
          trend={`${allJobs.filter(i => (i.message.includes("Servicing") || i.type === 'VEHICLE') && (i.status === 'PENDING' || i.status === 'NEW')).length} pending action`}
          icon={<Clock className="w-5 h-5" />}
          variant="amber"
        />
      </div>

      {/* GRID LAYOUT: Charts + Live Ops */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left: Charts (Span 2 cols) */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-card p-6 rounded-2xl shadow-sm border border-border/50 overflow-hidden">
            <AnalyticsCharts timelineData={timelineData} serviceData={serviceData} />
          </div>

          {/* Recent Inquiries Table */}
          <div className="bg-card rounded-2xl shadow-sm border border-border/50 overflow-hidden">
            <div className="p-6 border-b border-border/50 flex justify-between items-center bg-muted/20">
              <div>
                <h2 className="text-lg font-bold text-foreground">Inquiry Pipeline</h2>
                <p className="text-sm text-muted-foreground font-medium mt-0.5">Latest service requests.</p>
              </div>
              <Link href="/admin/inquiries" className="group flex items-center gap-2 text-xs font-semibold text-primary bg-primary/10 px-4 py-2 rounded-xl hover:bg-primary transition-all hover:text-primary-foreground shadow-sm">
                View All
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Service</TableHead>
                  <TableHead className="w-full">Summary</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {allJobs.slice(0, 10).map((job) => (
                  <TableRow key={job.id}>
                    <TableCell className="text-muted-foreground text-xs whitespace-nowrap">
                      {format(new Date(job.createdAt), 'MMM dd, HH:mm')}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold text-xs border border-primary/20">
                          {job.name ? job.name[0].toUpperCase() : "U"}
                        </div>
                        <div>
                          <p className="font-medium text-foreground text-sm leading-tight">{job.name}</p>
                          <p className="text-[11px] text-muted-foreground">{job.phone || "—"}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {job.type === 'VEHICLE' ? (
                        <Badge variant="secondary">Vehicle</Badge>
                      ) : (
                        <ServiceBadge message={job.message} />
                      )}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-xs italic max-w-xs">
                      <span className="line-clamp-1" title={job.message}>&quot;{job.message}&quot;</span>
                    </TableCell>
                    <TableCell className="text-right">
                      <Link
                        href={job.detailLink}
                        className="inline-flex items-center justify-center h-8 w-8 bg-muted text-muted-foreground rounded-lg hover:bg-primary hover:text-primary-foreground transition-all shadow-sm"
                        aria-label={`View inquiry ${job.id}`}
                      >
                        <TrendingUp className="w-4 h-4" />
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Right: Live Operations */}
        <div className="lg:col-span-1">
          <div className="sticky top-8 space-y-6">
            <div className="bg-card text-card-foreground rounded-2xl p-8 shadow-sm border border-border relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity pointer-events-none">
                <UsersIcon className="w-24 h-24 rotate-12" />
              </div>
              <h3 className="text-2xl font-black mb-2 tracking-tight">Fleet Intelligence</h3>
              <p className="text-muted-foreground text-sm mb-6 leading-relaxed font-medium">
                Monitoring <span className="text-foreground font-bold underline decoration-primary underline-offset-4">{totalTechs}</span> technicians across the network.
                Status: <span className="text-primary font-black uppercase tracking-widest">{activeTechsCount} Active</span>
              </p>
              <div className="flex items-center gap-4">
                <div className="flex -space-x-3">
                  {[...Array(Math.min(activeTechsCount, 4))].map((_, i) => (
                    <div key={i} className="w-9 h-9 rounded-xl border-2 border-background bg-primary flex items-center justify-center text-[10px] font-black text-primary-foreground shadow-sm">
                      {i + 1}
                    </div>
                  ))}
                  {activeTechsCount > 4 && (
                    <div className="w-9 h-9 rounded-xl border-2 border-background bg-muted text-foreground flex items-center justify-center text-[10px] font-black shadow-sm">
                      +{activeTechsCount - 4}
                    </div>
                  )}
                </div>
                <span className="text-xs font-black uppercase tracking-widest opacity-60">Field Activity</span>
              </div>
            </div>
            
            <div className="bg-card rounded-2xl shadow-sm border border-border/50 overflow-hidden">
              <ActiveJobsList jobs={activeJobs} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, variant, trend }: { title: string, value: number, icon: React.ReactNode, variant: 'primary' | 'destructive' | 'amber', trend: string }) {
  const styles = {
    primary: 'bg-primary/10 text-primary border-primary/20',
    destructive: 'bg-destructive/10 text-destructive border-destructive/20',
    amber: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
  };

  return (
    <div className="bg-card p-6 rounded-2xl shadow-sm border border-border/50 group hover:border-primary/50 transition-all duration-300">
      <div className="flex justify-between items-start mb-6">
        <div className={`p-3 rounded-xl border transition-all duration-300 group-hover:scale-110 shadow-sm ${styles[variant]}`}>
          {icon}
        </div>
        <div className="text-right">
          <p className="text-muted-foreground text-[10px] font-bold uppercase tracking-widest opacity-70">{title}</p>
          <p className="text-3xl font-black text-foreground mt-1 tabular-nums tracking-tighter">{value}</p>
        </div>
      </div>
      <div className="pt-4 border-t border-border/30 flex items-center justify-between">
        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest opacity-60">{trend}</span>
        <div className={`w-1.5 h-1.5 rounded-full ${variant === 'destructive' ? 'bg-destructive shadow-[0_0_8px_rgba(239,68,68,0.5)]' : 'bg-primary shadow-[0_0_8px_rgba(16,185,129,0.5)]'}`} />
      </div>
    </div>
  );
}

function ServiceBadge({ message }: { message: string }) {
  if (message.includes("Emergency")) return <Badge variant="destructive">Emergency</Badge>;
  if (message.includes("Audit")) return <Badge variant="default">System Audit</Badge>;
  if (message.includes("Servicing")) return <Badge variant="secondary">Maintenance</Badge>;
  return <Badge variant="outline">Standard</Badge>;
}
