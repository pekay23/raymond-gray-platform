"use client";

import { useState } from "react";
import { format } from "date-fns";
import { Clock, Play, AlertCircle, ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { JobTimer } from "@/components/client/JobTimer";

export function ActiveJobsCarousel({ jobs }: { jobs: { name?: string; message?: string; startedAt?: Date | null; endCode?: string | null; [key: string]: unknown }[] }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const nextJob = () => {
    setCurrentIndex((prev) => (prev + 1) % jobs.length);
  };

  const prevJob = () => {
    setCurrentIndex((prev) => (prev === 0 ? jobs.length - 1 : prev - 1));
  };

  const job = jobs[currentIndex];

  return (
    <div className="bg-foreground text-background rounded-3xl p-8 shadow-2xl relative overflow-hidden group border border-foreground animate-in zoom-in-95 duration-500">
      {/* Background Decor */}
      <div className="absolute -top-10 -right-10 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity duration-700">
        <Clock className="w-64 h-64 rotate-12" />
      </div>
      
      <div className="relative z-10">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-primary px-3 py-1.5 rounded-xl shadow-[0_0_15px_rgba(var(--primary),0.4)] animate-pulse">
              <Sparkles className="w-3.5 h-3.5 text-primary-foreground" />
              <span className="text-primary-foreground text-[10px] font-black uppercase tracking-widest">
                Mission Active {jobs.length > 1 ? `(${currentIndex + 1}/${jobs.length})` : ""}
              </span>
            </div>
            <h2 className="text-2xl font-black tracking-tighter truncate max-w-[200px] sm:max-w-md">
              {job.name || "Service Assignment"}
            </h2>
          </div>

          {/* Navigation Controls (Only if > 1 job) */}
          {jobs.length > 1 && (
            <div className="flex gap-2 self-end sm:self-auto">
              <button 
                onClick={prevJob} 
                className="p-3 bg-background/10 rounded-xl hover:bg-background/20 hover:scale-105 active:scale-95 transition-all border border-background/10" 
                aria-label="Previous job"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button 
                onClick={nextJob} 
                className="p-3 bg-background/10 rounded-xl hover:bg-background/20 hover:scale-105 active:scale-95 transition-all border border-background/10" 
                aria-label="Next job"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>

        <div className="grid lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3 space-y-6">
            <div>
              <p className="text-background/50 text-[10px] font-black uppercase tracking-widest mb-2 opacity-70">Operational Summary</p>
              <p className="text-background/90 font-medium leading-relaxed italic text-lg line-clamp-2">
                &quot;{job.message}&quot;
              </p>
            </div>
            
            <div className="flex flex-wrap gap-6 pt-4 border-t border-background/10">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 bg-primary/20 rounded-lg flex items-center justify-center border border-primary/20">
                  <Play className="w-4 h-4 text-primary fill-current" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-background/40 uppercase tracking-tighter">Engagement</p>
                  <p className="text-sm font-black">{job.startedAt ? format(new Date(job.startedAt), "h:mm a") : "TBD"}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 bg-background/10 rounded-lg flex items-center justify-center border border-background/10">
                  <Clock className="w-4 h-4 text-background/60" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-background/40 uppercase tracking-tighter">Time Elapsed</p>
                  <p className="text-sm font-black tabular-nums">
                    {job.startedAt ? <JobTimer startTime={job.startedAt} /> : "00:00:00"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="bg-background/10 p-6 rounded-2xl border border-background/10 relative overflow-hidden group/box">
              <div className="absolute -right-4 -bottom-4 opacity-5 group-hover/box:opacity-10 transition-opacity">
                <AlertCircle className="w-20 h-20" />
              </div>
              
              <div className="flex items-start gap-4 relative z-10">
                <div className="bg-amber-500/20 p-2 rounded-lg">
                  <AlertCircle className="w-5 h-5 text-amber-500" />
                </div>
                <div>
                  <h3 className="font-black text-amber-500 text-[10px] uppercase tracking-widest mb-1.5">Verification Key</h3>
                  <p className="text-[11px] text-background/60 mb-4 font-medium leading-tight">
                    Deliver this secure code to the field technician only after successful service verification.
                  </p>
                  <div className="bg-background text-foreground font-mono text-3xl font-black tracking-[0.25em] text-center py-4 rounded-xl shadow-2xl border border-foreground/5 transition-transform group-hover/box:scale-[1.02]">
                    {job.endCode}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
