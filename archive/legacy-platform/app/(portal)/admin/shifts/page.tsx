"use client";

import { useEffect, useState } from "react";
import { Calendar, Clock, Plus, Loader2, Trash2, X, MapPin } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { PageHeader } from "@/components/portal/PageHeader";
import { SectionCard } from "@/components/portal/SectionCard";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

interface Shift {
  id: string; title: string | null; startAt: string; endAt: string; status: string; notes: string | null;
  technician: { id: string; name: string | null } | null;
  facility: { id: string; name: string } | null;
}
interface Tech { id: string; name: string | null; }
interface Facility { id: string; name: string; }

const STATUS_STYLE: Record<string, string> = {
  SCHEDULED: "bg-info/10 text-info border-info/30",
  ACTIVE: "bg-success/10 text-success border-success/30",
  COMPLETED: "bg-muted text-muted-foreground border-border",
  MISSED: "bg-destructive/10 text-destructive border-destructive/30",
};

const EMPTY = { technicianId: "", facilityId: "", title: "", startAt: "", endAt: "", notes: "" };

export default function AdminShiftsPage() {
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [techs, setTechs] = useState<Tech[]>([]);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const [s, t, f] = await Promise.all([fetch("/api/admin/shifts"), fetch("/api/admin/technicians"), fetch("/api/admin/facilities")]);
    if (s.ok) setShifts(await s.json());
    if (t.ok) setTechs(await t.json());
    if (f.ok) setFacilities(await f.json());
    setLoading(false);
  };
  useEffect(() => { 
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load(); 
  }, []);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await fetch("/api/admin/shifts", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, facilityId: form.facilityId || null }),
    });
    setSaving(false);
    if (res.ok) { setShowForm(false); setForm(EMPTY); load(); toast.success("Shift scheduled"); }
    else toast.error((await res.json().catch(() => ({}))).error || "Failed to schedule shift");
  };

  const remove = async (id: string) => {
    const res = await fetch(`/api/admin/shifts/${id}`, { method: "DELETE" });
    if (res.ok) { load(); toast.success("Shift removed"); } else toast.error("Failed to remove");
  };

  // group by day
  const groups = shifts.reduce<Record<string, Shift[]>>((acc, s) => {
    const key = format(new Date(s.startAt), "EEEE, d MMM yyyy");
    (acc[key] ||= []).push(s);
    return acc;
  }, {});

  return (
    <div className="space-y-6 pb-12">
      <PageHeader title="Shift Schedule" subtitle="Schedule technicians to facilities and track coverage.">
        <Button onClick={() => setShowForm(true)} className="gap-2 rounded-xl font-bold"><Plus className="h-4 w-4" /> Schedule shift</Button>
      </PageHeader>

      {loading ? (
        <div className="p-16 text-center"><Loader2 className="mx-auto h-7 w-7 animate-spin text-primary/40" /></div>
      ) : shifts.length === 0 ? (
        <SectionCard><div className="py-10 text-center"><Calendar className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" /><p className="text-sm text-muted-foreground">No shifts scheduled yet.</p></div></SectionCard>
      ) : (
        <div className="space-y-6">
          {Object.entries(groups).map(([day, list]) => (
            <SectionCard key={day} title={day} bodyClassName="p-0">
              <div className="divide-y divide-border/60">
                {list.map((s) => (
                  <div key={s.id} className="flex flex-col sm:flex-row sm:items-center justify-between px-3 sm:px-5 py-3 gap-3 sm:gap-0">
                    <div className="flex items-start sm:items-center gap-3 min-w-0">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary"><Clock className="h-4 w-4" /></div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-foreground truncate">{s.technician?.name ?? "Technician"}{s.title ? ` · ${s.title}` : ""}</p>
                        <p className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                          <span className="whitespace-nowrap">{format(new Date(s.startAt), "HH:mm")}–{format(new Date(s.endAt), "HH:mm")}</span>
                          {s.facility && <span className="inline-flex items-center gap-1 whitespace-nowrap"><MapPin className="h-3 w-3 shrink-0" /><span className="truncate">{s.facility.name}</span></span>}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 self-start sm:self-auto pl-12 sm:pl-0">
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold whitespace-nowrap ${STATUS_STYLE[s.status] ?? STATUS_STYLE.COMPLETED}`}>{s.status}</span>
                      <button onClick={() => remove(s.id)} className="text-muted-foreground hover:text-destructive shrink-0" aria-label="Remove shift"><Trash2 className="h-3.5 w-3.5" /></button>
                    </div>
                  </div>
                ))}
              </div>
            </SectionCard>
          ))}
        </div>
      )}

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent aria-describedby={undefined} className="sm:max-w-md rounded-2xl" showCloseButton={false}>
          <DialogHeader className="flex-row items-center justify-between">
            <DialogTitle className="flex items-center gap-2 text-lg font-bold"><Calendar className="h-5 w-5 text-primary" /> Schedule shift</DialogTitle>
            <Button variant="ghost" size="icon" onClick={() => setShowForm(false)} className="rounded-xl"><X className="h-4 w-4" /></Button>
          </DialogHeader>
          <form onSubmit={create} className="space-y-4">
            <div><Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Technician</Label>
              <select required value={form.technicianId} onChange={(e) => setForm({ ...form, technicianId: e.target.value })} className="mt-1 h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/20">
                <option value="">Select technician…</option>
                {techs.map((t) => <option key={t.id} value={t.id}>{t.name ?? "Tech"}</option>)}
              </select></div>
            <div><Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Facility (optional)</Label>
              <select value={form.facilityId} onChange={(e) => setForm({ ...form, facilityId: e.target.value })} className="mt-1 h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/20">
                <option value="">— None —</option>
                {facilities.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select></div>
            <div><Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Label (optional)</Label>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="mt-1 h-11 rounded-xl" placeholder="Day shift" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Start</Label>
                <Input required type="datetime-local" value={form.startAt} onChange={(e) => setForm({ ...form, startAt: e.target.value })} className="mt-1 h-11 rounded-xl" /></div>
              <div><Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">End</Label>
                <Input required type="datetime-local" value={form.endAt} onChange={(e) => setForm({ ...form, endAt: e.target.value })} className="mt-1 h-11 rounded-xl" /></div>
            </div>
            <DialogFooter className="gap-2">
              <Button type="button" variant="outline" onClick={() => setShowForm(false)} className="rounded-xl">Cancel</Button>
              <Button type="submit" disabled={saving} className="rounded-xl font-bold">{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Schedule"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
