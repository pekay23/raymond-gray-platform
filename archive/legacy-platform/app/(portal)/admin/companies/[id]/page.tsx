"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  MapPin, HardDrive, Users as UsersIcon, ClipboardList, Plus, Loader2,
  ArrowLeft, Mail, Phone, X, Upload,
} from "lucide-react";
import { toast } from "sonner";
import { useUpload } from "@/hooks/useUpload";
import { PageHeader } from "@/components/portal/PageHeader";
import { KpiCard } from "@/components/portal/KpiCard";
import { SectionCard } from "@/components/portal/SectionCard";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

interface Facility { id: string; name: string; type: string | null; city: string | null; address: string | null; _count: { equipment: number; tasks: number }; }
interface Equipment { id: string; name: string; category: string | null; status: string; assetTag: string | null; facilityId: string | null; }
interface Member { id: string; name: string | null; email: string | null; role: string; status: string; }
interface Task { id: string; ref: string; title: string; status: string; priority: string; assignee: { name: string | null } | null; facility: { name: string } | null; }
interface Company {
  id: string; name: string; slug: string; industry: string | null; status: string;
  email: string | null; phone: string | null; address: string | null; notes: string | null;
  logoUrl: string | null;
  facilities: Facility[]; equipment: Equipment[]; members: Member[]; tasks: Task[];
  _count: { facilities: number; equipment: number; members: number; tasks: number };
}

const EQUIP_STATUS: Record<string, string> = {
  OPERATIONAL: "bg-success/10 text-success border-success/30",
  NEEDS_ATTENTION: "bg-warning/10 text-warning border-warning/30",
  DOWN: "bg-destructive/10 text-destructive border-destructive/30",
  RETIRED: "bg-muted text-muted-foreground border-border",
};

export default function CompanyProfilePage() {
  const { id } = useParams<{ id: string }>();
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [facDialog, setFacDialog] = useState(false);
  const [eqDialog, setEqDialog] = useState(false);
  const [facForm, setFacForm] = useState({ name: "", type: "", city: "", address: "" });
  const [eqForm, setEqForm] = useState({ name: "", category: "", facilityId: "", assetTag: "", serial: "", status: "OPERATIONAL" });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/admin/companies/${id}`);
      if (res.ok) setCompany(await res.json());
    } catch { /* ignore */ }
    setLoading(false);
  }, [id]);

  useEffect(() => {
    const timer = setTimeout(() => load(), 0);
    return () => clearTimeout(timer);
  }, [load]);

  const { upload: uploadLogo, uploading: logoUploading } = useUpload("company-logos", id);
  const onLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadLogo(file);
    if (!url) return;
    const res = await fetch(`/api/admin/companies/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ logoUrl: url }),
    });
    if (res.ok) { toast.success("Logo updated"); load(); }
    else toast.error("Failed to save logo");
  };

  const addFacility = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await fetch("/api/admin/facilities", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...facForm, companyId: id }),
    });
    setSaving(false);
    if (res.ok) { setFacDialog(false); setFacForm({ name: "", type: "", city: "", address: "" }); load(); toast.success("Facility added"); }
    else toast.error("Failed to add facility");
  };

  const addEquipment = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await fetch("/api/admin/equipment", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...eqForm, companyId: id, facilityId: eqForm.facilityId || null }),
    });
    setSaving(false);
    if (res.ok) { setEqDialog(false); setEqForm({ name: "", category: "", facilityId: "", assetTag: "", serial: "", status: "OPERATIONAL" }); load(); toast.success("Asset added"); }
    else toast.error("Failed to add asset");
  };

  if (loading) return <div className="p-16 text-center"><Loader2 className="mx-auto h-7 w-7 animate-spin text-primary/40" /></div>;
  if (!company) return (
    <div className="p-16 text-center">
      <p className="text-sm text-muted-foreground">Company not found.</p>
      <Link href="/admin/companies" className="mt-3 inline-block text-sm font-bold text-primary hover:underline">← Back to companies</Link>
    </div>
  );

  const facilityName = (fid: string | null) => company.facilities.find((f) => f.id === fid)?.name ?? "Unassigned";
  const openTasks = company.tasks.filter((t) => !["COMPLETED", "CANCELLED"].includes(t.status)).length;

  return (
    <div className="space-y-6 pb-12">
      <Link href="/admin/companies" className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-primary">
        <ArrowLeft className="h-3.5 w-3.5" /> Companies
      </Link>

      <div className="flex items-center gap-4">
        <label className="group relative h-16 w-16 shrink-0 cursor-pointer overflow-hidden rounded-2xl border border-border bg-muted" aria-label="Upload company logo">
          <input type="file" accept="image/*" className="hidden" disabled={logoUploading} onChange={onLogoChange} />
          {company.logoUrl ? (
            <Image src={company.logoUrl} alt={company.name} width={64} height={64} className="h-full w-full object-cover" />
          ) : (
            <span className="flex h-full w-full items-center justify-center text-lg font-bold text-primary">{company.name[0]?.toUpperCase()}</span>
          )}
          <span className="absolute inset-0 flex items-center justify-center bg-foreground/50 text-background opacity-0 transition-opacity group-hover:opacity-100">
            {logoUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          </span>
        </label>
        <div className="flex-1 min-w-0">
      <PageHeader title={company.name} subtitle={[company.industry, company.address].filter(Boolean).join(" · ") || "Corporate client"}>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          {company.email && <a href={`mailto:${company.email}`} className="inline-flex items-center gap-1.5 hover:text-primary"><Mail className="h-3.5 w-3.5" />{company.email}</a>}
          {company.phone && <span className="inline-flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" />{company.phone}</span>}
        </div>
      </PageHeader>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiCard label="Facilities" value={company._count.facilities} icon={MapPin} tone="info" />
        <KpiCard label="Assets" value={company._count.equipment} icon={HardDrive} tone="warning" />
        <KpiCard label="People" value={company._count.members} icon={UsersIcon} tone="accent" />
        <KpiCard label="Open work" value={openTasks} icon={ClipboardList} tone="danger" />
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 space-y-6 lg:col-span-7">
          <SectionCard title="Facilities" description="Sites managed for this company" bodyClassName="p-0"
            action={undefined}>
            <div className="flex justify-end border-b border-border/60 px-5 py-3">
              <Button size="sm" variant="outline" onClick={() => setFacDialog(true)} className="gap-1.5 rounded-lg"><Plus className="h-3.5 w-3.5" /> Add facility</Button>
            </div>
            {company.facilities.length === 0 ? (
              <p className="p-6 text-center text-sm text-muted-foreground">No facilities yet.</p>
            ) : (
              <div className="divide-y divide-border/60">
                {company.facilities.map((f) => (
                  <div key={f.id} className="flex items-center justify-between px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-info/20 bg-info/10 text-info"><MapPin className="h-4 w-4" /></div>
                      <div>
                        <p className="text-sm font-bold text-foreground">{f.name}</p>
                        <p className="text-xs text-muted-foreground">{[f.type, f.city].filter(Boolean).join(" · ") || "—"}</p>
                      </div>
                    </div>
                    <span className="text-[11px] text-muted-foreground">{f._count.equipment} assets · {f._count.tasks} jobs</span>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>

          <SectionCard title="Asset register" description="Equipment across this company's sites" bodyClassName="p-0">
            <div className="flex justify-end border-b border-border/60 px-5 py-3">
              <Button size="sm" variant="outline" onClick={() => setEqDialog(true)} className="gap-1.5 rounded-lg"><Plus className="h-3.5 w-3.5" /> Add asset</Button>
            </div>
            {company.equipment.length === 0 ? (
              <p className="p-6 text-center text-sm text-muted-foreground">No assets yet.</p>
            ) : (
              <div className="divide-y divide-border/60">
                {company.equipment.map((eq) => (
                  <div key={eq.id} className="flex items-center justify-between px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-warning/20 bg-warning/10 text-warning"><HardDrive className="h-4 w-4" /></div>
                      <div>
                        <p className="text-sm font-bold text-foreground">{eq.name}</p>
                        <p className="text-xs text-muted-foreground">{[eq.category, eq.assetTag, facilityName(eq.facilityId)].filter(Boolean).join(" · ")}</p>
                      </div>
                    </div>
                    <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${EQUIP_STATUS[eq.status] ?? EQUIP_STATUS.RETIRED}`}>{eq.status.replace("_", " ")}</span>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </div>

        <div className="col-span-12 space-y-6 lg:col-span-5">
          <SectionCard title="People" description="Client users linked to this company" bodyClassName="p-0">
            {company.members.length === 0 ? (
              <p className="p-6 text-center text-sm text-muted-foreground">No linked users. Assign a company on the user&apos;s record.</p>
            ) : (
              <div className="divide-y divide-border/60">
                {company.members.map((m) => (
                  <div key={m.id} className="flex items-center justify-between px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-muted text-xs font-bold">{(m.name || m.email || "?")[0]?.toUpperCase()}</div>
                      <div>
                        <p className="text-sm font-bold text-foreground">{m.name || "—"}</p>
                        <p className="text-xs text-muted-foreground">{m.email}</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{m.role}</span>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>

          <SectionCard title="Recent work orders" action={{ label: "All work", href: "/admin/tasks" }} bodyClassName="p-0">
            {company.tasks.length === 0 ? (
              <p className="p-6 text-center text-sm text-muted-foreground">No work orders yet.</p>
            ) : (
              <div className="divide-y divide-border/60">
                {company.tasks.slice(0, 8).map((t) => (
                  <div key={t.id} className="flex items-center justify-between px-5 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-foreground">{t.title}</p>
                      <p className="font-mono text-[11px] text-muted-foreground">{t.ref} · {t.assignee?.name ?? "Unassigned"}</p>
                    </div>
                    <span className="shrink-0 rounded-full border border-border px-2 py-0.5 text-[10px] font-bold text-muted-foreground">{t.status.replace("_", " ")}</span>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </div>
      </div>

      {/* Add facility */}
      <Dialog open={facDialog} onOpenChange={setFacDialog}>
        <DialogContent aria-describedby={undefined} className="sm:max-w-md rounded-2xl" showCloseButton={false}>
          <DialogHeader className="flex-row items-center justify-between">
            <DialogTitle className="flex items-center gap-2 text-lg font-bold"><MapPin className="h-5 w-5 text-info" /> Add facility</DialogTitle>
            <Button variant="ghost" size="icon" onClick={() => setFacDialog(false)} className="rounded-xl" aria-label="Close"><X className="h-4 w-4" /></Button>
          </DialogHeader>
          <form onSubmit={addFacility} className="space-y-4">
            <div><Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Name</Label>
              <Input required value={facForm.name} onChange={(e) => setFacForm({ ...facForm, name: e.target.value })} className="mt-1 h-11 rounded-xl" placeholder="Head Office Tower" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Type</Label>
                <Input value={facForm.type} onChange={(e) => setFacForm({ ...facForm, type: e.target.value })} className="mt-1 h-11 rounded-xl" placeholder="Office" /></div>
              <div><Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">City</Label>
                <Input value={facForm.city} onChange={(e) => setFacForm({ ...facForm, city: e.target.value })} className="mt-1 h-11 rounded-xl" placeholder="Accra" /></div>
            </div>
            <div><Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Address</Label>
              <Input value={facForm.address} onChange={(e) => setFacForm({ ...facForm, address: e.target.value })} className="mt-1 h-11 rounded-xl" /></div>
            <DialogFooter className="gap-2">
              <Button type="button" variant="outline" onClick={() => setFacDialog(false)} className="rounded-xl">Cancel</Button>
              <Button type="submit" disabled={saving} className="rounded-xl font-bold">{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Add facility"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add equipment */}
      <Dialog open={eqDialog} onOpenChange={setEqDialog}>
        <DialogContent aria-describedby={undefined} className="sm:max-w-md rounded-2xl" showCloseButton={false}>
          <DialogHeader className="flex-row items-center justify-between">
            <DialogTitle className="flex items-center gap-2 text-lg font-bold"><HardDrive className="h-5 w-5 text-warning" /> Add asset</DialogTitle>
            <Button variant="ghost" size="icon" onClick={() => setEqDialog(false)} className="rounded-xl" aria-label="Close"><X className="h-4 w-4" /></Button>
          </DialogHeader>
          <form onSubmit={addEquipment} className="space-y-4">
            <div><Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Asset name</Label>
              <Input required value={eqForm.name} onChange={(e) => setEqForm({ ...eqForm, name: e.target.value })} className="mt-1 h-11 rounded-xl" placeholder="Chiller Unit 1" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Category</Label>
                <Input value={eqForm.category} onChange={(e) => setEqForm({ ...eqForm, category: e.target.value })} className="mt-1 h-11 rounded-xl" placeholder="HVAC" /></div>
              <div><Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Status</Label>
                <select value={eqForm.status} onChange={(e) => setEqForm({ ...eqForm, status: e.target.value })} className="mt-1 h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/20">
                  <option value="OPERATIONAL">Operational</option>
                  <option value="NEEDS_ATTENTION">Needs attention</option>
                  <option value="DOWN">Down</option>
                  <option value="RETIRED">Retired</option>
                </select></div>
            </div>
            <div><Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Facility</Label>
              <select value={eqForm.facilityId} onChange={(e) => setEqForm({ ...eqForm, facilityId: e.target.value })} className="mt-1 h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/20">
                <option value="">— Unassigned —</option>
                {company.facilities.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Asset tag</Label>
                <Input value={eqForm.assetTag} onChange={(e) => setEqForm({ ...eqForm, assetTag: e.target.value })} className="mt-1 h-11 rounded-xl" placeholder="RG-0001" /></div>
              <div><Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Serial</Label>
                <Input value={eqForm.serial} onChange={(e) => setEqForm({ ...eqForm, serial: e.target.value })} className="mt-1 h-11 rounded-xl" /></div>
            </div>
            <DialogFooter className="gap-2">
              <Button type="button" variant="outline" onClick={() => setEqDialog(false)} className="rounded-xl">Cancel</Button>
              <Button type="submit" disabled={saving} className="rounded-xl font-bold">{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Add asset"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
