"use client";

import { useEffect, useState, useCallback } from "react";
import { ClipboardList, Plus, Loader2, X, AlertCircle, CheckCircle, Activity, AlertTriangle, FileText, Cpu, Edit2 } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";
import { useRealtimeChannel } from "@/hooks/useRealtimeChannel";
import { CHANNELS } from "@/lib/realtime/events";
import { getSLAStatus, formatSLARemainingTime, getSLAStyle } from "@/lib/sla";
import { TaskPriority, TaskStatus } from "@/generated/prisma/client";
import { PageHeader } from "@/components/portal/PageHeader";
import { KpiCard } from "@/components/portal/KpiCard";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

interface Ref { id: string; name: string | null; }
interface Task {
  id: string; ref: string; title: string; status: TaskStatus; priority: TaskPriority; type: string;
  source: "MANUAL" | "IOT_SYSTEM";
  createdAt: string; completedAt: string | null; dueDate: string | null;
  company: Ref | null; facility: Ref | null; equipment: Ref | null; assignee: (Ref & { image: string | null }) | null;
  invoice: { id: string; invoiceNo: string; status: string } | null;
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

const EMPTY = { title: "", type: "REACTIVE", priority: "MEDIUM", companyId: "", facilityId: "", assigneeId: "", dueDate: "", source: "MANUAL" };

export default function AdminTasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [techs, setTechs] = useState<Tech[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [loading, setLoading] = useState(true);
  const [live, setLive] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [view, setView] = useState<"BOARD" | "TABLE">("BOARD");
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState<string | null>(null);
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

  const submitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    
    const url = editingId ? `/api/admin/tasks/${editingId}` : "/api/admin/tasks";
    const method = editingId ? "PATCH" : "POST";
    
    const res = await fetch(url, {
      method, headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        companyId: form.companyId || null,
        facilityId: form.facilityId || null,
        assigneeId: form.assigneeId || null,
        dueDate: form.dueDate || null,
      }),
    });
    setSaving(false);
    if (res.ok) { 
      setShowForm(false); 
      setForm(EMPTY); 
      setEditingId(null);
      loadTasks(); 
      toast.success(editingId ? "Work order updated" : "Work order created"); 
    }
    else toast.error(editingId ? "Failed to update work order" : "Failed to create work order");
  };

  const openCreateForm = () => {
    setForm(EMPTY);
    setEditingId(null);
    setShowForm(true);
  };

  const openEditForm = (t: Task) => {
    setForm({
      title: t.title,
      type: t.type,
      priority: t.priority,
      source: t.source,
      companyId: t.company?.id || "",
      facilityId: t.facility?.id || "",
      assigneeId: t.assignee?.id || "",
      dueDate: t.dueDate ? new Date(t.dueDate).toISOString().split('T')[0] : "",
    });
    setEditingId(t.id);
    setShowForm(true);
  };

  const generateInvoice = async (taskId: string) => {
    try {
      const res = await fetch(`/api/admin/tasks/${taskId}/invoice`, { method: "POST" });
      if (res.ok) {
        toast.success("Invoice generated");
        loadTasks();
      } else {
        const err = await res.json();
        toast.error(err.error || "Failed to generate invoice");
      }
    } catch {
      toast.error("Failed to generate invoice");
    }
  };

  const kpi = {
    open: tasks.filter((t) => t.status === "OPEN").length,
    active: tasks.filter((t) => t.status === "IN_PROGRESS").length,
    urgent: tasks.filter((t) => t.priority === "URGENT" && !["COMPLETED", "CANCELLED"].includes(t.status)).length,
    done: tasks.filter((t) => t.status === "COMPLETED").length,
    breaches: tasks.filter((t) => getSLAStatus(new Date(t.createdAt), t.priority, t.status) === "BREACHED" && !["COMPLETED", "CANCELLED"].includes(t.status)).length,
  };
  const formFacilities = form.companyId ? facilities.filter((f) => f.company?.id === form.companyId) : facilities;

  return (
    <div className="space-y-6 pb-12">
      <PageHeader title="Work Orders" subtitle="Create, assign, and dispatch maintenance work across clients and facilities.">
        <div className="flex items-center gap-3">
          <div className="flex bg-muted/50 p-1 rounded-lg">
            <button onClick={() => setView("BOARD")} className={`px-3 py-1.5 text-[11px] uppercase tracking-widest font-bold rounded-md transition-colors ${view === "BOARD" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}>Board</button>
            <button onClick={() => setView("TABLE")} className={`px-3 py-1.5 text-[11px] uppercase tracking-widest font-bold rounded-md transition-colors ${view === "TABLE" ? "bg-background shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}>Table</button>
          </div>
          <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest ${live ? "border-success/30 bg-success/10 text-success" : "border-border bg-card text-muted-foreground"}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${live ? "bg-success animate-pulse" : "bg-muted-foreground/40"}`} /> {live ? "Live" : "Idle"}
          </span>
          <Button onClick={openCreateForm} className="gap-2 rounded-xl font-bold"><Plus className="h-4 w-4" /> New work order</Button>
        </div>
      </PageHeader>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <KpiCard label="Open" value={kpi.open} icon={ClipboardList} tone="accent" />
        <KpiCard label="In progress" value={kpi.active} icon={Activity} tone="warning" />
        <KpiCard label="Urgent" value={kpi.urgent} icon={AlertCircle} tone="danger" />
        <KpiCard label="SLA Breaches" value={kpi.breaches} icon={AlertTriangle} tone="danger" />
        <KpiCard label="Completed" value={kpi.done} icon={CheckCircle} tone="success" />
      </div>

      {loading ? (
        <div className="p-16 text-center"><Loader2 className="mx-auto h-7 w-7 animate-spin text-primary/40" /></div>
      ) : view === "BOARD" ? (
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
                  {col.map((t) => {
                    const sla = t.status !== "COMPLETED" && t.status !== "CANCELLED" ? getSLAStatus(new Date(t.createdAt), t.priority, t.status) : "ON_TRACK";
                    const isBreached = sla === "BREACHED";
                    const isAtRisk = sla === "AT_RISK";
                    const borderClass = isBreached ? "border-red-500/50 shadow-sm shadow-red-500/20" : isAtRisk ? "border-amber-500/50 shadow-sm shadow-amber-500/20" : "border-border shadow-sm";
                    return (
                    <div key={t.id} className={`rounded-2xl border bg-card p-4 ${borderClass}`}>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10px] font-bold text-muted-foreground">{t.ref}</span>
                          <button onClick={() => openEditForm(t)} className="text-muted-foreground hover:text-primary transition-colors" aria-label="Edit task">
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {(() => {
                            if (t.status === "CANCELLED" || t.status === "COMPLETED") return null;
                            const sla = getSLAStatus(new Date(t.createdAt), t.priority, t.status);
                            const style = getSLAStyle(sla);
                            return (
                              <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase ${style.bg} ${style.color}`}>
                                {formatSLARemainingTime(new Date(t.createdAt), t.priority, t.status)}
                              </span>
                            );
                          })()}
                          {t.source === "IOT_SYSTEM" && (
                            <span className="flex items-center gap-1 rounded-full border border-purple-500/30 bg-purple-500/10 px-2 py-0.5 text-[9px] font-bold uppercase text-purple-600">
                              <Cpu className="h-3 w-3" /> IoT Task
                            </span>
                          )}
                          <span className={`rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase ${PRIORITY_STYLE[t.priority]}`}>{t.priority}</span>
                        </div>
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
                      {t.status === "COMPLETED" && (
                        <div className="mt-3 border-t border-border/50 pt-3">
                          {t.invoice ? (
                            <Link href={`/admin/invoices/${t.invoice.id}`} className="flex items-center justify-between rounded-lg bg-muted/50 p-2 text-xs hover:bg-muted/80 transition-colors">
                              <span className="flex items-center gap-1.5 font-bold text-muted-foreground"><FileText className="h-3.5 w-3.5" /> Invoice</span>
                              <span className="font-mono font-bold">{t.invoice.invoiceNo}</span>
                            </Link>
                          ) : (
                            <Button size="sm" variant="outline" className="w-full gap-2 rounded-lg text-xs" onClick={() => generateInvoice(t.id)}>
                              <FileText className="h-3.5 w-3.5" /> Generate Invoice
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                    );
                  })}
                  {col.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-border/70 p-6 text-center text-[11px] text-muted-foreground">No work orders</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-xl border bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/50 text-[10px] uppercase tracking-widest text-muted-foreground">
                <tr>
                  <th className="px-5 py-3 font-bold">WO#</th>
                  <th className="px-5 py-3 font-bold">Title</th>
                  <th className="px-5 py-3 font-bold">Asset</th>
                  <th className="px-5 py-3 font-bold">Assigned</th>
                  <th className="px-5 py-3 font-bold">Due</th>
                  <th className="px-5 py-3 font-bold">Priority</th>
                  <th className="px-5 py-3 font-bold">Status</th>
                  <th className="px-5 py-3 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {tasks.map((t) => (
                  <tr key={t.id} className="hover:bg-muted/30">
                    <td className="px-5 py-3 font-mono text-[11px] font-bold text-muted-foreground">{t.ref}</td>
                    <td className="px-5 py-3 font-bold">{t.title}</td>
                    <td className="px-5 py-3 text-xs text-muted-foreground">{[t.company?.name, t.facility?.name].filter(Boolean).join(" · ") || "—"}</td>
                    <td className="px-5 py-3">
                      <select
                        value={t.assignee?.id ?? ""}
                        onChange={(e) => patch(t.id, { assigneeId: e.target.value || null })}
                        className="h-8 rounded-lg border border-border bg-transparent px-2 text-xs outline-none focus:ring-2 focus:ring-primary/20"
                      >
                        <option value="">Unassigned</option>
                        {techs.map((te) => <option key={te.id} value={te.id}>{te.name ?? "Tech"}</option>)}
                      </select>
                    </td>
                    <td className="px-5 py-3 text-xs text-muted-foreground">{t.dueDate ? new Date(t.dueDate).toLocaleDateString() : "—"}</td>
                    <td className="px-5 py-3">
                      <span className={`rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase ${PRIORITY_STYLE[t.priority]}`}>{t.priority}</span>
                    </td>
                    <td className="px-5 py-3">
                      <select
                        value={t.status}
                        onChange={(e) => patch(t.id, { status: e.target.value })}
                        className="h-8 rounded-lg border border-border bg-transparent px-2 text-xs outline-none focus:ring-2 focus:ring-primary/20"
                      >
                        {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
                        <option value="CANCELLED">Cancelled</option>
                      </select>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button onClick={() => openEditForm(t)} className="text-muted-foreground hover:text-primary transition-colors">
                        <Edit2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
                {tasks.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-5 py-8 text-center text-sm text-muted-foreground">No work orders found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent aria-describedby={undefined} className="sm:max-w-lg rounded-2xl" showCloseButton={false}>
          <DialogHeader className="flex-row items-center justify-between">
            <DialogTitle className="flex items-center gap-2 text-lg font-bold"><ClipboardList className="h-5 w-5 text-primary" /> {editingId ? "Edit work order" : "New work order"}</DialogTitle>
            <Button variant="ghost" size="icon" onClick={() => setShowForm(false)} className="rounded-xl"><X className="h-4 w-4" /></Button>
          </DialogHeader>
          <form onSubmit={submitForm} className="space-y-4">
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
              <div><Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Source</Label>
                <select value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} className="mt-1 h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/20">
                  <option value="MANUAL">Manual</option>
                  <option value="IOT_SYSTEM">IoT System</option>
                </select></div>
              <div><Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Assign to</Label>
                <select value={form.assigneeId} onChange={(e) => setForm({ ...form, assigneeId: e.target.value })} className="mt-1 h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/20">
                  <option value="">Unassigned</option>
                  {techs.map((te) => <option key={te.id} value={te.id}>{te.name ?? "Tech"}</option>)}
                </select></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2 sm:col-span-1"><Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Due date</Label>
                <Input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className="mt-1 h-11 rounded-xl" /></div>
            </div>
            <DialogFooter className="gap-2">
              <Button type="button" variant="outline" onClick={() => setShowForm(false)} className="rounded-xl">Cancel</Button>
              <Button type="submit" disabled={saving} className="rounded-xl font-bold">{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : editingId ? "Save Changes" : "Create"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
