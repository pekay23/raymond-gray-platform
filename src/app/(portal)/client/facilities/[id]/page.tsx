import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, HardDrive, CheckCircle, AlertTriangle, MapPin } from "lucide-react";
import { PageHeader } from "@/components/portal/PageHeader";
import { SectionCard } from "@/components/portal/SectionCard";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { format } from "date-fns";

export const dynamic = "force-dynamic";

function conditionClass(c?: string | null) {
  const v = (c || "").toLowerCase();
  if (v === "poor" || v === "bad") return "bg-destructive/10 text-destructive";
  if (v === "fair") return "bg-amber-500/10 text-amber-600";
  if (v === "good" || v === "excellent") return "bg-green-500/10 text-green-600";
  return "bg-secondary text-secondary-foreground";
}

export default async function ClientFacilityAssetsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session) redirect(`/signin?callbackUrl=/client/facilities/${id}`);

  const profile = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { companyId: true },
  });

  const facility = await prisma.facility.findUnique({
    where: { id },
    include: {
      company: { select: { id: true, name: true } },
      equipment: { orderBy: { name: "asc" } },
    },
  });

  if (!facility) notFound();

  // Scope: clients can only see facilities belonging to their company.
  const isPrivileged = session.user.role === "ADMIN" || session.user.role === "SUPER_ADMIN";
  if (!isPrivileged && facility.companyId !== profile?.companyId) {
    redirect("/client/facilities");
  }

  const ok = facility.equipment.filter((e) => e.status === "OPERATIONAL").length;
  const attention = facility.equipment.filter((e) => e.status === "NEEDS_ATTENTION" || e.status === "DOWN").length;

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-500">
      <Link href="/client/facilities" className="inline-flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest hover:text-foreground transition-colors group">
        <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" /> Back to Facilities
      </Link>

      <PageHeader
        title={facility.name}
        subtitle={[facility.type, facility.city, facility.company?.name].filter(Boolean).join(" · ") || "Asset register"}
      />

      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-2xl border border-border/50 bg-card p-4 flex items-center gap-3">
          <HardDrive className="h-5 w-5 text-primary" /><div><p className="text-2xl font-bold">{facility.equipment.length}</p><p className="text-xs text-muted-foreground">Assets</p></div>
        </div>
        <div className="rounded-2xl border border-border/50 bg-card p-4 flex items-center gap-3">
          <CheckCircle className="h-5 w-5 text-green-500" /><div><p className="text-2xl font-bold">{ok}</p><p className="text-xs text-muted-foreground">Operational</p></div>
        </div>
        <div className="rounded-2xl border border-border/50 bg-card p-4 flex items-center gap-3">
          <AlertTriangle className="h-5 w-5 text-amber-500" /><div><p className="text-2xl font-bold">{attention}</p><p className="text-xs text-muted-foreground">Need attention</p></div>
        </div>
      </div>

      <SectionCard title="Asset Register" description="Equipment and condition at this property">
        {facility.equipment.length === 0 ? (
          <div className="py-10 text-center text-sm text-muted-foreground">No assets registered for this facility yet.</div>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <Table>
                <TableHeader className="bg-muted/30"><TableRow>
                  <TableHead className="font-semibold">Asset</TableHead><TableHead className="font-semibold">Category</TableHead>
                  <TableHead className="font-semibold">Location</TableHead><TableHead className="font-semibold">Condition</TableHead>
                  <TableHead className="font-semibold">Status</TableHead><TableHead className="font-semibold text-right">Last PM</TableHead>
                </TableRow></TableHeader>
                <TableBody>
                  {facility.equipment.map((e) => (
                    <TableRow key={e.id} className="hover:bg-muted/30 border-border/50">
                      <TableCell><div className="font-bold text-sm">{e.name}</div>{e.assetTag && <div className="text-[10px] font-mono text-muted-foreground">{e.assetTag}</div>}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{e.category || "—"}</TableCell>
                      <TableCell className="text-xs text-muted-foreground">{e.location || "—"}</TableCell>
                      <TableCell><span className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${conditionClass(e.condition)}`}>{e.condition || "—"}</span></TableCell>
                      <TableCell><span className="inline-flex rounded-full border border-border bg-secondary/50 px-2.5 py-0.5 text-[10px] font-bold uppercase">{e.status.replace("_", " ")}</span></TableCell>
                      <TableCell className="text-right text-xs">{e.lastPmDate ? format(new Date(e.lastPmDate), "MMM d, yyyy") : "—"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <div className="divide-y divide-border/60 md:hidden">
              {facility.equipment.map((e) => (
                <div key={e.id} className="py-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0"><p className="font-bold text-sm truncate">{e.name}</p><p className="text-[11px] text-muted-foreground flex items-center gap-1"><MapPin className="w-3 h-3" />{e.location || e.category || "—"}</p></div>
                    <span className={`shrink-0 inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${conditionClass(e.condition)}`}>{e.condition || "—"}</span>
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-1">{e.status.replace("_", " ")} · Last PM {e.lastPmDate ? format(new Date(e.lastPmDate), "MMM d, yyyy") : "—"}</p>
                </div>
              ))}
            </div>
          </>
        )}
      </SectionCard>
    </div>
  );
}
