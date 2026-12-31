import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { MapPin, HardDrive, ClipboardList, CheckCircle, AlertTriangle, ChevronRight } from "lucide-react";
import { PageHeader } from "@/components/portal/PageHeader";
import { KpiCard } from "@/components/portal/KpiCard";
import { SectionCard } from "@/components/portal/SectionCard";
import Link from "next/link";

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
      <div className="space-y-6 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <PageHeader title="My Facilities" subtitle={`${profile.company?.name ?? "Your organisation"} — sites and assets under management.`} />

        <div className="flex snap-x snap-mandatory overflow-x-auto pb-4 gap-4 sm:grid sm:grid-cols-3 hide-scrollbar">
          <div className="snap-center shrink-0 w-[85%] sm:w-auto">
            <KpiCard label="Facilities" value={facilities.length} icon={MapPin} tone="info" />
          </div>
          <div className="snap-center shrink-0 w-[85%] sm:w-auto">
            <KpiCard label="Tracked assets" value={totalAssets} icon={HardDrive} tone="accent" />
          </div>
          <div className="snap-center shrink-0 w-[85%] sm:w-auto">
            <KpiCard label="Need attention" value={attention} icon={AlertTriangle} tone={attention > 0 ? "warning" : "success"} />
          </div>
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
                <div key={f.id} className="relative group bg-card border border-border/50 rounded-2xl p-5 shadow-sm hover:border-primary/30 transition-colors">
                  <h3 className="text-base font-bold text-foreground mb-1">{f.name}</h3>
                  <p className="text-xs text-muted-foreground mb-4">
                    {[f.type, f.city].filter(Boolean).join(" · ") || "Facility"}
                  </p>
                  <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-semibold">
                    <span className="inline-flex items-center gap-1.5 text-success/80 bg-success/10 px-2 py-1 rounded-full"><CheckCircle className="h-3 w-3" /> {ok} Operational</span>
                    {warn > 0 && <span className="inline-flex items-center gap-1.5 text-warning/80 bg-warning/10 px-2 py-1 rounded-full"><AlertTriangle className="h-3 w-3" /> {warn} Attention</span>}
                    {down > 0 && <span className="inline-flex items-center gap-1.5 text-destructive/80 bg-destructive/10 px-2 py-1 rounded-full"><AlertTriangle className="h-3 w-3" /> {down} Down</span>}
                  </div>
                  <div className="mt-4 pt-4 border-t border-border/50 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground"><ClipboardList className="h-3 w-3" /> {f._count.tasks} work orders</span>
                    <Link href={`/client/facilities/${f.id}`} className="inline-flex items-center text-xs font-bold text-primary group-hover:underline">
                      View Assets <ChevronRight className="w-3 h-3 ml-1" />
                    </Link>
                  </div>
                </div>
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
    <div className="space-y-6 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <PageHeader title="My Facilities" subtitle="Locations where you have requested service." />
      <div className="flex snap-x snap-mandatory overflow-x-auto pb-4 gap-4 sm:grid sm:grid-cols-2 hide-scrollbar">
        <div className="snap-center shrink-0 w-[85%] sm:w-auto">
          <KpiCard label="Service locations" value={list.length} icon={MapPin} tone="info" />
        </div>
        <div className="snap-center shrink-0 w-[85%] sm:w-auto">
          <KpiCard label="Active jobs" value={list.reduce((s, [, v]) => s + v.active, 0)} icon={ClipboardList} tone="warning" />
        </div>
      </div>
      {list.length === 0 ? (
        <SectionCard><div className="py-10 text-center"><MapPin className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" /><p className="text-sm text-muted-foreground">No service locations yet. Running a business? Ask us about managed facility contracts.</p></div></SectionCard>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {list.map(([loc, v]) => (
            <div key={loc} className="bg-card border border-border/50 rounded-2xl p-5 shadow-sm hover:border-primary/30 transition-colors flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <MapPin className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground line-clamp-1">{loc}</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">{v.jobs} total job{v.jobs !== 1 ? "s" : ""}</p>
                </div>
              </div>
              {v.active > 0 && (
                <span className="inline-flex items-center justify-center px-2.5 py-1 text-[10px] font-bold text-warning-foreground bg-warning/20 rounded-full">
                  {v.active} Active
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
