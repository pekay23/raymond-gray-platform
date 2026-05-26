"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Building, Plus, Search, Loader2, Trash2, MapPin, HardDrive, ArrowRight, X } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/portal/PageHeader";
import { KpiCard } from "@/components/portal/KpiCard";
import { SectionCard } from "@/components/portal/SectionCard";
import { ConfirmModal } from "@/components/ConfirmModal";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";

interface Company {
  id: string;
  name: string;
  slug: string;
  industry: string | null;
  status: "PROSPECT" | "ACTIVE" | "INACTIVE";
  email: string | null;
  phone: string | null;
  _count: { facilities: number; equipment: number; members: number; tasks: number };
}

const STATUS_STYLES: Record<string, string> = {
  ACTIVE: "bg-success/10 text-success border-success/30",
  PROSPECT: "bg-warning/10 text-warning border-warning/30",
  INACTIVE: "bg-muted text-muted-foreground border-border",
};

const EMPTY = { name: "", industry: "", status: "ACTIVE", email: "", phone: "", address: "" };

export default function AdminCompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const load = async () => {
    try {
      const res = await fetch("/api/admin/companies");
      if (res.ok) setCompanies(await res.json());
    } catch { /* ignore */ }
    setLoading(false);
  };

  useEffect(() => {
    const timer = setTimeout(() => load(), 0);
    return () => clearTimeout(timer);
  }, []);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await fetch("/api/admin/companies", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaving(false);
    if (res.ok) {
      setShowForm(false);
      setForm(EMPTY);
      load();
      toast.success("Company created");
    } else {
      toast.error("Failed to create company");
    }
  };

  const remove = async (id: string) => {
    const res = await fetch(`/api/admin/companies/${id}`, { method: "DELETE" });
    setDeleteTarget(null);
    if (res.ok) { load(); toast.success("Company deleted"); }
    else toast.error("Failed to delete company");
  };

  const filtered = companies.filter((c) =>
    [c.name, c.industry, c.status].filter(Boolean).join(" ").toLowerCase().includes(search.toLowerCase())
  );

  const totals = {
    companies: companies.length,
    active: companies.filter((c) => c.status === "ACTIVE").length,
    facilities: companies.reduce((s, c) => s + c._count.facilities, 0),
    equipment: companies.reduce((s, c) => s + c._count.equipment, 0),
  };

  return (
    <div className="space-y-6 pb-12">
      <PageHeader title="Companies" subtitle="Corporate clients, their sites, and assets. Individual one-off clients live under Users.">
        <Button onClick={() => setShowForm(true)} className="gap-2 rounded-xl font-bold">
          <Plus className="h-4 w-4" /> Add Company
        </Button>
      </PageHeader>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiCard label="Companies" value={totals.companies} icon={Building} tone="accent" />
        <KpiCard label="Active" value={totals.active} icon={Building} tone="success" />
        <KpiCard label="Facilities" value={totals.facilities} icon={MapPin} tone="info" />
        <KpiCard label="Assets" value={totals.equipment} icon={HardDrive} tone="warning" />
      </div>

      <SectionCard bodyClassName="p-0">
        <div className="flex items-center gap-3 border-b border-border/60 px-5 py-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground/60" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search companies..." className="h-10 rounded-xl pl-10" />
          </div>
        </div>

        {loading ? (
          <div className="p-16 text-center"><Loader2 className="mx-auto h-7 w-7 animate-spin text-primary/40" /></div>
        ) : filtered.length === 0 ? (
          <div className="p-16 text-center">
            <Building className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" />
            <p className="text-sm text-muted-foreground">{search ? "No matches." : "No companies yet — add your first corporate client."}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-5">Company</TableHead>
                  <TableHead>Industry</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-center">Sites</TableHead>
                  <TableHead className="text-center">Assets</TableHead>
                  <TableHead className="text-center">People</TableHead>
                  <TableHead className="pr-5" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((c) => (
                  <TableRow key={c.id} className="group">
                    <TableCell className="pl-5">
                      <Link href={`/admin/companies/${c.id}`} className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-xs font-bold text-primary">
                          {c.name[0]?.toUpperCase()}
                        </div>
                        <span className="font-bold text-foreground group-hover:text-primary">{c.name}</span>
                      </Link>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{c.industry || "—"}</TableCell>
                    <TableCell>
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${STATUS_STYLES[c.status]}`}>{c.status}</span>
                    </TableCell>
                    <TableCell className="text-center tabular-nums text-sm">{c._count.facilities}</TableCell>
                    <TableCell className="text-center tabular-nums text-sm">{c._count.equipment}</TableCell>
                    <TableCell className="text-center tabular-nums text-sm">{c._count.members}</TableCell>
                    <TableCell className="pr-5">
                      <div className="flex items-center justify-end gap-1">
                        <Link href={`/admin/companies/${c.id}`} className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground" aria-label="Open company">
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                        <button onClick={() => setDeleteTarget(c.id)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive" aria-label="Delete company">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <ConfirmModal
                        isOpen={deleteTarget === c.id}
                        title="Delete company"
                        message={`Remove ${c.name} and all its facilities, equipment, and links? This cannot be undone.`}
                        variant="danger"
                        confirmText="Delete"
                        onConfirm={() => remove(c.id)}
                        onCancel={() => setDeleteTarget(null)}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </SectionCard>

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="sm:max-w-lg rounded-2xl" showCloseButton={false}>
          <DialogHeader className="flex-row items-center justify-between">
            <DialogTitle className="flex items-center gap-2 text-lg font-bold"><Building className="h-5 w-5 text-primary" /> New Company</DialogTitle>
            <Button variant="ghost" size="icon" onClick={() => setShowForm(false)} className="rounded-xl"><X className="h-4 w-4" /></Button>
          </DialogHeader>
          <form onSubmit={create} className="space-y-4">
            <div>
              <Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Company name</Label>
              <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1 h-11 rounded-xl" placeholder="Acme Holdings Ltd" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Industry</Label>
                <Input value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} className="mt-1 h-11 rounded-xl" placeholder="Banking" />
              </div>
              <div>
                <Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Status</Label>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="mt-1 h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-primary/20">
                  <option value="ACTIVE">Active</option>
                  <option value="PROSPECT">Prospect</option>
                  <option value="INACTIVE">Inactive</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Email</Label>
                <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-1 h-11 rounded-xl" placeholder="ops@acme.com" />
              </div>
              <div>
                <Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Phone</Label>
                <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="mt-1 h-11 rounded-xl" placeholder="+233 ..." />
              </div>
            </div>
            <div>
              <Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Address</Label>
              <Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="mt-1 h-11 rounded-xl" placeholder="Accra, Ghana" />
            </div>
            <DialogFooter className="gap-2">
              <Button type="button" variant="outline" onClick={() => setShowForm(false)} className="rounded-xl">Cancel</Button>
              <Button type="submit" disabled={saving} className="rounded-xl font-bold">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create company"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
