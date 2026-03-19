import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { MapPin, Clock, ArrowRight, ShieldCheck, Activity, Briefcase, Zap } from "lucide-react";
import { format } from "date-fns";

export default async function TechJobsList({ searchParams }: { searchParams: { search?: string } }) {
  const session = await auth();
  const search = searchParams.search;
  
  if (!session || session.user.role !== "TECHNICIAN") {
    return (
      <div className="p-12 text-center bg-card border border-border rounded-3xl animate-in fade-in duration-500">
        <ShieldCheck className="w-12 h-12 text-destructive mx-auto mb-4 opacity-50" />
        <h3 className="text-xl font-bold text-foreground">Access Denied</h3>
        <p className="text-muted-foreground mt-2">Operator credentials localized but insufficient for this mission sector.</p>
      </div>
    );
  }

  // Fetch only jobs assigned to this technician
  const jobs = await prisma.inquiry.findMany({
    where: { 
      technicianId: session.user.id,
      status: { not: "RESOLVED" }, // Only show active jobs
      OR: search ? [
        { name: { contains: search, mode: 'insensitive' } },
        { message: { contains: search, mode: 'insensitive' } }
      ] : undefined
    },
    orderBy: { createdAt: "desc" }
  });

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-4xl mx-auto">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-end gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <span className="bg-primary text-primary-foreground text-[10px] font-black px-2.5 py-1 rounded-lg uppercase tracking-widest shadow-xl shadow-primary/10">
              Active Jobs
            </span>
            <span className="text-muted-foreground font-bold text-[10px] uppercase tracking-widest opacity-50">Total Jobs: {jobs.length}</span>
          </div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight leading-none">My Jobs</h1>
          <p className="text-muted-foreground text-sm font-medium">View your assigned service jobs.</p>
        </div>
      </div>

      {jobs.length === 0 ? (
        <div className="bg-card p-20 rounded-[2.5rem] text-center border border-dashed border-border shadow-xl relative overflow-hidden group">
          <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
          <div className="relative z-10 space-y-4">
            <div className="w-20 h-20 bg-muted/20 border border-border/50 rounded-full flex items-center justify-center mx-auto mb-6">
              <Activity className="w-10 h-10 text-muted-foreground/30 animate-pulse" />
            </div>
            <h3 className="text-xl font-black text-foreground tracking-tight">No Jobs</h3>
            <p className="text-muted-foreground max-w-sm mx-auto font-medium">You have no active jobs at the moment.</p>
          </div>
        </div>
      ) : (
        <div className="grid gap-4">
          {jobs.map((job) => (
            <Link 
              key={job.id} 
              href={`/technician/jobs/${job.id}`}
              className="block bg-card rounded-4xlrder border-border/50 shadow-sm hover:shadow-2xl hover:shadow-primary/5 hover:border-primary/30 transition-all group relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-10 transition-opacity">
                <Briefcase className="w-32 h-32" />
              </div>

              <div className="p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10">
                <div className="space-y-4 flex-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className={`text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest border shadow-sm ${
                      job.status === 'IN_PROGRESS' 
                        ? 'bg-primary/20 text-primary border-primary/30' 
                        : 'bg-muted/10 text-muted-foreground border-border'
                    }`}>
                      {job.status.replace("_", " ")}
                    </span>
                    <span className="text-[10px] font-bold text-muted-foreground flex items-center gap-1.5 opacity-60">
                      <Clock className="w-3.5 h-3.5"/>
                      {format(new Date(job.createdAt), "MMM d, h:mm a")}
                    </span>
                  </div>
                  
                  <div>
                    <h3 className="text-xl font-black text-foreground tracking-tight mb-2 group-hover:text-primary transition-colors">{job.name}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-2 font-medium leading-relaxed max-w-2xl italic">&quot;{job.message}&quot;</p>
                  </div>
                  
                  <div className="flex items-center gap-4 text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-60">
                    <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-primary"/>
                        {job.latitude ? "Geo-Coordinates Authenticated" : "Accra Metropolitan Sector"}
                    </div>
                    <div className="w-1 h-1 bg-border rounded-full"></div>
                    <div className="flex items-center gap-2">
                        <Zap className="w-3.5 h-3.5 text-primary opacity-50"/>
                        Priority Alpha
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="hidden md:flex flex-col items-end mr-4">
                    <span className="text-xs font-bold text-foreground uppercase">Active</span>
                  </div>
                  <div className="w-14 h-14 bg-muted/20 border border-border group-hover:bg-primary group-hover:border-primary group-hover:text-primary-foreground transition-all rounded-2xl flex items-center justify-center shadow-inner group-hover:shadow-xl group-hover:shadow-primary/20">
                    <ArrowRight className="w-6 h-6 transition-transform group-hover:translate-x-1"/>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
      
      <p className="text-center text-[10px] font-black text-muted-foreground uppercase tracking-[0.4em] opacity-30 pt-10">
        Property of Raymond Gray
      </p>
    </div>
  );
}
