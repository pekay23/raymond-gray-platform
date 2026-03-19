"use client";

import Link from "next/link";
import { Clock, ArrowRight } from "lucide-react";
import { JobTimer } from "@/components/client/JobTimer";

interface Job {
  id: number | string;
  message: string;
  name?: string | null;
  startedAt?: Date | null;
  technician?: { name: string | null } | null;
  detailLink?: string | null;
}

export function ActiveJobsList({ jobs }: { jobs: Job[] }) {
  if (jobs.length === 0) {
    return (
      <div className="bg-card p-10 rounded-2xl border border-border/50 shadow-sm h-full flex flex-col items-center justify-center text-center">
        <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-6 border border-primary/20 transition-transform hover:scale-110">
          <Clock className="w-8 h-8 text-primary opacity-40" />
        </div>
        <h3 className="text-xl font-extrabold text-foreground tracking-tight">Quiet Operations</h3>
        <p className="text-sm text-muted-foreground font-medium mt-2 max-w-[200px]">No active assignments are currently being tracked.</p>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-2xl shadow-sm border border-border/50 overflow-hidden h-full flex flex-col">
      <div className="p-6 border-b border-border/50 flex items-center justify-between bg-muted/10">
        <div className="flex items-center gap-3">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary/40 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-primary shadow-[0_0_8px_rgba(var(--primary),0.5)]"></span>
          </span>
          <h2 className="text-sm font-black text-foreground uppercase tracking-widest">Live Operations</h2>
        </div>
        <span className="text-[10px] font-black bg-primary text-primary-foreground px-2.5 py-1 rounded-lg shadow-sm uppercase tracking-tighter">
          {jobs.length} Active
        </span>
      </div>
      
      <div className="divide-y divide-border/30 overflow-y-auto no-scrollbar max-h-[500px]">
        {jobs.map((job) => (
          <div key={job.id} className="p-5 hover:bg-muted/30 transition-colors group">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/10 text-primary border border-primary/20 rounded-xl flex items-center justify-center font-black text-xs group-hover:scale-105 transition-transform">
                  {job.technician?.name ? job.technician.name[0].toUpperCase() : "T"}
                </div>
                <div>
                  <p className="font-extrabold text-foreground text-sm tracking-tight">{job.technician?.name || "Unassigned Tech"}</p>
                  <p className="text-[11px] font-bold text-muted-foreground opacity-60 uppercase tracking-tighter">Client: {job.name}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-[11px] font-black tabular-nums text-primary bg-primary/10 px-2 py-1 rounded-lg border border-primary/20 shadow-sm">
                   <Clock className="w-3 h-3 inline-block mr-1 opacity-70 -mt-0.5" />
                   <JobTimer startTime={job.startedAt || new Date()} />
                </div>
              </div>
            </div>
            
            <p className="text-[13px] text-muted-foreground font-medium italic line-clamp-1 mb-4 opacity-80 pl-[52px]">
              &quot;{job.message}&quot;
            </p>

            <div className="flex justify-end border-t border-border/10 pt-3">
              <Link 
                href={job.detailLink || `/admin/inquiries/${job.id}`} 
                className="text-[10px] font-black text-primary uppercase tracking-widest hover:underline flex items-center gap-1.5 opacity-60 hover:opacity-100 transition-opacity"
              >
                Access Command Center <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
