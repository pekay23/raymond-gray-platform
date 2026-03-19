import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { MapPin, Phone, Play, CheckCircle, ArrowLeft, Navigation, ShieldCheck } from "lucide-react";
import { StartJobForm } from "@/components/technician/StartJobForm";
import { CompleteJobForm } from "@/components/technician/CompleteJobForm";
import Link from "next/link";

export default async function JobPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  
  const jobId = parseInt(id);
  const job = await prisma.inquiry.findUnique({ where: { id: jobId } });
  
  if (!job) return <div className="p-8 text-center font-bold text-destructive">Job Not Found</div>;

  if (job.technicianId !== session?.user.id) {
      return (
        <div className="p-8 text-center min-h-screen flex flex-col items-center justify-center animate-in fade-in duration-500">
            <div className="w-16 h-16 bg-destructive/10 rounded-2xl flex items-center justify-center mb-6 border border-destructive/20">
              <ShieldCheck className="w-8 h-8 text-destructive" />
            </div>
            <h1 className="text-2xl font-black text-foreground tracking-tight">Security Restriction</h1>
            <p className="text-muted-foreground font-medium mt-2">This assignment is locked to another technician profile.</p>
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-6 opacity-30">Operation Ref: {job.id}</p>
            <Link href="/technician/dashboard" className="mt-8 px-6 py-2.5 bg-primary text-primary-foreground rounded-xl font-bold text-sm shadow-lg shadow-primary/20 hover:opacity-90 transition-all">
              Return to Dashboard
            </Link>
        </div>
      );
  }

  // Generate Smart Map Link
  const mapQuery = job.address 
    ? encodeURIComponent(job.address)
    : `${job.latitude || 5.6037},${job.longitude || -0.1870}`;
    
  const mapLink = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <Link href="/technician/dashboard" className="inline-flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest hover:text-foreground transition-colors group">
        <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" /> Back to Assignments
      </Link>

      <div className="bg-card rounded-3xl shadow-2xl border border-border/50 overflow-hidden">
        
        {/* Banner Section */}
        <div className="bg-foreground text-background p-8 md:p-10 relative overflow-hidden">
           <div className="absolute -right-8 -top-8 opacity-5">
             <ShieldCheck className="w-48 h-48 rotate-12" />
           </div>
           
           <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <span className="bg-primary text-primary-foreground text-[10px] font-black px-2.5 py-1 rounded-lg uppercase tracking-widest shadow-lg shadow-primary/20">
                Job #{job.id}
              </span>
              <span className="text-background/40 font-bold text-xs uppercase tracking-tighter">Verified Assignment</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tighter mb-2">{job.name}</h1>
            <p className="text-background/60 font-medium text-sm flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_8px_rgba(var(--primary),0.8)]"></span>
              Identity Confirmed • Contact: {job.phone}
            </p>
           </div>
        </div>
        
        <div className="p-8 md:p-10 space-y-10 bg-card">
          
          {/* Action Hub */}
          <div className="grid grid-cols-2 gap-6">
            <a href={`tel:${job.phone}`} className="flex flex-col items-center justify-center bg-muted/30 hover:bg-muted/50 p-6 rounded-2xl border border-border transition-all group scale-100 hover:scale-[1.02] active:scale-[0.98]">
              <div className="w-12 h-12 bg-foreground text-background rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:rotate-12">
                <Phone className="w-6 h-6 fill-current"/>
              </div>
              <span className="text-[11px] font-black text-foreground uppercase tracking-widest">Call Client</span>
            </a>
            <a href={mapLink} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center justify-center bg-primary/5 hover:bg-primary/10 p-6 rounded-2xl border border-primary/20 transition-all group scale-100 hover:scale-[1.02] active:scale-[0.98]">
              <div className="w-12 h-12 bg-primary text-primary-foreground rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:translate-y-[-2px]">
                <Navigation className="w-6 h-6 fill-current"/>
              </div>
              <span className="text-[11px] font-black text-primary uppercase tracking-widest">Navigation</span>
            </a>
          </div>

          {/* Intel Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] opacity-60">Field Intel & Briefing</h3>
              <div className="h-px bg-border flex-1 ml-4 opacity-50"></div>
            </div>
            <div className="bg-muted/20 p-6 rounded-2xl border border-border/50 relative group">
              <p className="text-foreground/90 font-medium leading-relaxed italic text-base">
                &quot;{job.message}&quot;
              </p>
              {job.address && (
                <div className="mt-6 pt-6 border-t border-border/30 flex items-start gap-3">
                  <div className="bg-primary/10 p-2 rounded-lg">
                    <MapPin className="w-4 h-4 text-primary" />
                  </div>
                  <span className="text-sm font-bold text-foreground/70 leading-tight">{job.address}</span>
                </div>
              )}
            </div>
          </div>

          {/* Operational Controls */}
          <div className="space-y-4 pt-4">
             <div className="flex items-center justify-between">
               <h3 className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">Operational Controls</h3>
               <div className="h-px bg-primary/20 flex-1 ml-4"></div>
             </div>
             
             <div className="bg-foreground text-background p-8 rounded-3xl shadow-2xl relative overflow-hidden">
                <div className="absolute -left-10 -bottom-10 opacity-5 pointer-events-none">
                  <ShieldCheck className="w-48 h-48" />
                </div>
                
                {job.status === "ASSIGNED" ? (
                  <div className="relative z-10 text-center">
                    <h3 className="font-black text-2xl mb-2 tracking-tighter flex items-center justify-center gap-3">
                      <Play className="w-6 h-6 text-primary fill-current"/> Initialize Mission
                    </h3>
                    <p className="text-background/50 text-xs font-bold uppercase tracking-widest mb-8">Secure Client Handshake Required</p>
                    <StartJobForm jobId={job.id} />
                  </div>
                ) : job.status === "IN_PROGRESS" ? (
                  <div className="relative z-10 space-y-8 text-center">
                    <div className="space-y-2">
                      <div className="inline-flex items-center gap-2.5 bg-primary/20 px-4 py-1.5 rounded-full border border-primary/30">
                        <span className="relative flex h-2.5 w-2.5">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary shadow-[0_0_8px_rgba(var(--primary),1)]"></span>
                        </span>
                        <p className="text-primary font-black text-xs uppercase tracking-widest">Session Active</p>
                      </div>
                      <p className="text-background/40 text-[10px] font-bold uppercase tracking-widest">
                        Deployment engaged: {job.startedAt ? new Date(job.startedAt).toLocaleTimeString() : 'Recent'}
                      </p>
                    </div>
                    
                    <div className="border-t border-background/10 pt-8">
                      <h3 className="font-black text-2xl mb-2 tracking-tighter text-background flex items-center justify-center gap-3">
                        <ShieldCheck className="w-6 h-6 text-primary"/> Finalize Assignment
                      </h3>
                      <p className="text-background/50 text-xs font-bold uppercase tracking-widest mb-8">Verify Completion Code with Client</p>
                      <CompleteJobForm jobId={job.id} />
                    </div>
                  </div>
                ) : (
                  <div className="relative z-10 text-center py-6">
                    <div className="w-20 h-20 bg-primary/20 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-primary/20 shadow-lg shadow-primary/10">
                      <CheckCircle className="w-10 h-10 text-primary"/>
                    </div>
                    <p className="font-black text-2xl text-background tracking-tighter">Assignment Successfully Closed</p>
                    <p className="text-background/40 text-[10px] font-bold uppercase tracking-widest mt-4">
                        {job.completedAt ? `Archived: ${new Date(job.completedAt).toLocaleDateString()} at ${new Date(job.completedAt).toLocaleTimeString()}` : "Operational Success"}
                    </p>
                  </div>
                )}
             </div>
          </div>
        </div>
      </div>
      
      <p className="text-center text-[10px] font-bold text-muted-foreground uppercase tracking-[0.3em] opacity-30 pb-10">
        Raymond Gray Operational Protocol v4.0.5
      </p>
    </div>
  );
}
