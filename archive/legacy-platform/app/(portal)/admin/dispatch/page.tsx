"use client";

import { useEffect, useState, useCallback } from "react";
import { Loader2, MapPin, Wrench, RefreshCcw, Check } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/portal/PageHeader";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";

interface Tech {
  id: string; displayId: string | null; name: string | null; image: string | null; specialty: string | null;
  skills: { id: string; name: string; color: string | null }[];
  baseFacility: { id: string; name: string } | null;
  onSite: boolean; onSiteFacility: { id: string; name: string } | null; checkInAt: string | null; unverified: boolean; openJobs: number;
}
interface OpenWO { id: string; ref: string; title: string; priority: string; facility: { name: string } | null }

const SELECT = "flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

export default function DispatchPage() {
  const [techs, setTechs] = useState<Tech[]>([]);
  const [skills, setSkills] = useState<{ id: string; name: string }[]>([]);
  const [skillId, setSkillId] = useState("");
  const [onSiteOnly, setOnSiteOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [assignTo, setAssignTo] = useState<Tech | null>(null);
  const [openWOs, setOpenWOs] = useState<OpenWO[]>([]);
  const [assigning, setAssigning] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (skillId) params.set("skillId", skillId);
    if (onSiteOnly) params.set("onSite", "1");
    fetch(`/api/staff/dispatch?${params}`)
      .then(r => r.ok ? r.json() : { data: [], skills: [] })
      .then(d => { setTechs(d.data ?? []); setSkills(d.skills ?? []); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [skillId, onSiteOnly]);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { load(); }, [load]);

  const openAssign = async (tech: Tech) => {
    setAssignTo(tech);
    const res = await fetch("/api/staff/dispatch", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({}) });
    const d = res.ok ? await res.json() : { tasks: [] };
    setOpenWOs(d.tasks ?? []);
  };

  const assign = async (taskId: string) => {
    if (!assignTo) return;
    setAssigning(taskId);
    try {
      const res = await fetch("/api/staff/dispatch", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ taskId, technicianId: assignTo.id }) });
      if (res.ok) { toast.success(`Assigned to ${assignTo.name}`); setAssignTo(null); load(); }
      else toast.error("Assignment failed");
    } finally { setAssigning(null); }
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <PageHeader title="Dispatch" subtitle="Assign the right technician by skill, availability, and on-site presence." />
        <Button variant="outline" size="icon" onClick={load} disabled={loading} className="rounded-xl" aria-label="Refresh"><RefreshCcw className={`w-5 h-5 ${loading ? "animate-spin" : ""}`} /></Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <select className={SELECT} value={skillId} onChange={(e) => setSkillId(e.target.value)}>
          <option value="">All skills</option>
          {skills.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <label className="inline-flex items-center gap-2 text-sm font-medium cursor-pointer">
          <input type="checkbox" checked={onSiteOnly} onChange={(e) => setOnSiteOnly(e.target.checked)} className="rounded border-border" />
          On site only
        </label>
      </div>

      {loading ? (
        <div className="p-16 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary opacity-50" /></div>
      ) : techs.length === 0 ? (
        <Card className="p-12 text-center text-muted-foreground rounded-2xl">No technicians match your filters.</Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {techs.map((t) => (
            <Card key={t.id} className="p-5 rounded-2xl border-border/60 space-y-3">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Avatar className="h-11 w-11 border border-border/50"><AvatarImage src={t.image || ""} /><AvatarFallback className="bg-primary/5 text-primary font-bold text-xs">{t.name?.substring(0, 2).toUpperCase()}</AvatarFallback></Avatar>
                  <span className={`absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-background ${t.onSite ? "bg-green-500" : "bg-muted-foreground/40"}`} />
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-sm truncate">{t.name}</p>
                  <p className="text-[11px] text-muted-foreground">{t.specialty || "Technician"} · {t.openJobs} open</p>
                </div>
              </div>

              <div className="text-xs text-muted-foreground flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" />
                {t.onSite ? <span className="text-green-600 font-semibold">On site{t.onSiteFacility ? ` · ${t.onSiteFacility.name}` : ""}{t.unverified ? " (unverified)" : ""}</span>
                  : <span>{t.baseFacility ? `Base: ${t.baseFacility.name}` : "Off site"}</span>}
              </div>

              {t.skills.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {t.skills.slice(0, 4).map(s => <span key={s.id} className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-[10px] font-bold"><Wrench className="h-2.5 w-2.5" />{s.name}</span>)}
                </div>
              )}

              <Button size="sm" className="w-full gap-2" onClick={() => openAssign(t)}><Check className="h-4 w-4" /> Assign work order</Button>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={!!assignTo} onOpenChange={(o) => !o && setAssignTo(null)}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader><DialogTitle>Assign to {assignTo?.name}</DialogTitle></DialogHeader>
          <div className="space-y-2 py-2 max-h-[60vh] overflow-y-auto">
            {openWOs.length === 0 ? (
              <p className="text-sm text-muted-foreground py-6 text-center">No unassigned open work orders.</p>
            ) : openWOs.map((w) => (
              <button key={w.id} onClick={() => assign(w.id)} disabled={!!assigning}
                className="w-full text-left p-3 rounded-xl border border-border/60 hover:bg-muted/40 flex items-center justify-between gap-3">
                <div className="min-w-0"><p className="text-sm font-bold truncate">{w.title}</p><p className="text-[11px] text-muted-foreground">{w.ref}{w.facility?.name ? ` · ${w.facility.name}` : ""}</p></div>
                {assigning === w.id ? <Loader2 className="h-4 w-4 animate-spin shrink-0" /> : <span className={`shrink-0 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${w.priority === "URGENT" ? "bg-red-500/10 text-red-600" : "bg-secondary"}`}>{w.priority}</span>}
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
