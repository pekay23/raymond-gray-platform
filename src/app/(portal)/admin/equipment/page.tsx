"use client";

import { useEffect, useState, useRef } from "react";
import { HardDrive, Plus, Loader2, Search, X, Trash2, Download, Grid } from "lucide-react";
import { toast } from "sonner";
import { QRCodeSVG } from "qrcode.react";
import { PageHeader } from "@/components/portal/PageHeader";
import { KpiCard } from "@/components/portal/KpiCard";
import { SectionCard } from "@/components/portal/SectionCard";
import { Pagination } from "@/components/portal/Pagination";
import { ListLoadingBar } from "@/components/portal/ListLoadingBar";
import { usePaginatedList } from "@/hooks/usePaginatedList";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";

interface Equipment {
  id: string; name: string; category: string | null; status: string; assetTag: string | null;
  company: { id: string; name: string } | null; facility: { id: string; name: string } | null;
  condition: string | null; lastPmDate: string | null;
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
const PAGE_SIZE = 12;

export default function AdminEquipmentPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [qrModal, setQrModal] = useState<Equipment | null>(null);
  const qrRef = useRef<SVGSVGElement>(null);

  const { data: equipment, total, totalPages, loading, refetch, meta } = usePaginatedList<Equipment>(
    "/api/admin/equipment",
    { page, limit: PAGE_SIZE, q: search, status: statusFilter || undefined }
  );

  // Form dropdown data — loaded once
  useEffect(() => {
    (async () => {
      const [c, f] = await Promise.all([fetch("/api/admin/companies"), fetch("/api/admin/facilities")]);
      if (c.ok) setCompanies(await c.json());
      if (f.ok) setFacilities(await f.json());
    })();
  }, []);

  const create = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setSaving(true);
    const res = await fetch("/api/admin/equipment", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, companyId: form.companyId || null, facilityId: form.facilityId || null }),
    });
    setSaving(false);
    if (res.ok) { setShowForm(false); setForm(EMPTY); refetch(); toast.success("Asset added"); }
    else toast.error("Failed to add asset");
  };

  const remove = async (id: string) => {
    const res = await fetch(`/api/admin/equipment/${id}`, { method: "DELETE" });
    if (res.ok) { refetch(); toast.success("Asset removed"); } else toast.error("Failed to remove");
  };

  const formFacilities = form.companyId ? facilities.filter((f) => f.company?.id === form.companyId) : facilities;
  const counts = (meta.counts as Record<string, number> | undefined) ?? {};
  const kpi = {
    total: counts.total ?? total,
    operational: counts.OPERATIONAL ?? 0,
    attention: counts.NEEDS_ATTENTION ?? 0,
    down: counts.DOWN ?? 0,
  };

  const downloadQr = () => {
    if (!qrRef.current) return;
    const svg = qrRef.current;
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();
    img.onload = () => {
      canvas.width = svg.width.baseVal.value;
      canvas.height = svg.height.baseVal.value;
      ctx?.drawImage(img, 0, 0);
      const a = document.createElement("a");
      a.download = `QR_${qrModal?.assetTag || qrModal?.id}.png`;
      a.href = canvas.toDataURL("image/png");
      a.click();
    };
    img.src = "data:image/svg+xml;base64," + btoa(svgData);
  };

  return (
    <div className="space-y-6 pb-12">
      <PageHeader title="Asset Register" subtitle="Every piece of equipment across your managed facilities.">
        <Button onClick={() => setShowForm(true)} className="gap-2 rounded-xl font-bold"><Plus className="h-4 w-4" /> Add asset</Button>
      </PageHeader>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiCard label="Total assets" value={kpi.total} icon={HardDrive} tone="accent" />
        <KpiCard label="Operational" value={kpi.operational} icon={HardDrive} tone="success" />
        <KpiCard label="Needs attention" value={kpi.attention} icon={HardDrive} tone="warning" />
        <KpiCard label="Down" value={kpi.down} icon={HardDrive} tone="danger" />
      </div>

      <div className="space-y-4">
        <div className="flex gap-2 overflow-x-auto md:flex-wrap md:overflow-visible pb-2 -mb-2 md:pb-0 md:mb-0 no-scrollbar">
          {[
            { value: "", label: "All Assets" },
            { value: "OPERATIONAL", label: "Operational" },
            { value: "NEEDS_ATTENTION", label: "Needs attention" },
            { value: "DOWN", label: "Down" },
            { value: "RETIRED", label: "Retired" }
          ].map((tab) => (
            <Button
              key={tab.value}
              variant={statusFilter === tab.value ? "default" : "ghost"}
              onClick={() => { setStatusFilter(tab.value); setPage(1); }}
              className={`rounded-full px-5 whitespace-nowrap font-bold transition-all ${
                statusFilter === tab.value
                  ? 'shadow-md shadow-primary/20'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
            >
              {tab.label}
            </Button>
          ))}
        </div>

        <SectionCard className="relative" bodyClassName="p-0">
          <ListLoadingBar active={loading} />
          <div className="flex flex-wrap items-center gap-3 border-b border-border/60 px-5 py-4">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/60" />
              <Input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search assets..." className="h-10 rounded-xl pl-10" />
            </div>
          </div>

        {loading && equipment.length === 0 ? (
          <div className="p-16 text-center"><Loader2 className="mx-auto h-7 w-7 animate-spin text-primary/40" /></div>
        ) : equipment.length === 0 ? (
          <div className="p-16 text-center"><HardDrive className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" /><p className="text-sm text-muted-foreground">No assets found.</p></div>
        ) : (
          <>
          <div className="hidden overflow-x-auto md:block">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-5">Asset</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Company</TableHead>
                  <TableHead>Facility</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Condition</TableHead>
                  <TableHead>Last PM</TableHead>
                  <TableHead className="pr-5" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {equipment.map((e) => (
                  <TableRow key={e.id}>
                    <TableCell className="pl-5">
                      <p className="text-sm font-bold text-foreground">{e.name}</p>
                      {e.assetTag && <p className="font-mono text-[11px] text-muted-foreground">{e.assetTag}</p>}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{e.category || "—"}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{e.company?.name || "—"}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{e.facility?.name || "—"}</TableCell>
                    <TableCell><span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${STATUS_STYLE[e.status] ?? STATUS_STYLE.RETIRED}`}>{e.status.replace("_", " ")}</span></TableCell>
                    <TableCell>
                      {e.condition ? (
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${e.condition === 'Good' ? 'bg-success/10 text-success border-success/30' : e.condition === 'Fair' ? 'bg-warning/10 text-warning border-warning/30' : e.condition === 'Poor' ? 'bg-destructive/10 text-destructive border-destructive/30' : 'bg-muted text-muted-foreground border-border'}`}>{e.condition}</span>
                      ) : "—"}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{e.lastPmDate ? new Date(e.lastPmDate).toLocaleDateString() : "—"}</TableCell>
                    <TableCell className="pr-5 text-right">
                      <div className="flex justify-end gap-1">
                        <button onClick={() => setQrModal(e)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-primary/10 hover:text-primary" aria-label="View QR Code"><Grid className="h-3.5 w-3.5" /></button>
                        <button onClick={() => remove(e.id)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive" aria-label="Remove asset"><Trash2 className="h-3.5 w-3.5" /></button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile card list */}
          <div className="space-y-3 md:hidden">
            {equipment.map((e) => (
              <div key={e.id} className="rounded-2xl border border-border bg-card p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-foreground">{e.name}</p>
                    {e.assetTag && <p className="truncate font-mono text-[11px] text-muted-foreground">{e.assetTag}</p>}
                  </div>
                  <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold ${STATUS_STYLE[e.status] ?? STATUS_STYLE.RETIRED}`}>{e.status.replace("_", " ")}</span>
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
                  <div><dt className="text-[10px] uppercase text-muted-foreground">Category</dt><dd className="truncate font-medium text-foreground">{e.category || "—"}</dd></div>
                  <div><dt className="text-[10px] uppercase text-muted-foreground">Company</dt><dd className="truncate font-medium text-foreground">{e.company?.name || "—"}</dd></div>
                  <div><dt className="text-[10px] uppercase text-muted-foreground">Facility</dt><dd className="truncate font-medium text-foreground">{e.facility?.name || "—"}</dd></div>
                  <div><dt className="text-[10px] uppercase text-muted-foreground">Condition</dt><dd className="truncate font-medium text-foreground">
                    {e.condition ? (
                      <span className={`inline-flex rounded-full border px-2 py-0.5 text-[9px] font-bold ${e.condition === 'Good' ? 'bg-success/10 text-success border-success/30' : e.condition === 'Fair' ? 'bg-warning/10 text-warning border-warning/30' : e.condition === 'Poor' ? 'bg-destructive/10 text-destructive border-destructive/30' : 'bg-muted text-muted-foreground border-border'}`}>{e.condition}</span>
                    ) : "—"}
                  </dd></div>
                  <div><dt className="text-[10px] uppercase text-muted-foreground">Last PM</dt><dd className="truncate font-medium text-foreground">{e.lastPmDate ? new Date(e.lastPmDate).toLocaleDateString() : "—"}</dd></div>
                </dl>
                <div className="mt-3 flex items-center justify-end gap-2">
                  <Button variant="outline" size="sm" onClick={() => setQrModal(e)} className="rounded-lg gap-1.5"><Grid className="h-3.5 w-3.5" /> QR</Button>
                  <Button variant="ghost" size="sm" onClick={() => remove(e.id)} className="rounded-lg text-destructive hover:bg-destructive/10" aria-label="Remove asset"><Trash2 className="h-4 w-4" /></Button>
                </div>
              </div>
            ))}
          </div>

          <Pagination page={page} totalPages={totalPages} total={total} pageSize={PAGE_SIZE} onPageChange={setPage} />
          </>
        )}
      </SectionCard>
      </div>

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent aria-describedby={undefined} className="sm:max-w-md rounded-2xl" showCloseButton={false}>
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

      <Dialog open={!!qrModal} onOpenChange={(open) => !open && setQrModal(null)}>
        <DialogContent aria-describedby={undefined} className="sm:max-w-xs rounded-3xl" showCloseButton={false}>
          <DialogHeader className="flex-row items-center justify-between">
            <DialogTitle className="flex items-center gap-2 text-lg font-bold"><Grid className="h-5 w-5 text-primary" /> Asset QR</DialogTitle>
            <Button variant="ghost" size="icon" onClick={() => setQrModal(null)} className="rounded-xl"><X className="h-4 w-4" /></Button>
          </DialogHeader>
          {qrModal && (
            <div className="flex flex-col items-center justify-center space-y-6 py-6">
              <div className="rounded-2xl border-4 border-white bg-white p-4 shadow-xl">
                <QRCodeSVG
                  ref={qrRef}
                  value={`${window.location.origin}/portal/equipment/${qrModal.id}`}
                  size={200}
                  level="H"
                  includeMargin={false}
                  imageSettings={{
                    src: "/images/favicon/android-chrome-192x192.png",
                    x: undefined,
                    y: undefined,
                    height: 48,
                    width: 48,
                    excavate: true,
                  }}
                />
              </div>
              <div className="text-center">
                <p className="font-bold text-foreground">{qrModal.name}</p>
                <p className="font-mono text-sm text-muted-foreground">{qrModal.assetTag || "No Asset Tag"}</p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button onClick={downloadQr} className="w-full gap-2 rounded-xl font-bold">
              <Download className="h-4 w-4" /> Download QR Image
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
