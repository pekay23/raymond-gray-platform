import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { CheckCircle, Clock, Play, MapPin, ArrowRight, Activity, ShieldCheck, Zap, Briefcase } from "lucide-react";
import { format } from "date-fns";

export default async function TechDashboard() {
  const session = await auth();
  
  if (!session || session.user.role !== "TECHNICIAN") {
    return (
      <div className="p-12 text-center bg-card border border-border rounded-3xl animate-in fade-in duration-500">
        <ShieldCheck className="w-12 h-12 text-destructive mx-auto mb-4 opacity-50" />
        <h3 className="text-xl font-bold text-foreground">Access Denied</h3>
        <p className="text-muted-foreground mt-2">You do not have the required permissions to view this dashboard.</p>
      </div>
    );
  }
  // 1. Fetch Inquiries assigned to THIS technician
  const assignedInquiries = await prisma.inquiry.findMany({
    where: { 
      technicianId: session.user.id,
      status: { in: ["ASSIGNED", "IN_PROGRESS"] }
    },
    orderBy: { createdAt: "desc" }
  });

  const completedInquiries = await prisma.inquiry.count({ 
    where: { 
      technicianId: session.user.id,
      status: "RESOLVED" 
    } 
  });

  // 2. Fetch Vehicle Bookings assigned to THIS technician
  const assignedVehicleBookings = await prisma.vehicleBooking.findMany({
    where: {
      technicianId: session.user.id,
      status: { in: ["ASSIGNED", "IN_PROGRESS"] }
    },
    orderBy: { createdAt: "desc" }
  });

  const completedVehicleBookings = await prisma.vehicleBooking.count({
    where: {
      technicianId: session.user.id,
      status: "COMPLETED"
    }
  });

  // Combine and format
  const allAssignedJobs = [
    ...assignedInquiries.map(i => ({
      id: i.id,
      createdAt: i.createdAt,
      status: i.status,
      name: i.name,
      message: i.message,
      latitude: i.latitude,
      detailLink: `/technician/jobs/${i.id}`,
    })),
    ...assignedVehicleBookings.map(v => ({
      id: v.id,
      createdAt: v.createdAt,
      status: v.status,
      name: v.fullName,
      message: `[Vehicle Repair] ${v.vehicleMake} ${v.vehicleModel} - ${v.serviceType}`,
      latitude: null,
      detailLink: `/technician/vehicle-jobs/${v.id}`,
    }))
  ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  const totalCompleted = completedInquiries + completedVehicleBookings;

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-5xl mx-auto pb-20">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row justify-between items-end gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <span className="bg-primary text-primary-foreground text-[10px] font-black px-2.5 py-1 rounded-lg uppercase tracking-widest shadow-xl shadow-primary/10">
              Staff Portal
            </span>
            <span className="text-muted-foreground font-bold text-[10px] uppercase tracking-widest opacity-50">Welcome, {session.user.name}</span>
          </div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight leading-none">Dashboard</h1>
          <p className="text-muted-foreground text-sm font-medium">Manage your assigned jobs and track completions.</p>
        </div>
        <div className="flex items-center gap-3">
           <div className="px-5 py-2.5 bg-card border border-border/50 rounded-2xl shadow-sm text-[10px] font-black text-primary uppercase tracking-[0.2em] flex items-center gap-3">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            System Online
          </div>
        </div>
      </div>

      {/* STATS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <TechStatCard title="Active Jobs" value={allAssignedJobs.length} icon={<Clock className="w-5 h-5" />} variant="primary" />
        <TechStatCard title="Total Completed" value={totalCompleted} icon={<CheckCircle className="w-5 h-5" />} variant="blue" />
        <div className="bg-foreground text-background p-6 rounded-4xl border border-foreground shadow-2xl relative overflow-hidden group">
           <div className="absolute -right-6 -bottom-6 opacity-10 group-hover:rotate-12 transition-transform">
             <Zap className="w-24 h-24" />
           </div>
           <div className="relative z-10">
             <p className="text-background/40 text-[10px] font-black uppercase tracking-widest mb-1">Status</p>
             <p className="text-xl font-black tracking-tighter text-background">Ready for Dispatch</p>
             <div className="mt-4 flex items-center gap-2">
               <div className="px-3 py-1 bg-primary text-primary-foreground rounded-lg text-[9px] font-black uppercase tracking-widest">Available</div>
             </div>
           </div>
        </div>
      </div>

      {/* ASSIGNED JOBS BOARD */}
      <div className="bg-card rounded-[2.5rem] shadow-2xl border border-border/50 overflow-hidden">
        <div className="p-10 border-b border-border/30 flex justify-between items-center bg-muted/5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20">
              <Activity className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-black text-foreground tracking-tighter">My Jobs</h2>
              <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-50">Current assignments</p>
            </div>
          </div>
          <Link href="/technician/jobs" className="text-[10px] font-black text-primary hover:text-foreground uppercase tracking-widest bg-primary/10 px-4 py-2 rounded-xl transition-colors">
            View All
          </Link>
        </div>
        
        <div className="divide-y divide-border/30">
          {allAssignedJobs.length === 0 ? (
            <div className="p-24 text-center">
              <div className="w-20 h-20 bg-muted/20 border border-border/50 border-dashed rounded-4xl flex items-center justify-center mx-auto mb-8 animate-pulse">
                <Briefcase className="w-10 h-10 text-muted-foreground/20" />
              </div>
              <h3 className="text-xl font-black text-foreground tracking-tight mb-2">No Active Jobs</h3>
              <p className="text-muted-foreground font-medium italic">You have no jobs assigned at the moment.</p>
            </div>
          ) : (
            allAssignedJobs.map((job) => (
              <div key={job.id} className="p-10 hover:bg-muted/30 transition-all flex flex-col lg:flex-row gap-10 justify-between items-start lg:items-center group">
                
                <div className="flex-1 space-y-6">
                  <div className="flex flex-wrap items-center gap-4">
                    <span className={`text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest border shadow-sm transition-all ${
                      job.status === 'IN_PROGRESS' 
                        ? 'bg-primary/20 text-primary border-primary/30' 
                        : 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                    }`}>
                      {job.status.replace("_", " ")}
                    </span>
                    <span className="text-[10px] font-black text-muted-foreground opacity-40 uppercase tracking-widest flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5"/>
                      Received: {format(new Date(job.createdAt), "MMM d, HH:mm")}
                    </span>
                  </div>
                  
                  <div>
                    <h3 className="text-2xl font-black text-foreground tracking-tighter group-hover:text-primary transition-colors leading-none mb-3">{job.name}</h3>
                    <p className="text-base text-muted-foreground font-medium line-clamp-2 max-w-2xl italic leading-relaxed">
                      &quot;{job.message}&quot;
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-6 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] opacity-50">
                     <span className="flex items-center gap-2">
                       <MapPin className="w-4 h-4 text-primary opacity-60"/> 
                       {job.latitude ? "Location verified" : "Location pending"}
                     </span>
                     <div className="w-1 h-1 bg-border rounded-full"></div>
                     <span className="flex items-center gap-2">
                       <Zap className="w-4 h-4 text-primary opacity-40" />
                       Standard Priority
                     </span>
                  </div>
                </div>

                {/* Primary Action Button */}
                <Link 
                  href={job.detailLink}
                  className={`flex items-center gap-4 px-10 py-5 rounded-4xl font-black text-xs uppercase tracking-[0.2em] transition-all shadow-[0_15px_30px_-5px_rgba(0,0,0,0.1)] active:scale-[0.98] w-full lg:w-auto justify-center group/btn relative overflow-hidden ${
                    job.status === 'IN_PROGRESS' 
                      ? "bg-primary text-primary-foreground hover:shadow-primary/30" 
                      : "bg-foreground text-background hover:shadow-foreground/30"
                  }`}
                >
                  <div className="absolute inset-0 bg-white/10 opacity-0 group-hover/btn:opacity-100 transition-opacity"></div>
                  {job.status === 'IN_PROGRESS' ? (
                    <><Activity className="w-5 h-5 group-hover:animate-pulse" /> Resume Job</>
                  ) : (
                    <><Play className="w-5 h-5 fill-current group-hover:scale-110 transition-transform" /> Start Job</>
                  )}
                  <ArrowRight className="w-5 h-5 transition-transform group-hover/btn:translate-x-1" />
                </Link>
              </div>
            ))
          )}
        </div>
      </div>
      
    </div>
  );
}

function TechStatCard({ title, value, icon, variant }: { title: string, value: number, icon: React.ReactNode, variant: 'primary' | 'blue' }) {
  const styles = {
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
