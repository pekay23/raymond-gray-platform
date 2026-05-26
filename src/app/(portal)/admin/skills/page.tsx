"use client";

import { useEffect, useState } from "react";
import { Plus, Loader2, Trash2, Wrench } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/portal/PageHeader";
import { SectionCard } from "@/components/portal/SectionCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface Skill { id: string; name: string; color: string | null; _count: { users: number }; }
interface Tech { id: string; name: string | null; specialty: string | null; skills: { id: string; name: string; color: string | null }[]; }

const SWATCHES = ["#025575", "#C95B55", "#1B314C", "#2A7A8A", "#5F7081", "#B14A44"];

export default function AdminSkillsPage() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [techs, setTechs] = useState<Tech[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [color, setColor] = useState(SWATCHES[0]);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const [s, t] = await Promise.all([fetch("/api/admin/skills"), fetch("/api/admin/technicians")]);
    if (s.ok) setSkills(await s.json());
    if (t.ok) setTechs(await t.json());
    setLoading(false);
  };
  useEffect(() => { 
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load(); 
  }, []);

  const createSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    const res = await fetch("/api/admin/skills", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim(), color }),
    });
    setSaving(false);
    if (res.ok) { setName(""); load(); toast.success("Category added"); }
    else toast.error((await res.json().catch(() => ({}))).error || "Failed to add category");
  };

  const deleteSkill = async (id: string) => {
    const res = await fetch(`/api/admin/skills/${id}`, { method: "DELETE" });
    if (res.ok) { load(); toast.success("Category removed"); } else toast.error("Failed to remove");
  };

  const toggleTechSkill = async (tech: Tech, skillId: string) => {
    const has = tech.skills.some((s) => s.id === skillId);
    const skillIds = has ? tech.skills.filter((s) => s.id !== skillId).map((s) => s.id) : [...tech.skills.map((s) => s.id), skillId];
    // optimistic
    setTechs((prev) => prev.map((t) => t.id === tech.id ? { ...t, skills: skills.filter((s) => skillIds.includes(s.id)) } : t));
    const res = await fetch(`/api/admin/technicians/${tech.id}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ skillIds }),
    });
    if (!res.ok) { toast.error("Failed to update technician"); load(); }
  };

  return (
    <div className="space-y-6 pb-12">
      <PageHeader title="Skill Categories" subtitle="Group technicians by trade (electrical, mechanical, HVAC…) so the right person gets dispatched." />

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 lg:col-span-4">
          <SectionCard title="Categories" description="Create the trades your team covers">
            <form onSubmit={createSkill} className="space-y-3">
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Electrical" className="h-11 rounded-xl" />
              <div className="flex items-center gap-2">
                {SWATCHES.map((c) => (
                  <button key={c} type="button" onClick={() => setColor(c)} aria-label={`Colour ${c}`}
                    className={`h-7 w-7 rounded-full border-2 transition-transform ${color === c ? "scale-110 border-foreground" : "border-transparent"}`}
                    style={{ backgroundColor: c }} />
                ))}
                <Button type="submit" disabled={saving} size="sm" className="ml-auto gap-1.5 rounded-lg font-bold">
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Plus className="h-3.5 w-3.5" /> Add</>}
                </Button>
              </div>
            </form>

            <div className="mt-5 space-y-2">
              {loading ? <Loader2 className="mx-auto h-6 w-6 animate-spin text-primary/40" /> : skills.length === 0 ? (
                <p className="py-4 text-center text-sm text-muted-foreground">No categories yet.</p>
              ) : skills.map((s) => (
                <div key={s.id} className="flex items-center justify-between rounded-xl border border-border bg-muted/30 px-3 py-2">
                  <span className="flex items-center gap-2 text-sm font-bold text-foreground">
                    <span className="h-3 w-3 rounded-full" style={{ backgroundColor: s.color ?? "#5F7081" }} /> {s.name}
                  </span>
                  <span className="flex items-center gap-3">
                    <span className="text-[11px] text-muted-foreground">{s._count.users} tech{s._count.users !== 1 ? "s" : ""}</span>
                    <button onClick={() => deleteSkill(s.id)} className="text-muted-foreground hover:text-destructive" aria-label="Delete category"><Trash2 className="h-3.5 w-3.5" /></button>
                  </span>
                </div>
              ))}
            </div>
          </SectionCard>
        </div>

        <div className="col-span-12 lg:col-span-8">
          <SectionCard title="Technicians" description="Tap a category to tag or untag a technician">
            {loading ? <Loader2 className="mx-auto h-6 w-6 animate-spin text-primary/40" /> : techs.length === 0 ? (
              <p className="py-4 text-center text-sm text-muted-foreground">No technicians found.</p>
            ) : (
              <div className="space-y-4">
                {techs.map((t) => (
                  <div key={t.id} className="rounded-xl border border-border p-4">
                    <div className="mb-2 flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary"><Wrench className="h-4 w-4" /></div>
                      <div>
                        <p className="text-sm font-bold text-foreground">{t.name ?? "Technician"}</p>
                        <p className="text-[11px] text-muted-foreground">{t.skills.length} categor{t.skills.length === 1 ? "y" : "ies"}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {skills.map((s) => {
                        const active = t.skills.some((x) => x.id === s.id);
                        return (
                          <button key={s.id} onClick={() => toggleTechSkill(t, s.id)}
                            className={`rounded-full border px-2.5 py-1 text-[11px] font-bold transition-colors ${active ? "text-white" : "border-border bg-muted/40 text-muted-foreground hover:border-primary/40"}`}
                            style={active ? { backgroundColor: s.color ?? "#025575", borderColor: s.color ?? "#025575" } : undefined}>
                            {s.name}
                          </button>
                        );
                      })}
                      {skills.length === 0 && <span className="text-[11px] text-muted-foreground">Create a category first.</span>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
