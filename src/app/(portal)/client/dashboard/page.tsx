import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { FileText, CheckCircle, Clock, Plus, ArrowRight, Activity, MessageSquare, ShieldCheck } from "lucide-react";
import { format } from "date-fns";
import { ActiveJobsCarousel } from "@/components/client/ActiveJobsCarousel";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";

export default async function ClientDashboard() {
  const session = await auth();

  if (!session) {
    return (
      <div className="p-12 text-center bg-card border border-border rounded-3xl animate-in fade-in duration-500">
        <ShieldCheck className="w-12 h-12 text-destructive mx-auto mb-4 opacity-50" />
        <h3 className="text-xl font-bold text-foreground">Access Denied</h3>
        <p className="text-muted-foreground mt-2">You do not have the required permissions to view this dashboard.</p>
      </div>
    );
  }

  const myInquiries = await prisma.inquiry.findMany({
    where: { email: session.user.email || "" },
    orderBy: { createdAt: 'desc' },
  });

  const myVehicleBookings = await prisma.vehicleBooking.findMany({
    where: { email: session.user.email || "" },
    orderBy: { createdAt: 'desc' },
  });

  const allRequests = [
    ...myInquiries.map(i => ({
      id: i.id,
      createdAt: i.createdAt,
      startedAt: i.startedAt,
      status: i.status,
      message: i.message,
      type: 'INQUIRY'
    })),
    ...myVehicleBookings.map(v => ({
      id: v.id,
      createdAt: v.createdAt,
      startedAt: v.updatedAt,
      status: v.status,
      message: `[Vehicle Repair] ${v.vehicleMake} ${v.vehicleModel} - ${v.serviceType}`,
      type: 'VEHICLE'
    }))
  ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  const stats = {
    total: allRequests.length,
    pending: allRequests.filter(i => i.status !== "RESOLVED" && i.status !== "COMPLETED").length,
    resolved: allRequests.filter(i => i.status === "RESOLVED" || i.status === "COMPLETED").length,
  };

  const activeJobs = allRequests.filter(job => job.status === "IN_PROGRESS" || job.status === "ASSIGNED");

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-5xl mx-auto pb-20">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row justify-between items-end gap-8">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <span className="bg-primary text-primary-foreground text-[10px] font-black px-2.5 py-1 rounded-lg uppercase tracking-widest shadow-xl shadow-primary/10">
              Logged In
            </span>
            <span className="text-muted-foreground font-bold text-[10px] uppercase tracking-widest opacity-50">Welcome, {session.user.name}</span>
          </div>
          <h1 className="text-4xl font-extrabold text-foreground tracking-tighter leading-none">My Dashboard</h1>
          <p className="text-muted-foreground text-sm font-medium">Manage your service requests and track their progress.</p>
        </div>
        <Link 
          href="/services" 
          className="group relative flex items-center justify-center gap-4 px-10 py-5 bg-foreground text-background rounded-4xl shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] transition-all hover:scale-105 active:scale-95 overflow-hidden w-full md:w-auto"
        >
          <div className="absolute inset-0 bg-primary opacity-0 group-hover:opacity-10 transition-opacity"></div>
          <Plus className="w-6 h-6 fill-current" />
          <span className="text-sm font-black uppercase tracking-[0.2em]">New Request</span>
        </Link>
      </div>

      {/* ACTIVE JOBS CAROUSEL */}
      {activeJobs.length > 0 && (
        <div className="animate-in slide-in-from-bottom-6 duration-700">
           <div className="flex items-center gap-3 mb-6 ml-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              <h2 className="text-[10px] font-black text-primary uppercase tracking-[0.4em]">Active Requests</h2>
           </div>
           <ActiveJobsCarousel jobs={activeJobs} />
        </div>
      )}

      {/* STATS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <ClientStatCard title="Active Requests" value={stats.pending} icon={<Clock className="w-5 h-5" />} variant="amber" />
        <ClientStatCard title="Completed" value={stats.resolved} icon={<CheckCircle className="w-5 h-5" />} variant="primary" />
        <ClientStatCard title="All Requests" value={stats.total} icon={<FileText className="w-5 h-5" />} variant="blue" />
      </div>

      {/* RECENT ACTIVITY */}
      <div className="rounded-xl border border-border overflow-hidden">
        <div className="px-6 py-4 border-b border-border flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Activity className="w-4 h-4 text-primary" />
            <h2 className="text-base font-semibold text-foreground">Recent Activity</h2>
          </div>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/client/requests">View All</Link>
          </Button>
        </div>
        {allRequests.length === 0 ? (
          <div className="p-16 text-center">
            <MessageSquare className="w-10 h-10 text-muted-foreground/20 mx-auto mb-4" />
            <p className="text-muted-foreground text-sm italic mb-4">You have no requests yet.</p>
            <Button asChild variant="outline" size="sm">
              <Link href="/services">
                <Plus className="w-4 h-4 mr-2" /> Create Request
              </Link>
            </Button>
          </div>
        ) : (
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
                <TableRow key={req.id} className="cursor-pointer">
                  <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3 h-3" />
                      {format(new Date(req.createdAt), "MMM d, yyyy")}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        req.status === "RESOLVED" ? "default" :
                        req.status === "IN_PROGRESS" ? "secondary" : "outline"
                      }
                    >
                      {req.status?.replace("_", " ") ?? "PENDING"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground italic max-w-xs">
                    <span className="line-clamp-1">&quot;{req.message}&quot;</span>
                  </TableCell>
                  <TableCell>
                    <Link href="/client/requests">
                      <ArrowRight className="w-4 h-4 text-muted-foreground hover:text-primary transition-colors" />
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
      
    </div>
  );
}

function ClientStatCard({ title, value, icon, variant }: { title: string, value: number, icon: React.ReactNode, variant: 'amber' | 'primary' | 'blue' }) {
  const styles = {
    amber: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    primary: 'bg-primary/10 text-primary border-primary/20',
    blue: 'bg-blue-500/10 text-blue-400 border-blue-500/20'
  };

  return (
    <div className="bg-card p-8 rounded-4xl shadow-xl border border-border/50 flex items-center gap-8 group hover:border-primary/40 transition-all relative overflow-hidden">
      <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 border transition-all duration-500 group-hover:scale-110 group-hover:rotate-12 shadow-inner ${styles[variant]}`}>
        {icon}
      </div>
      <div>
        <p className="text-muted-foreground text-[10px] font-black uppercase tracking-[0.2em] opacity-50 mb-1">{title}</p>
        <p className="text-4xl font-black text-foreground tabular-nums tracking-tighter">{value}</p>
      </div>
      <div className="absolute -right-4 top-0 h-full w-1 bg-primary opacity-0 group-hover:opacity-100 transition-opacity"></div>
    </div>
  );
}
