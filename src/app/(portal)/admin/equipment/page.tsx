"use client";

import { useEffect, useState } from "react";
import { HardDrive, Plus, Loader2, Search, X, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/portal/PageHeader";
import { KpiCard } from "@/components/portal/KpiCard";
import { SectionCard } from "@/components/portal/SectionCard";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";

interface Equipment {
  id: string; name: string; category: string | null; status: string; assetTag: string | null;
  company: { id: string; name: string } | null; facility: { id: string; name: string } | null;
}
interface Company { id: string; name: string; }
interface Facility { id: string; name: string; company: { id: string } | null; }

const STATUS_STYLE: Record<string, string> = {
  OPERATIONAL: "bg-success/10 text-success border-success/30",
  NEEDS_ATTENTION: "bg-warning/10 text-warning border-warning/30",
  DOWN: "bg-destructive/10 text-destructive border-destructive/30",
  RETIRED: "bg-muted text-muted-foreground border-border",
};
const EMPTY = { name: "", category: "", status: "OPERATIONAL", companyId: "", facilityId: "", assetTag: "", serial: "" };

export default function AdminEquipmentPage() {
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const [e, c, f] = await Promise.all([fetch("/api/admin/equipment"), fetch("/api/admin/companies"), fetch("/api/admin/facilities")]);
    if (e.ok) setEquipment(await e.json());
    if (c.ok) setCompanies(await c.json());
    if (f.ok) setFacilities(await f.json());
    setLoading(false);
  };
  useEffect(() => { 
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load(); 
  }, []);

  const create = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setSaving(true);
    const res = await fetch("/api/admin/equipment", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, companyId: form.companyId || null, facilityId: form.facilityId || null }),
    });
    setSaving(false);
    if (res.ok) { setShowForm(false); setForm(EMPTY); load(); toast.success("Asset added"); }
    else toast.error("Failed to add asset");
  };

  const remove = async (id: string) => {
    const res = await fetch(`/api/admin/equipment/${id}`, { method: "DELETE" });
    if (res.ok) { load(); toast.success("Asset removed"); } else toast.error("Failed to remove");
  };

  const filtered = equipment.filter((e) => {
    const matchesText = [e.name, e.category, e.assetTag, e.company?.name, e.facility?.name].filter(Boolean).join(" ").toLowerCase().includes(search.toLowerCase());
    return matchesText && (!statusFilter || e.status === statusFilter);
  });
  const formFacilities = form.companyId ? facilities.filter((f) => f.company?.id === form.companyId) : facilities;
  const counts = {
    total: equipment.length,
    attention: equipment.filter((e) => e.status === "NEEDS_ATTENTION").length,
    down: equipment.filter((e) => e.status === "DOWN").length,
    operational: equipment.filter((e) => e.status === "OPERATIONAL").length,
  };

  return (
    <div className="space-y-6 pb-12">
      <PageHeader title="Asset Register" subtitle="Every piece of equipment across your managed facilities.">
        <Button onClick={() => setShowForm(true)} className="gap-2 rounded-xl font-bold"><Plus className="h-4 w-4" /> Add asset</Button>
      </PageHeader>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiCard label="Total assets" value={counts.total} icon={HardDrive} tone="accent" />
        <KpiCard label="Operational" value={counts.operational} icon={HardDrive} tone="success" />
        <KpiCard label="Needs attention" value={counts.attention} icon={HardDrive} tone="warning" />
        <KpiCard label="Down" value={counts.down} icon={HardDrive} tone="danger" />
      </div>

      <SectionCard bodyClassName="p-0">
        <div className="flex flex-wrap items-center gap-3 border-b border-border/60 px-5 py-4">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/60" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search assets..." className="h-10 rounded-xl pl-10" />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-10 rounded-xl border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/20">
            <option value="">All statuses</option>
            <option value="OPERATIONAL">Operational</option>
            <option value="NEEDS_ATTENTION">Needs attention</option>
            <option value="DOWN">Down</option>
            <option value="RETIRED">Retired</option>
          </select>
        </div>

        {loading ? (
          <div className="p-16 text-center"><Loader2 className="mx-auto h-7 w-7 animate-spin text-primary/40" /></div>
        ) : filtered.length === 0 ? (
          <div className="p-16 text-center"><HardDrive className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" /><p className="text-sm text-muted-foreground">No assets found.</p></div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-5">Asset</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Company</TableHead>
                  <TableHead>Facility</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="pr-5" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((e) => (
                  <TableRow key={e.id}>
                    <TableCell className="pl-5">
                      <p className="text-sm font-bold text-foreground">{e.name}</p>
                      {e.assetTag && <p className="font-mono text-[11px] text-muted-foreground">{e.assetTag}</p>}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{e.category || "—"}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{e.company?.name || "—"}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{e.facility?.name || "—"}</TableCell>
                    <TableCell><span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${STATUS_STYLE[e.status] ?? STATUS_STYLE.RETIRED}`}>{e.status.replace("_", " ")}</span></TableCell>
                    <TableCell className="pr-5 text-right">
                      <button onClick={() => remove(e.id)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive" aria-label="Remove asset"><Trash2 className="h-3.5 w-3.5" /></button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </SectionCard>

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="sm:max-w-md rounded-2xl" showCloseButton={false}>
          <DialogHeader className="flex-row items-center justify-between">
            <DialogTitle className="flex items-center gap-2 text-lg font-bold"><HardDrive className="h-5 w-5 text-primary" /> Add asset</DialogTitle>
            <Button variant="ghost" size="icon" onClick={() => setShowForm(false)} className="rounded-xl"><X className="h-4 w-4" /></Button>
          </DialogHeader>
          <form onSubmit={create} className="space-y-4">
            <div><Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Asset name</Label>
              <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1 h-11 rounded-xl" placeholder="Generator 250kVA" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Category</Label>
                <Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="mt-1 h-11 rounded-xl" placeholder="Generator" /></div>
              <div><Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Status</Label>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="mt-1 h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/20">
                  <option value="OPERATIONAL">Operational</option><option value="NEEDS_ATTENTION">Needs attention</option><option value="DOWN">Down</option><option value="RETIRED">Retired</option>
                </select></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Company</Label>
                <select value={form.companyId} onChange={(e) => setForm({ ...form, companyId: e.target.value, facilityId: "" })} className="mt-1 h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/20">
                  <option value="">— None —</option>
                  {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select></div>
              <div><Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Facility</Label>
                <select value={form.facilityId} onChange={(e) => setForm({ ...form, facilityId: e.target.value })} className="mt-1 h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/20">
                  <option value="">—</option>
                  {formFacilities.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
                </select></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Asset tag</Label>
                <Input value={form.assetTag} onChange={(e) => setForm({ ...form, assetTag: e.target.value })} className="mt-1 h-11 rounded-xl" placeholder="RG-0001" /></div>
              <div><Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Serial</Label>
                <Input value={form.serial} onChange={(e) => setForm({ ...form, serial: e.target.value })} className="mt-1 h-11 rounded-xl" /></div>
            </div>
            <DialogFooter className="gap-2">
              <Button type="button" variant="outline" onClick={() => setShowForm(false)} className="rounded-xl">Cancel</Button>
              <Button type="submit" disabled={saving} className="rounded-xl font-bold">{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Add asset"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
