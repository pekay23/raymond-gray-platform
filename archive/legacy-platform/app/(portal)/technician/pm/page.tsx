"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { Loader2, Calendar, Building, CheckCircle, Wrench } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/portal/PageHeader";
import { toast } from "sonner";

interface PmItem {
  id: string;
  ref: string;
  type: string;
  status: string;
  dueDate: string;
  notes: string | null;
  equipment?: { id: string; name: string } | null;
  facility?: { id: string; name: string } | null;
}

export default function TechnicianPmPage() {
  const [items, setItems] = useState<PmItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);

  const load = () => {
    fetch("/api/technician/pm")
      .then((r) => (r.ok ? r.json() : { data: [] }))
      .then((d) => setItems(d.data ?? []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const update = async (id: string, status: string) => {
    setSavingId(id);
    try {
      const res = await fetch("/api/technician/pm", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (res.ok) {
        toast.success(status === "DONE" ? "Marked complete" : "Updated");
        setItems((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
      } else toast.error("Update failed");
    } finally { setSavingId(null); }
  };

  const active = items.filter((p) => p.status !== "DONE");
  const done = items.filter((p) => p.status === "DONE");

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-500">
      <PageHeader title="My PM Tasks" subtitle="Preventive maintenance assigned to you." />

      {loading ? (
        <div className="p-16 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary opacity-50" /></div>
      ) : items.length === 0 ? (
        <Card className="p-12 text-center text-muted-foreground rounded-2xl">
          <Calendar className="w-10 h-10 mx-auto mb-3 opacity-30" />
          No preventive maintenance assigned to you.
        </Card>
      ) : (
        <div className="space-y-6">
          <div className="space-y-3">
            {active.map((pm) => (
              <Card key={pm.id} className="p-4 rounded-2xl border-border/60 flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0"><Wrench className="w-5 h-5 text-primary" /></div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm">{pm.type} <span className="font-mono text-[10px] text-muted-foreground ml-1">{pm.ref}</span></p>
                  <p className="text-xs text-muted-foreground flex items-center gap-2 mt-0.5">
                    {pm.equipment?.name ? <span>{pm.equipment.name}</span> : pm.facility?.name ? <span className="flex items-center gap-1"><Building className="w-3 h-3" />{pm.facility.name}</span> : null}
                    <span>· Due {format(new Date(pm.dueDate), "MMM d, yyyy")}</span>
                  </p>
                </div>
                <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-full ${pm.status === "OVERDUE" ? "bg-destructive/10 text-destructive" : "bg-secondary text-secondary-foreground"}`}>{pm.status.replace("_", " ")}</span>
                <div className="flex gap-2">
                  {pm.status !== "IN_PROGRESS" && (
                    <Button size="sm" variant="outline" disabled={savingId === pm.id} onClick={() => update(pm.id, "IN_PROGRESS")}>Start</Button>
                  )}
                  <Button size="sm" disabled={savingId === pm.id} onClick={() => update(pm.id, "DONE")}>
                    {savingId === pm.id ? <Loader2 className="w-4 h-4 animate-spin" /> : "Complete"}
                  </Button>
                </div>
              </Card>
            ))}
          </div>

          {done.length > 0 && (
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">Completed</p>
              <div className="space-y-2">
                {done.map((pm) => (
                  <Card key={pm.id} className="p-3 rounded-xl border-border/40 bg-muted/20 flex items-center gap-3 opacity-70">
                    <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                    <span className="text-sm font-medium flex-1 min-w-0 truncate">{pm.type} — {pm.equipment?.name || pm.facility?.name || pm.ref}</span>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
