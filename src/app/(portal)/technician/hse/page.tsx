"use client";

import { useState } from "react";
import { HardHat, CheckCircle, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";

interface CheckItem {
  id: string;
  label: string;
  category: string;
}

const HSE_CHECKLIST: CheckItem[] = [
  // PPE
  { id: "ppe_helmet", label: "Safety helmet worn", category: "Personal Protective Equipment" },
  { id: "ppe_gloves", label: "Safety gloves available", category: "Personal Protective Equipment" },
  { id: "ppe_boots", label: "Safety boots worn", category: "Personal Protective Equipment" },
  { id: "ppe_vest", label: "High-visibility vest worn", category: "Personal Protective Equipment" },
  { id: "ppe_goggles", label: "Eye protection available (if required)", category: "Personal Protective Equipment" },
  // Site Conditions
  { id: "site_access", label: "Safe access and egress routes identified", category: "Site Conditions" },
  { id: "site_hazards", label: "Slip, trip, and fall hazards checked", category: "Site Conditions" },
  { id: "site_signage", label: "Warning signs and barriers in place", category: "Site Conditions" },
  { id: "site_ventilation", label: "Adequate ventilation confirmed", category: "Site Conditions" },
  { id: "site_lighting", label: "Sufficient lighting at work area", category: "Site Conditions" },
  // Tools & Equipment
  { id: "tools_condition", label: "Tools inspected and in good condition", category: "Tools & Equipment" },
  { id: "tools_electrical", label: "Electrical tools PAT tested / safe", category: "Tools & Equipment" },
  { id: "tools_ladder", label: "Ladders / scaffolding inspected (if used)", category: "Tools & Equipment" },
  // Emergency Preparedness
  { id: "emerg_exits", label: "Emergency exits and routes known", category: "Emergency Preparedness" },
  { id: "emerg_assembly", label: "Assembly point identified", category: "Emergency Preparedness" },
  { id: "emerg_firstaid", label: "First aid kit location known", category: "Emergency Preparedness" },
  { id: "emerg_extinguisher", label: "Fire extinguisher accessible", category: "Emergency Preparedness" },
];

export default function TechnicianHSEPage() {
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const categories = [...new Set(HSE_CHECKLIST.map((c) => c.category))];
  const totalChecked = Object.values(checked).filter(Boolean).length;
  const totalItems = HSE_CHECKLIST.length;
  const allChecked = totalChecked === totalItems;

  function toggle(id: string) {
    setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  async function handleSubmit() {
    if (!allChecked) {
      toast.error("Please complete all checklist items before submitting.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/technician/hse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          checklist: checked,
          notes,
          completedAt: new Date().toISOString(),
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Submission failed");
      }

      setSubmitted(true);
      toast.success("HSE checklist submitted successfully");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to submit checklist";
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] animate-in fade-in duration-500">
        <div className="w-16 h-16 bg-emerald-500/10 rounded-2xl flex items-center justify-center mb-6 border border-emerald-500/20">
          <CheckCircle className="w-8 h-8 text-emerald-500" />
        </div>
        <h1 className="text-2xl font-extrabold text-foreground tracking-tight">Checklist Submitted</h1>
        <p className="text-muted-foreground text-sm mt-2 text-center max-w-sm">
          Your HSE safety checklist has been recorded. You may now proceed to your assigned jobs.
        </p>
        <button
          onClick={() => {
            setChecked({});
            setNotes("");
            setSubmitted(false);
          }}
          className="mt-8 px-6 py-2.5 bg-primary text-primary-foreground rounded-xl font-bold text-sm shadow-lg shadow-primary/20 hover:opacity-90 transition-all"
        >
          Submit Another
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-amber-500/10 rounded-xl flex items-center justify-center border border-amber-500/20">
            <HardHat className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-foreground tracking-tight">HSE Safety Form</h1>
            <p className="text-muted-foreground text-sm">
              Complete this checklist before starting work on site.
            </p>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="sticky top-0 z-40 -mx-4 px-4 py-2 mb-4 bg-background/95 backdrop-blur border-b border-border/50 shadow-sm supports-backdrop-filter:bg-background/60">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
            Progress
          </span>
          <span className="text-xs font-extrabold tabular-nums">
            {totalChecked}/{totalItems}
          </span>
        </div>
        <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              allChecked ? "bg-emerald-500" : "bg-primary"
            }`}
            style={{ width: `${(totalChecked / totalItems) * 100}%` }}
          />
        </div>
      </div>

      {/* Checklist by Category */}
      {categories.map((category) => (
        <Card key={category}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
              {category}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="divide-y divide-border">
              {HSE_CHECKLIST.filter((item) => item.category === category).map((item) => (
                <button
                  key={item.id}
                  onClick={() => toggle(item.id)}
                  className="flex items-center gap-3 w-full py-3 text-left hover:bg-muted/30 px-2 rounded-md transition-colors"
                >
                  <div
                    className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-colors ${
                      checked[item.id]
                        ? "bg-emerald-500 border-emerald-500 text-white"
                        : "border-border"
                    }`}
                  >
                    {checked[item.id] && <CheckCircle className="w-3.5 h-3.5" />}
                  </div>
                  <span
                    className={`text-sm font-medium transition-colors ${
                      checked[item.id] ? "text-muted-foreground line-through" : "text-foreground"
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}

      {/* Notes */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
            Additional Notes
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Any hazards observed, special conditions, or comments..."
            rows={3}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-y"
          />
        </CardContent>
      </Card>

      {/* Submit */}
      <div className="flex flex-col gap-3">
        {!allChecked && (
          <div className="flex items-center gap-2 text-amber-600 text-xs font-medium">
            <AlertTriangle className="w-4 h-4" />
            Complete all {totalItems - totalChecked} remaining items to submit.
          </div>
        )}
        <button
          onClick={handleSubmit}
          disabled={!allChecked || submitting}
          className="w-full py-3 bg-primary text-primary-foreground rounded-xl font-bold text-sm shadow-lg shadow-primary/20 hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          <CheckCircle className="w-4 h-4" />
          {submitting ? "Submitting..." : "Submit HSE Checklist"}
        </button>
      </div>
    </div>
  );
}
