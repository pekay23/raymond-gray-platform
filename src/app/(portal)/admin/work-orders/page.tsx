"use client";

import { useState, useEffect } from "react";
import { format } from "date-fns";
import { Loader2, RefreshCcw, Plus, Wrench, AlertTriangle, Clock, CheckCircle, Building } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Pagination } from "@/components/portal/Pagination";
import { ListLoadingBar } from "@/components/portal/ListLoadingBar";
import { PropertySelector } from "@/components/portal/PropertySelector";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";

interface WorkOrder {
  id: string;
  ref: string;
  title: string;
  status: string;
  priority: string;
  dueDate: string | null;
  facility?: { id: string; name: string } | null;
  equipment?: { id: string; name: string } | null;
  assignee?: { id: string; name: string | null; displayId: string | null } | null;
  _count?: { complaints: number };
}

interface FacilityOpt { id: string; name: string }
interface TechOpt { id: string; name: string | null }

const SELECT = "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring";

function priorityClass(p: string) {
  return p === "URGENT" ? "bg-red-500/10 text-red-600 border-red-500/30"
    : p === "HIGH" ? "bg-orange-500/10 text-orange-600 border-orange-500/30"
    : p === "MEDIUM" ? "bg-blue-500/10 text-blue-600 border-blue-500/30"
    : "bg-secondary text-secondary-foreground border-border";
}
function statusClass(s: string) {
  return s === "COMPLETED" ? "bg-green-500/10 text-green-600"
    : s === "IN_PROGRESS" ? "bg-blue-500/10 text-blue-600"
    : s === "CANCELLED" ? "bg-muted text-muted-foreground"
    : s === "ON_HOLD" ? "bg-amber-500/10 text-amber-600"
    : "bg-secondary text-secondary-foreground";
}

export default function AdminWorkOrdersPage() {
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 12;

  const [facilities, setFacilities] = useState<FacilityOpt[]>([]);
  const [techs, setTechs] = useState<TechOpt[]>([]);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editing, setEditing] = useState<WorkOrder | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ title: "", priority: "MEDIUM", type: "REACTIVE", facilityId: "", dueDate: "" });

  const { data: orders, total, totalPages, loading, refetch, meta } = usePaginatedList<WorkOrder>(
    "/api/admin/work-orders",
    { page, limit: PAGE_SIZE, status: statusFilter === "ALL" ? undefined : statusFilter, q: search }
  );
  const counts = (meta.counts as Record<string, number>) || {};

  useEffect(() => {
    fetch("/api/admin/facilities").then(r => r.ok ? r.json() : []).then(d => setFacilities(Array.isArray(d) ? d : d.data ?? [])).catch(() => {});
    fetch("/api/admin/users?role=TECHNICIAN&page=1&limit=100").then(r => r.ok ? r.json() : {}).then((d: { data?: TechOpt[]; users?: TechOpt[] }) => setTechs(d.data ?? d.users ?? [])).catch(() => {});
  }, []);

  const create = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/work-orders", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, facilityId: form.facilityId || null, dueDate: form.dueDate || null }),
      });
      if (res.ok) { setIsCreateOpen(false); setForm({ title: "", priority: "MEDIUM", type: "REACTIVE", facilityId: "", dueDate: "" }); refetch(); }
    } finally { setSaving(false); }
  };

  const saveEdit = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/work-orders", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: editing.id, status: editing.status, assigneeId: editing.assignee?.id ?? null, priority: editing.priority }),
      });
      if (res.ok) { setEditing(null); refetch(); }
    } finally { setSaving(false); }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Work Orders</h1>
          <p className="text-muted-foreground font-medium mt-1">Maintenance and repair tasks across all properties.</p>
        </div>
        <div className="flex items-center gap-3">
          <PropertySelector />
          <Button onClick={() => setIsCreateOpen(true)} className="rounded-xl font-semibold shadow-sm"><Plus className="w-4 h-4 mr-2" /> New WO</Button>
          <Button variant="outline" size="icon" onClick={refetch} disabled={loading} className="rounded-xl" aria-label="Refresh">
            <RefreshCcw className={`w-5 h-5 ${loading ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KpiTile icon={<AlertTriangle className="w-6 h-6 text-red-500" />} label="Urgent" value={(orders.filter(o => o.priority === "URGENT").length)} tone="bg-red-500/10" />
        <KpiTile icon={<Clock className="w-6 h-6 text-blue-500" />} label="In Progress" value={counts.IN_PROGRESS ?? 0} tone="bg-blue-500/10" />
        <KpiTile icon={<Wrench className="w-6 h-6 text-primary" />} label="Open" value={counts.OPEN ?? 0} tone="bg-primary/10" />
        <KpiTile icon={<CheckCircle className="w-6 h-6 text-green-500" />} label="Completed" value={counts.COMPLETED ?? 0} tone="bg-green-500/10" />
      </div>

      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex gap-2 p-1.5 bg-muted/40 rounded-2xl overflow-x-auto no-scrollbar w-fit">
            {["ALL", "OPEN", "ASSIGNED", "IN_PROGRESS", "COMPLETED"].map((s) => (
              <button key={s} onClick={() => { setStatusFilter(s); setPage(1); }}
                className={`px-4 py-2 rounded-xl text-[13px] font-bold whitespace-nowrap transition-all ${statusFilter === s ? "bg-background text-foreground shadow-sm ring-1 ring-border/50" : "text-muted-foreground hover:text-foreground"}`}>
                {s === "ALL" ? "All" : s.replace("_", " ")}
              </button>
            ))}
          </div>
          <Input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search work orders..." className="h-10 rounded-xl max-w-xs" />
        </div>

        {loading && orders.length === 0 ? (
          <div className="p-24 text-center"><Loader2 className="w-10 h-10 animate-spin mx-auto text-primary opacity-50" /></div>
        ) : (
          <Card className="relative p-0 overflow-hidden shadow-sm border-border/60 rounded-2xl">
            <ListLoadingBar active={loading} />
            {orders.length === 0 ? (
              <div className="p-16 text-center text-muted-foreground">No work orders match your filter.</div>
            ) : (
              <>
                <div className="hidden md:block overflow-x-auto">
                  <Table className="min-w-[900px]">
                    <TableHeader className="bg-muted/30">
                      <TableRow>
                        <TableHead className="font-semibold w-[110px]">WO #</TableHead>
                        <TableHead className="font-semibold">Title</TableHead>
                        <TableHead className="font-semibold">Asset / Property</TableHead>
                        <TableHead className="font-semibold">Assignee</TableHead>
                        <TableHead className="font-semibold">Due</TableHead>
                        <TableHead className="font-semibold">Priority</TableHead>
                        <TableHead className="font-semibold">Status</TableHead>
                        <TableHead className="text-right font-semibold">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {orders.map((o) => (
                        <TableRow key={o.id} className="hover:bg-muted/30">
                          <TableCell className="font-mono text-xs font-bold text-muted-foreground">{o.ref}</TableCell>
                          <TableCell><div className="font-bold text-sm">{o.title}</div>{(o._count?.complaints ?? 0) > 0 && <div className="text-[10px] text-primary font-bold mt-0.5">From complaint</div>}</TableCell>
                          <TableCell className="text-xs text-muted-foreground">{o.equipment?.name || o.facility?.name || "—"}</TableCell>
                          <TableCell className="text-xs">{o.assignee?.name || <span className="text-muted-foreground italic">Unassigned</span>}</TableCell>
                          <TableCell className="text-xs">{o.dueDate ? format(new Date(o.dueDate), "MMM d") : "—"}</TableCell>
                          <TableCell><span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${priorityClass(o.priority)}`}>{o.priority}</span></TableCell>
                          <TableCell><span className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${statusClass(o.status)}`}>{o.status.replace("_", " ")}</span></TableCell>
                          <TableCell className="text-right"><Button variant="ghost" size="sm" onClick={() => setEditing(o)}>Manage</Button></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                <div className="divide-y divide-border/60 md:hidden">
                  {orders.map((o) => (
                    <button key={o.id} onClick={() => setEditing(o)} className="block w-full text-left p-4 hover:bg-muted/30">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0"><p className="truncate text-sm font-bold">{o.title}</p><p className="text-[11px] text-muted-foreground">{o.ref} · {o.equipment?.name || o.facility?.name || "—"}</p></div>
                        <span className={`shrink-0 inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${statusClass(o.status)}`}>{o.status.replace("_", " ")}</span>
                      </div>
                      <div className="mt-2 flex items-center justify-between text-[10px]">
                        <span className={`inline-flex rounded-full border px-2 py-0.5 font-bold uppercase ${priorityClass(o.priority)}`}>{o.priority}</span>
                        <span className="text-muted-foreground">{o.assignee?.name || "Unassigned"}</span>
                      </div>
                    </button>
                  ))}
                </div>
                <div className="p-4 border-t border-border/60"><Pagination page={page} totalPages={totalPages} total={total} pageSize={PAGE_SIZE} onPageChange={setPage} /></div>
              </>
            )}
          </Card>
        )}
      </div>

      {/* Create dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader><DialogTitle>New Work Order</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2"><label className="text-sm font-medium">Title</label><Input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="e.g. Replace water pump" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2"><label className="text-sm font-medium">Priority</label>
                <select className={SELECT} value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
                  <option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option><option value="URGENT">Urgent</option>
                </select></div>
              <div className="space-y-2"><label className="text-sm font-medium">Type</label>
                <select className={SELECT} value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                  <option value="REACTIVE">Reactive</option><option value="PLANNED">Planned</option><option value="INSPECTION">Inspection</option><option value="INSTALLATION">Installation</option><option value="OTHER">Other</option>
                </select></div>
            </div>
            <div className="space-y-2"><label className="text-sm font-medium">Property</label>
              <select className={SELECT} value={form.facilityId} onChange={e => setForm({ ...form, facilityId: e.target.value })}>
                <option value="">— None —</option>{facilities.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select></div>
            <div className="space-y-2"><label className="text-sm font-medium">Due date</label><Input type="date" value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })} /></div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
            <Button onClick={create} disabled={saving || !form.title}>{saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Manage dialog */}
      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader><DialogTitle>{editing?.ref} · Manage</DialogTitle></DialogHeader>
          {editing && (
            <div className="space-y-4 py-4">
              <p className="text-sm font-bold flex items-center gap-2"><Building className="w-4 h-4 text-muted-foreground" />{editing.title}</p>
              <div className="space-y-2"><label className="text-sm font-medium">Status</label>
                <select className={SELECT} value={editing.status} onChange={e => setEditing({ ...editing, status: e.target.value })}>
                  {["OPEN", "ASSIGNED", "IN_PROGRESS", "ON_HOLD", "COMPLETED", "CANCELLED"].map(s => <option key={s} value={s}>{s.replace("_", " ")}</option>)}
                </select></div>
              <div className="space-y-2"><label className="text-sm font-medium">Priority</label>
                <select className={SELECT} value={editing.priority} onChange={e => setEditing({ ...editing, priority: e.target.value })}>
                  {["LOW", "MEDIUM", "HIGH", "URGENT"].map(p => <option key={p} value={p}>{p}</option>)}
                </select></div>
              <div className="space-y-2"><label className="text-sm font-medium">Assign technician</label>
                <select className={SELECT} value={editing.assignee?.id ?? ""} onChange={e => setEditing({ ...editing, assignee: e.target.value ? { id: e.target.value, name: techs.find(t => t.id === e.target.value)?.name ?? null, displayId: null } : null })}>
                  <option value="">— Unassigned —</option>{techs.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select></div>
            </div>
          )}
          <DialogFooter>
            <Button variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
            <Button onClick={saveEdit} disabled={saving}>{saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function KpiTile({ icon, label, value, tone }: { icon: React.ReactNode; label: string; value: number; tone: string }) {
  return (
    <Card className="p-5 flex items-center gap-4 border-border/50 shadow-sm rounded-2xl">
      <div className={`w-12 h-12 rounded-full flex items-center justify-center ${tone}`}>{icon}</div>
      <div><p className="text-sm font-medium text-muted-foreground">{label}</p><p className="text-2xl font-bold">{value}</p></div>
    </Card>
  );
}
