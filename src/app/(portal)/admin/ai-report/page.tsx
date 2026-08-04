"use client";

import { useEffect, useState } from "react";
import { Loader2, Cpu, Sparkles, ShieldCheck, RefreshCcw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/portal/PageHeader";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from "recharts";

const COLORS = ['#0f172a', '#22c55e', '#3b82f6', '#f59e0b', '#ef4444'];

const DOT: Record<string, string> = {
  critical: "bg-red-500 ring-red-500/20",
  warning: "bg-amber-500 ring-amber-500/20",
  info: "bg-blue-500 ring-blue-500/20",
  positive: "bg-green-500 ring-green-500/20",
};

interface Recommendation {
  severity: "critical" | "warning" | "info" | "positive";
  title: string;
  detail: string;
}

interface AiReportData {
  overview: {
    totalComplaints: number;
    aiClassified: number;
    avgConfidence: number;
    lastMonthCount: number;
    resolutionRate: number;
    pmCompliance: number;
    pmOverdue: number;
  };
  byType: Array<{ name: string; value: number }>;
  byPriority: Array<{ name: string; value: number }>;
  topDepartments: Array<{ name: string; value: number }>;
  recommendations: Recommendation[];
  aiSource: "ai" | "rules";
  generatedAt: string;
}

export default function AiReportPage() {
  const [data, setData] = useState<AiReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchReport = () => {
    return fetch("/api/admin/ai/report")
      .then((r) => {
        if (!r.ok) throw new Error("Failed");
        return r.json();
      })
      .then((d: AiReportData) => {
        setData(d);
        setError(false);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  };

  const load = () => {
    setLoading(true);
    fetchReport();
  };

  useEffect(() => {
    // loading state starts true; all setState here happens in async callbacks
    fetchReport();
  }, []);

  if (loading) {
    return (
      <div className="h-[70vh] w-full flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary opacity-50" />
        <p className="text-[11px] font-black text-muted-foreground uppercase tracking-widest animate-pulse">Analyzing estate data...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="h-[70vh] w-full flex flex-col items-center justify-center gap-4 text-center">
        <p className="text-sm font-bold text-muted-foreground">Could not load the AI report.</p>
        <Button onClick={load} variant="outline" className="rounded-xl">
          <RefreshCcw className="w-4 h-4 mr-2" /> Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <PageHeader
          title="AI Estate Report"
          subtitle="Real-time analytics and AI-generated recommendations from your complaint and maintenance data."
        />
        <Button onClick={load} variant="outline" className="rounded-xl shadow-sm" disabled={loading}>
          <RefreshCcw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="rounded-2xl shadow-sm border-border/60">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-1">Total Complaints</p>
                <p className="text-3xl font-black">{data.overview.totalComplaints}</p>
                <p className="text-[11px] font-medium text-muted-foreground mt-1">{data.overview.lastMonthCount} in last 30 days</p>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                <Cpu className="w-6 h-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-sm border-border/60">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-1">AI Classified</p>
                <p className="text-3xl font-black">{data.overview.aiClassified}</p>
                <p className="text-[11px] font-medium text-muted-foreground mt-1">Avg confidence {data.overview.avgConfidence}%</p>
              </div>
              <div className="w-12 h-12 bg-blue-500/10 rounded-full flex items-center justify-center">
                <ShieldCheck className="w-6 h-6 text-blue-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-sm border-border/60">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-1">PM Compliance</p>
                <p className="text-3xl font-black">{data.overview.pmCompliance}%</p>
                <p className="text-[11px] font-medium text-muted-foreground mt-1">{data.overview.pmOverdue} overdue</p>
              </div>
              <div className="w-12 h-12 bg-purple-500/10 rounded-full flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-purple-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="rounded-2xl shadow-sm border-border/60">
          <CardHeader>
            <CardTitle className="text-lg">Complaints by Category</CardTitle>
            <CardDescription>Distribution of issue types across the estate</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              {data.byType.length === 0 ? (
                <div className="h-full flex items-center justify-center text-sm text-muted-foreground">No complaint data yet</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
                  <BarChart data={data.byType} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} allowDecimals={false} />
                    <Tooltip cursor={{ fill: 'rgba(0,0,0,0.05)' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    <Bar dataKey="value" fill="#0f172a" radius={[4, 4, 0, 0]} barSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl shadow-sm border-border/60">
          <CardHeader>
            <CardTitle className="text-lg">Priority Distribution</CardTitle>
            <CardDescription>Severity levels across all complaints</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              {data.byPriority.length === 0 ? (
                <div className="h-full flex items-center justify-center text-sm text-muted-foreground">No complaint data yet</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
                  <PieChart>
                    <Pie
                      data={data.byPriority}
                      cx="50%"
                      cy="50%"
                      innerRadius={80}
                      outerRadius={110}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {data.byPriority.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-2xl shadow-sm border-border/60">
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <div>
              <CardTitle className="text-lg flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-500" />
                AI Recommendations
              </CardTitle>
              <CardDescription>Actionable insights generated from your real estate data</CardDescription>
            </div>
            <span className={`shrink-0 inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
              data.aiSource === "ai" ? "bg-purple-500/10 text-purple-500" : "bg-muted text-muted-foreground"
            }`}>
              {data.aiSource === "ai" ? "AI Generated" : "Rule-based"}
            </span>
          </div>
        </CardHeader>
        <CardContent>
          {data.recommendations.length === 0 ? (
            <p className="text-sm text-muted-foreground">Not enough data to generate recommendations yet.</p>
          ) : (
            <div className="space-y-6">
              {data.recommendations.map((rec, i) => (
                <div key={i} className="flex gap-4">
                  <div className="mt-0.5">
                    <div className={`w-2.5 h-2.5 rounded-full ring-4 ${DOT[rec.severity] || DOT.info}`}></div>
                  </div>
                  <div>
                    <h4 className="text-sm font-bold">{rec.title}</h4>
                    <p className="text-sm text-muted-foreground mt-1">{rec.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
