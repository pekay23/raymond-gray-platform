"use client";

import { useEffect, useState, useCallback } from "react";
import { ClipboardList, Plus, Loader2, X, AlertCircle, Clock, CheckCircle, Activity } from "lucide-react";
import { toast } from "sonner";
import { useRealtimeChannel } from "@/hooks/useRealtimeChannel";
import { CHANNELS } from "@/lib/realtime/events";
import { PageHeader } from "@/components/portal/PageHeader";
import { KpiCard } from "@/components/portal/KpiCard";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

interface Ref { id: string; name: string | null; }
interface Task {
  id: string; ref: string; title: string; status: string; priority: string; type: string;
  dueDate: string | null;
  company: Ref | null; facility: Ref | null; equipment: Ref | null; assignee: (Ref & { image: string | null }) | null;
}
interface Tech { id: string; name: string | null; }
interface Company { id: string; name: string; }
interface Facility { id: string; name: string; company: { id: string } | null; }

const STATUSES = ["OPEN", "ASSIGNED", "IN_PROGRESS", "ON_HOLD", "COMPLETED"] as const;
const STATUS_LABEL: Record<string, string> = { OPEN: "Open", ASSIGNED: "Assigned", IN_PROGRESS: "In progress", ON_HOLD: "On hold", COMPLETED: "Done", CANCELLED: "Cancelled" };
const PRIORITY_STYLE: Record<string, string> = {
  LOW: "bg-muted text-muted-foreground border-border",
  MEDIUM: "bg-info/10 text-info border-info/30",
  HIGH: "bg-warning/10 text-warning border-warning/30",
  URGENT: "bg-destructive/10 text-destructive border-destructive/30",
};

const EMPTY = { title: "", type: "REACTIVE", priority: "MEDIUM", companyId: "", facilityId: "", assigneeId: "", dueDate: "" };

export default function AdminTasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [techs, setTechs] = useState<Tech[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [loading, setLoading] = useState(true);
  const [live, setLive] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const loadTasks = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/tasks");
      if (res.ok) setTasks(await res.json());
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    (async () => {
      const [t, te, c, f] = await Promise.all([
        fetch("/api/admin/tasks"),
        fetch("/api/admin/technicians"),
        fetch("/api/admin/companies"),
        fetch("/api/admin/facilities"),
      ]);
      if (t.ok) setTasks(await t.json());
      if (te.ok) setTechs(await te.json());
      if (c.ok) setCompanies(await c.json());
      if (f.ok) setFacilities(await f.json());
      setLoading(false);
    })();
  }, []);

  // Live: refetch the board when any work-order event is broadcast.
  useRealtimeChannel(CHANNELS.ops, () => {
    setLive(true);
    loadTasks();
  });

  const patch = async (id: string, body: Record<string, unknown>) => {
    // optimistic
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...body } as Task : t)));
    const res = await fetch(`/api/admin/tasks/${id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    });
    if (res.ok) loadTasks();
    else { toast.error("Update failed"); loadTasks(); }
  };

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await fetch("/api/admin/tasks", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        companyId: form.companyId || null,
        facilityId: form.facilityId || null,
        assigneeId: form.assigneeId || null,
        dueDate: form.dueDate || null,
      }),
    });
    setSaving(false);
    if (res.ok) { setShowForm(false); setForm(EMPTY); loadTasks(); toast.success("Work order created"); }
    else toast.error("Failed to create work order");
  };

  const kpi = {
    open: tasks.filter((t) => t.status === "OPEN").length,
    active: tasks.filter((t) => t.status === "IN_PROGRESS").length,
    urgent: tasks.filter((t) => t.priority === "URGENT" && !["COMPLETED", "CANCELLED"].includes(t.status)).length,
    done: tasks.filter((t) => t.status === "COMPLETED").length,
  };
  const formFacilities = form.companyId ? facilities.filter((f) => f.company?.id === form.companyId) : facilities;

  return (
    <div className="space-y-6 pb-12">
      <PageHeader title="Work Orders" subtitle="Create, assign, and dispatch maintenance work across clients and facilities.">
        <div className="flex items-center gap-3">
          <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest ${live ? "border-success/30 bg-success/10 text-success" : "border-border bg-card text-muted-foreground"}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${live ? "bg-success animate-pulse" : "bg-muted-foreground/40"}`} /> {live ? "Live" : "Idle"}
          </span>
          <Button onClick={() => setShowForm(true)} className="gap-2 rounded-xl font-bold"><Plus className="h-4 w-4" /> New work order</Button>
        </div>
      </PageHeader>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiCard label="Open" value={kpi.open} icon={ClipboardList} tone="accent" />
        <KpiCard label="In progress" value={kpi.active} icon={Activity} tone="warning" />
        <KpiCard label="Urgent" value={kpi.urgent} icon={AlertCircle} tone="danger" />
        <KpiCard label="Completed" value={kpi.done} icon={CheckCircle} tone="success" />
      </div>

      {loading ? (
        <div className="p-16 text-center"><Loader2 className="mx-auto h-7 w-7 animate-spin text-primary/40" /></div>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-2">
          {STATUSES.map((status) => {
            const col = tasks.filter((t) => t.status === status);
            return (
              <div key={status} className="w-[280px] shrink-0">
                <div className="mb-3 flex items-center justify-between px-1">
                  <h2 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{STATUS_LABEL[status]}</h2>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-bold text-muted-foreground">{col.length}</span>
                </div>
                <div className="space-y-3">
                  {col.map((t) => (
                    <div key={t.id} className="rounded-2xl border border-border bg-card p-4 shadow-sm">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] font-bold text-muted-foreground">{t.ref}</span>
                        <span className={`rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase ${PRIORITY_STYLE[t.priority]}`}>{t.priority}</span>
                      </div>
                      <p className="mt-1.5 text-sm font-bold text-foreground">{t.title}</p>
                      {(t.company || t.facility) && (
                        <p className="mt-0.5 text-[11px] text-muted-foreground">{[t.company?.name, t.facility?.name].filter(Boolean).join(" · ")}</p>
                      )}
                      <div className="mt-3 flex items-center gap-2">
                        <select
                          value={t.assignee?.id ?? ""}
                          onChange={(e) => patch(t.id, { assigneeId: e.target.value || null })}
                          className="h-8 flex-1 rounded-lg border border-border bg-background px-2 text-xs outline-none focus:ring-2 focus:ring-primary/20"
                          aria-label="Assign technician"
                        >
                          <option value="">Unassigned</option>
                          {techs.map((te) => <option key={te.id} value={te.id}>{te.name ?? "Tech"}</option>)}
                        </select>
                        <select
                          value={t.status}
                          onChange={(e) => patch(t.id, { status: e.target.value })}
                          className="h-8 rounded-lg border border-border bg-background px-2 text-xs outline-none focus:ring-2 focus:ring-primary/20"
                          aria-label="Change status"
                        >
                          {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
                          <option value="CANCELLED">Cancelled</option>
                        </select>
                      </div>
                    </div>
                  ))}
                  {col.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-border/70 p-6 text-center text-[11px] text-muted-foreground">No work orders</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="sm:max-w-lg rounded-2xl" showCloseButton={false}>
          <DialogHeader className="flex-row items-center justify-between">
            <DialogTitle className="flex items-center gap-2 text-lg font-bold"><ClipboardList className="h-5 w-5 text-primary" /> New work order</DialogTitle>
            <Button variant="ghost" size="icon" onClick={() => setShowForm(false)} className="rounded-xl"><X className="h-4 w-4" /></Button>
          </DialogHeader>
          <form onSubmit={create} className="space-y-4">
            <div><Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Title</Label>
              <Input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="mt-1 h-11 rounded-xl" placeholder="Replace AHU filter — Level 3" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Type</Label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="mt-1 h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/20">
                  <option value="REACTIVE">Reactive</option><option value="PLANNED">Planned (PPM)</option><option value="INSPECTION">Inspection</option><option value="INSTALLATION">Installation</option><option value="OTHER">Other</option>
                </select></div>
              <div><Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Priority</Label>
                <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} className="mt-1 h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/20">
                  <option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option><option value="URGENT">Urgent</option>
                </select></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Company</Label>
                <select value={form.companyId} onChange={(e) => setForm({ ...form, companyId: e.target.value, facilityId: "" })} className="mt-1 h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/20">
                  <option value="">— None (individual) —</option>
                  {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select></div>
              <div><Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Facility</Label>
                <select value={form.facilityId} onChange={(e) => setForm({ ...form, facilityId: e.target.value })} className="mt-1 h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/20">
                  <option value="">—</option>
                  {formFacilities.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
                </select></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Assign to</Label>
                <select value={form.assigneeId} onChange={(e) => setForm({ ...form, assigneeId: e.target.value })} className="mt-1 h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/20">
                  <option value="">Unassigned</option>
                  {techs.map((te) => <option key={te.id} value={te.id}>{te.name ?? "Tech"}</option>)}
                </select></div>
              <div><Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Due date</Label>
                <Input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className="mt-1 h-11 rounded-xl" /></div>
            </div>
            <DialogFooter className="gap-2">
              <Button type="button" variant="outline" onClick={() => setShowForm(false)} className="rounded-xl">Cancel</Button>
              <Button type="submit" disabled={saving} className="rounded-xl font-bold">{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
