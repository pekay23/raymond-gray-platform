"use client";

import { useEffect, useState } from "react";
import { 
  Users, 
  Search, 
  Loader2, 
  RefreshCcw, 
  ChevronDown, 
  ChevronUp, 
  Activity, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  Calendar,
  Car,
  Eye
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { statusBadgeClasses, statusLabel } from "@/lib/status-colors";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import dynamic from "next/dynamic";
import { LiveTechnicians } from "@/components/admin/LiveTechnicians";

// SSR disable required due to window dependency inside leaflet
const LiveMap = dynamic(() => import("@/components/admin/LiveMap"), {
  ssr: false,
  loading: () => (
    <Card className="w-full h-[450px] flex items-center justify-center bg-muted/10 rounded-3xl animate-pulse border-border/50">
       <Loader2 className="w-6 h-6 animate-spin text-muted-foreground opacity-30" />
    </Card>
  )
});

interface TechJob {
  id: string;
  jobId: string;
  status: string;
  vehicleMake: string;
  vehicleModel: string;
  updatedAt: string;
  createdAt: string;
}

interface TechStats {
  id: string;
  name: string | null;
  email: string | null;
  image: string | null;
  activeCount: number;
  pendingConfirmationCount: number;
  completedCount: number;
  lastActivity: string | null;
  vehicleJobs: TechJob[];
}

export default function TechnicianMonitorPage() {
  const [techs, setTechs] = useState<TechStats[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const fetchStats = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/technician-stats");
      if (res.ok) {
        const data = await res.json();
        setTechs(data);
      }
    } catch (error) {
      console.error("Failed to fetch tech stats", error);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchStats();
  }, []);

  const filteredTechs = techs.filter(t => 
    t.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-20">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-3xl font-black text-foreground tracking-tight">Technician Monitor</h1>
          <p className="text-muted-foreground font-medium mt-1">Real-time team workload and assignment tracking.</p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/60" />
            <Input
              placeholder="Search technicians..."
              className="pl-10 h-11 rounded-xl bg-card border-border/50"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={fetchStats}
            disabled={isLoading}
            aria-label="Refresh"
            className="h-11 w-11 rounded-xl border-border/50"
          >
            <RefreshCcw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      {/* Live technicians and map */}
      <LiveTechnicians />
      <LiveMap />

      {isLoading ? (
        <div className="py-32 text-center">
          <Loader2 className="w-10 h-10 animate-spin mx-auto text-primary opacity-20 mb-4" />
          <p className="text-xs font-black uppercase tracking-widest text-muted-foreground opacity-40">Loading technicians...</p>
        </div>
      ) : filteredTechs.length === 0 ? (
        <Card className="border-dashed bg-transparent py-20 text-center">
          <p className="text-muted-foreground italic">No technicians found matching your search.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredTechs.map((tech) => (
            <TechCard 
              key={tech.id} 
              tech={tech} 
              isExpanded={expandedId === tech.id}
              onToggle={() => setExpandedId(expandedId === tech.id ? null : tech.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function TechCard({ tech, isExpanded, onToggle }: { tech: TechStats, isExpanded: boolean, onToggle: () => void }) {
  return (
    <Card className={`overflow-hidden transition-all duration-300 border-border/50 ${isExpanded ? 'ring-2 ring-primary/20 shadow-2xl scale-[1.01]' : 'hover:border-primary/30 shadow-sm'}`}>
      <div 
        className="p-5 cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-6"
        onClick={onToggle}
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-black border border-primary/20 group-hover:scale-105 transition-transform">
            {tech.name ? tech.name[0].toUpperCase() : <Users className="w-5 h-5" />}
          </div>
          <div>
            <h3 className="text-lg font-black text-foreground tracking-tight">{tech.name || "Unknown Tech"}</h3>
            <p className="text-xs font-medium text-muted-foreground opacity-60">{tech.email}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <div className="flex flex-col items-center">
            <span className="text-lg font-black text-foreground tracking-tighter">{tech.activeCount}</span>
            <span className="text-[10px] font-black text-muted-foreground/50 uppercase leading-none">Active</span>
          </div>

          <div className="h-8 w-px bg-border/50 hidden md:block" />

          <div>
            {tech.activeCount > 0 ? (
              <Badge className="bg-amber-500/10 text-amber-500 border-amber-500/20 hover:bg-amber-500/10 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">
                Occupied
              </Badge>
            ) : (
              <Badge className="bg-green-500/10 text-green-500 border-green-500/20 hover:bg-green-500/10 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">
                Available
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-2">
             {isExpanded ? <ChevronUp className="w-5 h-5 text-muted-foreground" /> : <ChevronDown className="w-5 h-5 text-muted-foreground" />}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <CardContent className="pt-0 pb-6 border-t border-border/50 bg-muted/20 px-0">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-0 border-b border-border/50">
                <div className="p-6 flex items-center gap-4 border-r border-border/50">
                   <div className="w-10 h-10 rounded-xl bg-foreground/5 flex items-center justify-center border border-border/50">
                      <Clock className="w-5 h-5 text-muted-foreground" />
                   </div>
                   <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">Pending</p>
                      <p className="text-lg font-black text-foreground">{tech.pendingConfirmationCount}</p>
                   </div>
                </div>
                <div className="p-6 flex items-center gap-4 border-r border-border/50">
                   <div className="w-10 h-10 rounded-xl bg-emerald-500/5 flex items-center justify-center border border-emerald-500/10">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                   </div>
                   <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">Completed</p>
                      <p className="text-lg font-black text-foreground">{tech.completedCount}</p>
                   </div>
                </div>
                <div className="p-6 flex items-center gap-4">
                   <div className="w-10 h-10 rounded-xl bg-indigo-500/5 flex items-center justify-center border border-indigo-500/10">
                      <Activity className="w-5 h-5 text-indigo-500" />
                   </div>
                   <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">Last Activity</p>
                      <p className="text-sm font-black text-foreground">{tech.lastActivity ? format(new Date(tech.lastActivity), "MMM d, h:mm a") : "No recent activity"}</p>
                   </div>
                </div>
              </div>

              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                   <h4 className="text-[11px] font-black uppercase tracking-widest text-muted-foreground">Current Assignments</h4>
                </div>

                <div className="space-y-3">
                  {tech.vehicleJobs.filter(j => ["NEW", "BOOKED", "QUOTED", "APPROVED", "IN_PROGRESS"].includes(j.status)).map((job) => {
                    const isPending = ["NEW", "BOOKED", "QUOTED", "APPROVED"].includes(job.status);
                    return (
                      <div key={job.id} className="group relative flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-xl bg-background border border-border/50 hover:border-primary/30 transition-all shadow-sm">
                        <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center border shrink-0 ${isPending ? 'bg-amber-500/5 border-amber-500/20' : 'bg-primary/5 border-primary/20'}`}>
                             <Car className={`w-5 h-5 ${isPending ? 'text-amber-500' : 'text-primary'}`} />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                               <span className="font-mono text-[10px] font-black tracking-tighter text-foreground bg-muted px-1.5 py-0.5 rounded">{job.jobId}</span>
                               <span className="text-sm font-black text-foreground tracking-tight">{job.vehicleMake} {job.vehicleModel}</span>
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                               <Calendar className="w-3 h-3 text-muted-foreground opacity-50" />
                               <span className="text-[10px] font-bold text-muted-foreground uppercase opacity-60">{format(new Date(job.createdAt), "MMM d, yyyy")}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 justify-between md:justify-end">
                           {isPending && (
                             <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-amber-500/10 border border-amber-500/20 animate-pulse">
                               <AlertCircle className="w-3 h-3 text-amber-500" />
                               <span className="text-[9px] font-black uppercase tracking-widest text-amber-500">Waiting</span>
                             </div>
                           )}
                           
                           <span className={`px-2 py-1 text-[9px] font-black uppercase tracking-widest rounded border ${statusBadgeClasses(job.status)}`}>
                             {statusLabel(job.status)}
                           </span>

                           <Button variant="ghost" size="icon" asChild className="h-8 w-8 rounded-lg hover:bg-primary/10 hover:text-primary" aria-label="View booking">
                             <Link href={`/admin/vehicle-bookings/${job.id}`}>
                               <Eye className="w-4 h-4" />
                             </Link>
                           </Button>
                        </div>
                      </div>
                    );
                  })}

                  {tech.vehicleJobs.filter(j => ["NEW", "BOOKED", "QUOTED", "APPROVED", "IN_PROGRESS"].includes(j.status)).length === 0 && (
                    <div className="p-8 text-center border-2 border-dashed border-border/50 rounded-2xl">
                      <p className="text-xs font-bold text-muted-foreground opacity-40 uppercase tracking-widest">No Active Assignments</p>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}
