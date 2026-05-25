import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { MapPin, HardDrive, ClipboardList, CheckCircle, AlertTriangle } from "lucide-react";
import { PageHeader } from "@/components/portal/PageHeader";
import { KpiCard } from "@/components/portal/KpiCard";
import { SectionCard } from "@/components/portal/SectionCard";

export default async function ClientFacilitiesPage() {
  const session = await auth();
  if (!session) redirect("/signin?callbackUrl=/client/facilities");

  const profile = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { companyId: true, company: { select: { name: true } } },
  });

  // ── Corporate client: real facilities + asset health ──
  if (profile?.companyId) {
    const facilities = await prisma.facility.findMany({
      where: { companyId: profile.companyId },
      orderBy: { name: "asc" },
      include: {
        equipment: { select: { status: true } },
        _count: { select: { tasks: true } },
      },
    });

    const totalAssets = facilities.reduce((s, f) => s + f.equipment.length, 0);
    const attention = facilities.reduce(
      (s, f) => s + f.equipment.filter((e) => e.status === "NEEDS_ATTENTION" || e.status === "DOWN").length,
      0
    );

    return (
      <div className="space-y-6 pb-12">
        <PageHeader title="My Facilities" subtitle={`${profile.company?.name ?? "Your organisation"} — sites and assets under management.`} />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <KpiCard label="Facilities" value={facilities.length} icon={MapPin} tone="info" />
          <KpiCard label="Tracked assets" value={totalAssets} icon={HardDrive} tone="accent" />
          <KpiCard label="Need attention" value={attention} icon={AlertTriangle} tone={attention > 0 ? "warning" : "success"} />
        </div>

        {facilities.length === 0 ? (
          <SectionCard><div className="py-10 text-center"><MapPin className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" /><p className="text-sm text-muted-foreground">No facilities registered yet. Your account manager will add them during mobilisation.</p></div></SectionCard>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {facilities.map((f) => {
              const ok = f.equipment.filter((e) => e.status === "OPERATIONAL").length;
              const warn = f.equipment.filter((e) => e.status === "NEEDS_ATTENTION").length;
              const down = f.equipment.filter((e) => e.status === "DOWN").length;
              return (
                <SectionCard key={f.id} title={f.name} description={[f.type, f.city].filter(Boolean).join(" · ") || undefined}>
                  <div className="flex flex-wrap gap-4 text-sm">
                    <span className="inline-flex items-center gap-1.5 text-success"><CheckCircle className="h-4 w-4" /> {ok} operational</span>
                    {warn > 0 && <span className="inline-flex items-center gap-1.5 text-warning"><AlertTriangle className="h-4 w-4" /> {warn} attention</span>}
                    {down > 0 && <span className="inline-flex items-center gap-1.5 text-destructive"><AlertTriangle className="h-4 w-4" /> {down} down</span>}
                    <span className="inline-flex items-center gap-1.5 text-muted-foreground"><ClipboardList className="h-4 w-4" /> {f._count.tasks} work orders</span>
                  </div>
                </SectionCard>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // ── Individual client: service activity grouped by location ──
  const email = session.user.email || "";
  const [inquiries, bookings] = await Promise.all([
    prisma.inquiry.findMany({ where: { email }, select: { id: true, address: true, status: true }, orderBy: { createdAt: "desc" } }),
    prisma.vehicleBooking.findMany({ where: { email }, select: { id: true, location: true, status: true }, orderBy: { createdAt: "desc" } }),
  ]);

  const locations = new Map<string, { jobs: number; active: number }>();
  for (const i of inquiries) {
    const loc = i.address?.trim() || "Unspecified";
    const e = locations.get(loc) || { jobs: 0, active: 0 };
    e.jobs++;
    if (i.status === "IN_PROGRESS" || i.status === "ASSIGNED") e.active++;
    locations.set(loc, e);
  }
  for (const b of bookings) {
    const loc = b.location?.trim() || "Unspecified";
    const e = locations.get(loc) || { jobs: 0, active: 0 };
    e.jobs++;
    if (b.status === "IN_PROGRESS" || b.status === "APPROVED") e.active++;
    locations.set(loc, e);
  }
  const list = [...locations.entries()];

  return (
    <div className="space-y-6 pb-12">
      <PageHeader title="My Facilities" subtitle="Locations where you have requested service." />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <KpiCard label="Service locations" value={list.length} icon={MapPin} tone="info" />
        <KpiCard label="Active jobs" value={list.reduce((s, [, v]) => s + v.active, 0)} icon={ClipboardList} tone="warning" />
      </div>
      {list.length === 0 ? (
        <SectionCard><div className="py-10 text-center"><MapPin className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" /><p className="text-sm text-muted-foreground">No service locations yet. Running a business? Ask us about managed facility contracts.</p></div></SectionCard>
      ) : (
        <SectionCard bodyClassName="p-0">
          <div className="divide-y divide-border/60">
            {list.map(([loc, v]) => (
              <div key={loc} className="flex items-center justify-between px-5 py-3">
                <span className="flex items-center gap-3 text-sm font-bold text-foreground"><MapPin className="h-4 w-4 text-primary" /> {loc}</span>
                <span className="text-[11px] text-muted-foreground">{v.jobs} job{v.jobs !== 1 ? "s" : ""}{v.active > 0 ? ` · ${v.active} active` : ""}</span>
              </div>
            ))}
          </div>
        </SectionCard>
      )}
    </div>
  );
}
