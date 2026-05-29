"use client";

import { useEffect, useState } from "react";
import { Sparkles, Loader2 } from "lucide-react";
import { SectionCard } from "@/components/portal/SectionCard";

interface Recommendation { severity: "info" | "positive" | "warning"; title: string; detail: string }
interface Report {
  scope: "company" | "individual";
  companyName?: string | null;
  summary: string | null;
  recommendations: Recommendation[];
  aiSource: "ai" | "rules";
  overview?: { openComplaints: number; pmCompliance: number; pmOverdue: number; equipmentAttention: number } | null;
}

const DOT: Record<string, string> = {
  warning: "bg-amber-500 ring-amber-500/20",
  info: "bg-blue-500 ring-blue-500/20",
  positive: "bg-green-500 ring-green-500/20",
};

/** Client-scoped AI estate insights (shown on the reports page for corporate clients). */
export function ClientAiInsights() {
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/client/report")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: Report | null) => setReport(d))
      .catch(() => setReport(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <SectionCard title="Estate Insights" icon={Sparkles}>
        <div className="flex items-center gap-2 py-6 text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Generating insights…</div>
      </SectionCard>
    );
  }

  // Individual clients have no estate-level data to summarise.
  if (!report || report.scope !== "company") return null;

  return (
    <SectionCard title="Estate Insights" icon={Sparkles}>
      <div className="space-y-5">
        <div className="flex items-start justify-between gap-3">
          {report.summary && <p className="text-sm text-foreground/90 leading-relaxed max-w-3xl">{report.summary}</p>}
          <span className={`shrink-0 inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${report.aiSource === "ai" ? "bg-purple-500/10 text-purple-500" : "bg-muted text-muted-foreground"}`}>
            {report.aiSource === "ai" ? "AI" : "Summary"}
          </span>
        </div>
        {report.recommendations.length > 0 && (
          <div className="space-y-4">
            {report.recommendations.map((rec, i) => (
              <div key={i} className="flex gap-3">
                <div className="mt-1"><div className={`w-2.5 h-2.5 rounded-full ring-4 ${DOT[rec.severity] || DOT.info}`} /></div>
                <div><h4 className="text-sm font-bold">{rec.title}</h4><p className="text-sm text-muted-foreground mt-0.5">{rec.detail}</p></div>
              </div>
            ))}
          </div>
        )}
      </div>
    </SectionCard>
  );
}
