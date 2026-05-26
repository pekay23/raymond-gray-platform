"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader2, TrendingUp, Briefcase, Car, DollarSign, Activity, PieChart, CalendarRange } from "lucide-react";
import { toast } from "sonner";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  AreaChart, Area, PieChart as RePie, Pie, Cell, Legend
} from "recharts";

interface AnalyticsPayload {
  overview: {
    totalRevenue: number;
    totalOrders: number;
    facilitiesCount: number;
    vehiclesCount: number;
  };
  timeline: Array<{ month: string; facility: number; vehicle: number; total: number }>;
  breakdowns: {
    facilities: Array<{ name: string; value: number }>;
    vehicles: Array<{ name: string; value: number }>;
  };
}

const COLORS = ['#0f172a', '#22c55e', '#3b82f6', '#f59e0b', '#ef4444'];

export default function ReportsPage() {
  const [data, setData] = useState<AnalyticsPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/reports-analytics")
      .then(res => res.json())
      .then(val => {
        setData(val);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="h-[70vh] w-full flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary opacity-50" />
        <p className="text-[11px] font-black text-muted-foreground uppercase tracking-widest animate-pulse">Loading reports...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-12 text-center bg-destructive/5 rounded-3xl border border-destructive/10">
        <p className="text-destructive font-black tracking-widest uppercase text-xs">Could not load report data</p>
      </div>
    );
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const _exportCSV = () => {
    try {
      const rows: string[] = [];

      // Summary section
      rows.push("Section,Metric,Value");
      rows.push(`Summary,Gross Settled Revenue (GHS),${data.overview.totalRevenue}`);
      rows.push(`Summary,Total Requests,${data.overview.totalOrders}`);
      rows.push(`Summary,Facility Requests,${data.overview.facilitiesCount}`);
      rows.push(`Summary,Vehicle Bookings,${data.overview.vehiclesCount}`);
      rows.push("");

      // Timeline section
      rows.push("Month,Facility (GHS),Vehicle (GHS),Total (GHS)");
      data.timeline.forEach((row) => {
        rows.push(`${row.month},${row.facility},${row.vehicle},${row.total}`);
      });
      rows.push("");

      // Breakdowns
      rows.push("Facilities Breakdown,Name,Count");
      data.breakdowns.facilities.forEach((item) => {
        rows.push(`Facilities,${item.name},${item.value}`);
      });
      rows.push("");

      rows.push("Vehicle Breakdown,Name,Count");
      data.breakdowns.vehicles.forEach((item) => {
        rows.push(`Vehicles,${item.name},${item.value}`);
      });

      const csv = rows.join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `raymond-gray-report-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast.success("CSV report exported successfully");
    } catch {
      toast.error("Failed to export CSV");
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border/40 pb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
             <span className="bg-primary/10 text-primary text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest">
               Reports
             </span>
          </div>
          <h1 className="text-3xl font-black text-foreground tracking-tight">Reports</h1>
          <p className="text-muted-foreground font-medium mt-1">A simple overview of requests, revenue, and service activity.</p>
        </div>

        <div className="flex items-center gap-2 bg-card p-2 px-4 rounded-xl border border-border/60 shadow-sm">
           <CalendarRange className="w-4 h-4 text-muted-foreground" />
           <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Last 6 Months Overview</span>
        </div>
      </div>

      {/* Highlight Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <SummaryCard 
          title="Gross Settled Revenue" 
          value={`GHS ${data.overview.totalRevenue.toLocaleString()}`} 
          icon={<DollarSign />} 
          color="emerald" 
        />
        <SummaryCard 
          title="Total Requests" 
          value={data.overview.totalOrders.toString()} 
          icon={<TrendingUp />} 
          color="blue" 
        />
        <SummaryCard 
          title="Facility Requests" 
          value={data.overview.facilitiesCount.toString()} 
          icon={<Briefcase />} 
          color="slate" 
        />
        <SummaryCard 
          title="Fleet Operations" 
          value={data.overview.vehiclesCount.toString()} 
          icon={<Car />} 
          color="slate" 
        />
      </div>

      {/* Main Timeline Area Chart */}
      <Card className="border-border/50 shadow-2xl overflow-hidden">
        <CardHeader className="border-b border-border/40 bg-muted/10 p-4 sm:p-5">
          <div className="flex items-center justify-between">
             <div>
               <CardTitle className="text-base font-black tracking-tight flex items-center gap-2">
                 <Activity className="w-4 h-4 text-primary" />
                 Monthly Revenue
               </CardTitle>
               <CardDescription className="text-xs font-medium mt-0.5">Revenue from facility and vehicle work over time.</CardDescription>
             </div>
          </div>
        </CardHeader>
        <CardContent className="p-4 sm:p-6">
          <div className="h-[250px] sm:h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
              <AreaChart data={data.timeline} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorFac" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0f172a" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#0f172a" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorVeh" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.5}/>
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fontSize: 11, fontWeight: 900, fill: '#64748b'}} dy={10}/>
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 11, fontWeight: 900, fill: '#64748b'}} />
                <Tooltip 
                   contentStyle={{ borderRadius: '16px', border: '1px solid #e2e8f0', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', padding: '16px'}}
                   labelStyle={{ fontWeight: 900, textTransform: 'uppercase', fontSize: '12px', marginBottom: '8px' }}
                />
                <Legend wrapperStyle={{ paddingTop: '20px', fontSize: '12px', fontWeight: 'bold' }} />
                <Area type="monotone" dataKey="facility" name="Facilities GHS" stroke="#0f172a" fillOpacity={1} fill="url(#colorFac)" strokeWidth={3} />
                <Area type="monotone" dataKey="vehicle" name="Vehicle GHS" stroke="#22c55e" strokeDasharray="5 5" fillOpacity={1} fill="url(#colorVeh)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Side by Side Distribution Charts */}
      <div className="grid lg:grid-cols-2 gap-8">
        
        <Card className="border-border/50 shadow-xl">
          <CardHeader className="border-b border-border/40 p-4 sm:p-5 flex flex-row items-center gap-3">
             <div className="w-10 h-10 rounded-xl bg-slate-900 text-slate-50 flex items-center justify-center shrink-0">
                <Briefcase className="w-5 h-5" />
             </div>
             <div>
               <CardTitle className="text-sm font-black uppercase tracking-widest">Facility Request Status</CardTitle>
               <CardDescription className="text-xs">Facility requests grouped by status</CardDescription>
             </div>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 h-[220px] sm:h-[260px]">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
              <BarChart data={data.breakdowns.facilities} layout="vertical" margin={{ left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} opacity={0.3} />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 'bold', fill: '#64748b'}} width={80} />
                <Tooltip cursor={{fill: 'rgba(0,0,0,0.05)'}} contentStyle={{borderRadius: '10px'}} />
                <Bar dataKey="value" name="Count" radius={[0, 6, 6, 0]} fill="#0f172a" barSize={32}>
                   {data.breakdowns.facilities.map((_, idx) => <Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-border/50 shadow-xl">
          <CardHeader className="border-b border-border/40 p-4 sm:p-5 flex flex-row items-center gap-3">
             <div className="w-10 h-10 rounded-xl bg-emerald-500 text-emerald-50 flex items-center justify-center shrink-0">
                <PieChart className="w-5 h-5" />
             </div>
             <div>
               <CardTitle className="text-sm font-black uppercase tracking-widest">Vehicle Booking Status</CardTitle>
               <CardDescription className="text-xs">Vehicle bookings grouped by status</CardDescription>
             </div>
          </CardHeader>
          <CardContent className="p-4 h-[220px] sm:h-[260px] flex items-center justify-center">
            {data.breakdowns.vehicles.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                <RePie>
                  <Pie
                    data={data.breakdowns.vehicles}
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {data.breakdowns.vehicles.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{borderRadius: '10px'}} />
                  <Legend verticalAlign="middle" align="right" layout="vertical" wrapperStyle={{fontSize: '11px', fontWeight: 'bold'}} />
                </RePie>
              </ResponsiveContainer>
            ) : (
               <p className="text-xs text-muted-foreground italic">Not enough data yet</p>
            )}
          </CardContent>
        </Card>

      </div>
      
    </div>
  );
}

function SummaryCard({ title, value, icon, color }: { title: string; value: string; icon: React.ReactNode; color: string }) {
  const colorMap: Record<string, string> = {
    emerald: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
    blue: "bg-blue-500/10 text-blue-600 border-blue-500/20",
    slate: "bg-slate-900/5 text-slate-800 border-slate-900/10"
  };
  
  return (
    <Card className="border-border/60 bg-card shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow duration-500">
      <div className="absolute top-1/2 -translate-y-1/2 right-2 opacity-5 group-hover:scale-110 group-hover:opacity-10 transition-transform pointer-events-none">
         <div className="w-16 h-16">{icon}</div>
      </div>
      <CardContent className="p-4 sm:p-5 flex items-center gap-4 relative z-10">
        <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center shrink-0 border ${colorMap[color]}`}>
          {icon}
        </div>
        <div className="flex flex-col justify-center">
           <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1 opacity-70 line-clamp-1">{title}</p>
           <h3 className="text-lg sm:text-xl font-black text-foreground tracking-tight leading-none">{value}</h3>
        </div>
      </CardContent>
    </Card>
  );
}
