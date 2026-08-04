"use client";

import React, { useEffect, useState } from "react";
import { format } from "date-fns";
import { 
  ArrowRight, 
  Activity, 
  Zap, 
  Clock, 
  TrendingUp, 
  FileText, 
  CheckCircle,
  AlertCircle,
  Wrench,
  Snowflake,
  Flame,
  Briefcase,
  Coffee,
  Shield
} from "lucide-react";
import Link from "next/link";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { statusBadgeClasses, statusLabel } from "@/lib/status-colors";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from "recharts";

interface Job {
  id: number | string;
  createdAt: Date;
  name: string;
  message: string;
  status: string;
  detailLink: string;
  phone?: string | null;
}

interface ServiceDashboardProps {
  title: string;
  kicker: string;
  accent: "blue" | "amber" | "green" | "red" | "purple" | "violet" | "pink" | "emerald";
  iconName: "wrench" | "bms" | "zap" | "flame" | "briefcase" | "coffee" | "shield";
  jobs: Job[];
  stats: {
    total: number;
    active: number;
    resolved: number;
    pending: number;
    revenue?: number;
  };
  timelineData: { date: string; count: number }[];
}

const accentMap = {
  blue: { text: "text-blue-600 dark:text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/20", graph: "#3b82f6" },
  amber: { text: "text-amber-600 dark:text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/20", graph: "#f59e0b" },
  green: { text: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20", graph: "#10b981" },
  red: { text: "text-red-600 dark:text-red-400", bg: "bg-red-500/10", border: "border-red-500/20", graph: "#ef4444" },
  purple: { text: "text-purple-600 dark:text-purple-400", bg: "bg-purple-500/10", border: "border-purple-500/20", graph: "#8b5cf6" },
  violet: { text: "text-violet-600 dark:text-violet-400", bg: "bg-violet-500/10", border: "border-violet-500/20", graph: "#8b5cf6" },
  pink: { text: "text-pink-600 dark:text-pink-400", bg: "bg-pink-500/10", border: "border-pink-500/20", graph: "#ec4899" },
  emerald: { text: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20", graph: "#10b981" },
};

const iconMap = {
  wrench: Wrench,
  bms: Snowflake,
  zap: Zap,
  flame: Flame,
  briefcase: Briefcase,
  coffee: Coffee,
  shield: Shield,
};

export function ServiceDashboard({
  title,
  kicker,
  accent,
  iconName,
  jobs,
  stats,
  timelineData
}: ServiceDashboardProps) {
  const theme = accentMap[accent];
  const Icon = iconMap[iconName] || Zap;
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    const delay = setTimeout(() => setIsMounted(true), 100);
    return () => clearTimeout(delay);
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-16">
      {/* Page Identity */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-border/50 pb-6">
        <div className="flex items-start gap-5">
          <div className={`w-14 h-14 rounded-2xl ${theme.bg} flex items-center justify-center ${theme.text} border ${theme.border} shadow-sm shrink-0`}>
            <Icon className="w-7 h-7" />
          </div>
          <div>
            <span className={`text-[10px] font-black tracking-[0.2em] uppercase ${theme.text}`}>{kicker}</span>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight text-foreground mt-1">
              {title}
            </h1>
            <p className="text-sm text-muted-foreground font-medium mt-1.5">
              Requests and trends for this service area.
            </p>
          </div>
        </div>
      </div>

      {/* Contextual Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Requests", value: stats.total, icon: FileText, color: "text-foreground" },
          { label: "In Progress", value: stats.active, icon: Clock, color: theme.text },
          { label: "Revenue", value: stats.revenue ? `GHS ${stats.revenue.toLocaleString()}` : "—", icon: Zap, color: "text-success" },
          { label: "Completed", value: stats.resolved, icon: CheckCircle, color: "text-success" },
        ].map((item, i) => (
          <div key={i} className="bg-card border border-border/60 rounded-xl p-5 shadow-sm flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-muted/50 flex items-center justify-center">
              <item.icon className={`w-4 h-4 ${item.color}`} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{item.label}</p>
              <p className="text-xl font-black tracking-tight mt-0.5">{item.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Analytics Visualizer */}
        <div className="col-span-12 lg:col-span-5 bg-card border border-border/50 rounded-2xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-sm tracking-tight flex items-center gap-2">
              <Activity className="w-4 h-4 text-muted-foreground" />
              Daily Requests
            </h3>
          </div>
          <div className="h-[280px] w-full min-w-0">
            {isMounted ? (
              <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
                <BarChart data={timelineData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" opacity={0.3} />
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip 
                    cursor={{fill: 'var(--muted)', opacity: 0.4}}
                    contentStyle={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '12px' }} 
                  />
                  <Bar dataKey="count" fill={theme.graph} radius={[4, 4, 0, 0]} barSize={32} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full rounded-lg bg-muted/20" aria-hidden="true" />
            )}
          </div>
        </div>

        {/* Domain Incident Log */}
        <div className="col-span-12 lg:col-span-7 bg-card border border-border/50 rounded-2xl shadow-sm overflow-hidden flex flex-col">
          <div className="px-6 py-5 border-b border-border/40 flex items-center justify-between">
            <h3 className="font-bold text-sm tracking-tight flex items-center gap-2">
              <FileText className="w-4 h-4 text-muted-foreground" />
              Recent Requests
            </h3>
          </div>
          
          {jobs.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-12">
              <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-4">
                <AlertCircle className="w-5 h-5 text-muted-foreground opacity-50" />
              </div>
              <p className="text-sm font-bold">No records found.</p>
              <p className="text-xs text-muted-foreground mt-1">Requests related to this service will appear here.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent border-b border-border/30">
                    <TableHead className="text-[10px] font-bold uppercase px-6">Date</TableHead>
                    <TableHead className="text-[10px] font-bold uppercase">Service Request</TableHead>
                    <TableHead className="text-[10px] font-bold uppercase">Details</TableHead>
                    <TableHead className="text-[10px] font-bold uppercase text-right px-6">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {jobs.slice(0, 10).map((job) => (
                    <TableRow key={job.id} className="hover:bg-muted/20 transition-colors border-b border-border/20 last:border-0">
                      <TableCell className="px-6 text-[11px] font-mono text-muted-foreground whitespace-nowrap">
                        {format(new Date(job.createdAt), "MMM dd")}
                      </TableCell>
                      <TableCell>
                        <p className="font-bold text-xs tracking-tight text-foreground">{job.name}</p>
                        <p className="text-[10px] text-muted-foreground">{job.phone || "N/A"}</p>
                      </TableCell>
                      <TableCell className="max-w-[240px]">
                        <p className="truncate text-[11px] text-muted-foreground italic font-medium" title={job.message}>
                          &quot;{job.message}&quot;
                        </p>
                      </TableCell>
                      <TableCell className="text-right px-6">
                        <div className="flex items-center justify-end gap-3">
                          <span className={`text-[9px] font-black px-2 py-0.5 rounded-md border ${statusBadgeClasses(job.status)}`}>
                            {statusLabel(job.status)}
                          </span>
                          <Link href={job.detailLink} className="w-7 h-7 rounded-md bg-muted flex items-center justify-center text-muted-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all border border-transparent">
                            <TrendingUp className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
          {jobs.length > 0 && (
             <div className="mt-auto border-t border-border/30 p-3 text-center bg-muted/5">
                <Link href="/admin/inquiries" className="text-[10px] font-bold text-muted-foreground hover:text-primary inline-flex items-center gap-1">
                  View Full List <ArrowRight className="w-3 h-3" />
                </Link>
             </div>
          )}
        </div>
      </div>
    </div>
  );
}
