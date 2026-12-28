import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/portal/PageHeader";
import { KpiCard } from "@/components/portal/KpiCard";
import { SectionCard } from "@/components/portal/SectionCard";
import { PropertySelector } from "@/components/portal/PropertySelector";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { format } from "date-fns";
import { AlertTriangle, CheckCircle, Clock, Zap, Activity, MapPin, Briefcase } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { canAccess } from "@/lib/staff-access";
import { getSelectedPropertyId, propertyWhere } from "@/lib/property-filter";

export const dynamic = "force-dynamic";

export default async function EstateDashboardPage() {
  const session = await auth();
  if (!session) redirect("/signin?callbackUrl=/admin/estate-dashboard");
  if (!canAccess(session.user.role, session.user.staffDepartment, "estate")) {
    redirect(`/${session.user.role.toLowerCase()}/dashboard`);
  }

  const propertyId = await getSelectedPropertyId();
  const scope = propertyWhere(propertyId);

  const now = new Date();
  const last7 = new Date(now); last7.setDate(now.getDate() - 7);
  const prev7 = new Date(now); prev7.setDate(now.getDate() - 14);

  const [
    totalComplaints,
    openComplaints,
    criticalOpen,
    totalPMs,
    completedPMs,
    overduePMs,
    aiAvgResult,
    recentComplaints,
    upcomingPMs,
    criticalList,
    typesLast7,
    typesPrev7,
    technicians,
  ] = await Promise.all([
    prisma.complaint.count({ where: scope }),
    prisma.complaint.count({ where: { ...scope, status: { notIn: ["CLOSED", "RESOLVED"] } } }),
    prisma.complaint.count({ where: { ...scope, priority: "CRITICAL", status: { notIn: ["CLOSED", "RESOLVED"] } } }),
    prisma.preventiveMaintenance.count({ where: scope }),
    prisma.preventiveMaintenance.count({ where: { ...scope, status: "DONE" } }),
    prisma.preventiveMaintenance.count({ where: { ...scope, status: { notIn: ["DONE", "CANCELLED"] }, dueDate: { lt: now } } }),
    prisma.complaint.aggregate({ where: { ...scope, aiScore: { not: null } }, _avg: { aiScore: true } }),
    prisma.complaint.findMany({ where: scope, orderBy: { createdAt: "desc" }, take: 5, include: { facility: { select: { name: true } } } }),
    prisma.preventiveMaintenance.findMany({ where: { ...scope, status: { notIn: ["DONE", "CANCELLED"] } }, orderBy: { dueDate: "asc" }, take: 5, include: { equipment: { select: { name: true } } } }),
    prisma.complaint.findMany({ where: { ...scope, priority: "CRITICAL", status: { notIn: ["CLOSED", "RESOLVED"] } }, take: 3, select: { title: true, location: true, facility: { select: { name: true } } } }),
    prisma.complaint.groupBy({ by: ["type"], where: { ...scope, createdAt: { gte: last7 } }, _count: { _all: true } }),
    prisma.complaint.groupBy({ by: ["type"], where: { ...scope, createdAt: { gte: prev7, lt: last7 } }, _count: { _all: true } }),
    prisma.user.findMany({ where: { role: "TECHNICIAN", status: "APPROVED" }, take: 6, select: { id: true, name: true, role: true, image: true } }),
  ]);

  const pmCompliance = totalPMs > 0 ? Math.round((completedPMs / totalPMs) * 100) : 100;
  const avgAiScore = aiAvgResult._avg.aiScore ? Math.round(aiAvgResult._avg.aiScore) : 0;

  // Real "task load" per technician (open/in-progress work orders assigned to them)
  const taskCounts = await prisma.task.groupBy({
    by: ["assigneeId"],
    where: { assigneeId: { in: technicians.map((t) => t.id) }, status: { in: ["OPEN", "ASSIGNED", "IN_PROGRESS"] } },
    _count: true,
  });
  const tasksByTech = new Map(taskCounts.map((t) => [t.assigneeId, t._count]));

  // Data-driven trend alert: which complaint type rose most week-over-week
  const prevMap = new Map(typesPrev7.map((t) => [t.type ?? "Unclassified", t._count._all]));
  let trend: { type: string; now: number; prev: number; delta: number } | null = null;
  for (const t of typesLast7) {
    const type = t.type ?? "Unclassified";
    const nowN = t._count._all;
    const prevN = prevMap.get(type) ?? 0;
    const delta = nowN - prevN;
    if (!trend || delta > trend.delta) trend = { type, now: nowN, prev: prevN, delta };
  }

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <PageHeader title="Estate Operations Dashboard" subtitle="Live oversight of complaints, preventive maintenance, and AI classification." />
        <PropertySelector />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Active Complaints" value={openComplaints.toString()} hint={`${totalComplaints} total · ${criticalOpen} critical`} icon={AlertTriangle} tone="warning" />
        <KpiCard label="PM Compliance" value={`${pmCompliance}%`} hint={`${completedPMs} of ${totalPMs} completed`} icon={CheckCircle} tone={pmCompliance >= 90 ? "success" : "warning"} />
        <KpiCard label="AI Confidence" value={`${avgAiScore}%`} hint="Avg classification score" icon={Zap} tone="accent" />
        <KpiCard label="Overdue PMs" value={overduePMs.toString()} hint={`${upcomingPMs.length} upcoming`} icon={Clock} tone={overduePMs > 0 ? "warning" : "info"} />
      </div>

      {/* AI Intelligence Panel — now data-driven */}
      <div className="rounded-2xl border-l-4 border-l-coral-500 bg-[#0a1128] text-slate-50 shadow-lg p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-blue-500/5 blur-3xl"></div>
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <div className="bg-coral-500/20 p-2 rounded-xl"><Zap className="h-5 w-5 text-coral-400" /></div>
              <h2 className="text-xl font-black tracking-tight">AI Intelligence Layer</h2>
              <span className="flex items-center gap-1.5 rounded-full bg-green-500/10 px-2.5 py-0.5 text-xs font-bold text-green-400 border border-green-500/20 ml-2">
                <span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span><span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span></span>
                LIVE
              </span>
            </div>
            <Activity className="h-5 w-5 text-slate-500 opacity-50 hidden sm:block" />
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <AlertTile tone="red" icon={<AlertTriangle className="h-4 w-4" />} title="Critical Alert"
              body={criticalOpen > 0
                ? `${criticalOpen} critical complaint${criticalOpen === 1 ? "" : "s"} open${criticalList[0] ? ` — e.g. "${criticalList[0].title}"${criticalList[0].facility?.name ? ` at ${criticalList[0].facility.name}` : ""}` : ""}. Dispatch immediately.`
                : "No critical complaints open. Estate is stable."} />
            <AlertTile tone="amber" icon={<Zap className="h-4 w-4" />} title="Trend Alert"
              body={trend && trend.delta > 0
                ? `${trend.type} complaints up ${trend.delta} this week (${trend.prev}→${trend.now}). Consider proactive maintenance.`
                : "No rising complaint trend detected this week."} />
            <AlertTile tone="blue" icon={<Clock className="h-4 w-4" />} title="PM Overdue Notice"
              body={overduePMs > 0
                ? `${overduePMs} preventive maintenance task${overduePMs === 1 ? " is" : "s are"} past due. Contractor SLA risk increases daily.`
                : "All preventive maintenance is on schedule."} />
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-[2fr_1fr]">
        <SectionCard title="Recent Complaints" description="Latest tickets raised" action={{ label: "View All", href: "/admin/complaints" }}>
          {recentComplaints.length === 0 ? (
            <div className="flex h-32 items-center justify-center text-sm text-muted-foreground font-medium">No recent complaints</div>
          ) : (
            <Table>
              <TableHeader className="bg-muted/30"><TableRow>
                <TableHead className="font-semibold w-24">Ref</TableHead><TableHead className="font-semibold">Title</TableHead>
                <TableHead className="font-semibold">Status</TableHead><TableHead className="text-right font-semibold">Priority</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {recentComplaints.map((c) => (
                  <TableRow key={c.id} className="hover:bg-muted/30 border-border/50">
                    <TableCell className="font-mono text-xs font-bold text-muted-foreground">{c.ref}</TableCell>
                    <TableCell><div className="font-bold text-sm">{c.title}</div>{c.facility && <div className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5"><MapPin className="h-3 w-3" /> {c.facility.name}</div>}</TableCell>
                    <TableCell><span className="inline-flex rounded-full border border-border bg-secondary/50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">{c.status.replace("_", " ")}</span></TableCell>
                    <TableCell className="text-right"><span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${c.priority === "CRITICAL" ? "bg-red-500/10 text-red-600 border-red-500/30" : c.priority === "HIGH" ? "bg-orange-500/10 text-orange-600 border-orange-500/30" : "bg-blue-500/10 text-blue-600 border-blue-500/30"}`}>{c.priority}</span></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </SectionCard>

        <SectionCard title="Technicians" description="Active field personnel & task load">
          {technicians.length === 0 ? (
            <div className="flex h-32 items-center justify-center text-sm text-muted-foreground font-medium">No technicians found</div>
          ) : (
            <div className="space-y-4">
              {technicians.map((s) => (
                <div key={s.id} className="flex items-center justify-between p-3 rounded-xl border border-border/50 bg-card">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10 border border-border/50 shadow-sm"><AvatarImage src={s.image || ""} /><AvatarFallback className="bg-primary/5 text-primary font-bold text-xs">{s.name?.substring(0, 2).toUpperCase()}</AvatarFallback></Avatar>
                    <div><p className="text-sm font-bold">{s.name}</p><p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1 mt-0.5"><Briefcase className="h-3 w-3" /> {s.role.replace("_", " ")}</p></div>
                  </div>
                  <div className="text-xs font-bold text-muted-foreground bg-muted/50 px-2 py-1 rounded-lg">{tasksByTech.get(s.id) ?? 0} tasks</div>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      </div>

      <SectionCard title="PM Schedule Snapshot" description="Upcoming preventive maintenance" action={{ label: "Full Schedule", href: "/admin/pm-schedule" }}>
        {upcomingPMs.length === 0 ? (
          <div className="flex h-32 items-center justify-center text-sm text-muted-foreground font-medium">No upcoming PM tasks</div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-muted/30"><TableRow>
                <TableHead className="font-semibold w-24">Ref</TableHead><TableHead className="font-semibold">Type</TableHead>
                <TableHead className="font-semibold">Asset</TableHead><TableHead className="font-semibold">Due Date</TableHead><TableHead className="text-right font-semibold">Status</TableHead>
              </TableRow></TableHeader>
              <TableBody>
                {upcomingPMs.map((pm) => (
                  <TableRow key={pm.id} className="hover:bg-muted/30 border-border/50">
                    <TableCell className="font-mono text-xs font-bold text-muted-foreground">{pm.ref}</TableCell>
                    <TableCell><span className="font-bold text-sm">{pm.type}</span></TableCell>
                    <TableCell><span className="text-xs font-medium text-muted-foreground">{pm.equipment?.name || "—"}</span></TableCell>
                    <TableCell className="font-medium text-sm">{format(new Date(pm.dueDate), "MMM d, yyyy")}</TableCell>
                    <TableCell className="text-right"><span className="inline-flex rounded-full border border-border bg-secondary/50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">{pm.status.replace("_", " ")}</span></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </SectionCard>
    </div>
  );
}

function AlertTile({ tone, icon, title, body }: { tone: "red" | "amber" | "blue"; icon: React.ReactNode; title: string; body: string }) {
  const toneCls = tone === "red" ? "bg-red-500/20 text-red-400 border-red-500/20" : tone === "amber" ? "bg-amber-500/20 text-amber-400 border-amber-500/20" : "bg-blue-500/20 text-blue-400 border-blue-500/20";
  return (
    <div className="rounded-xl bg-slate-800/40 p-4 border border-slate-700/50 flex items-start gap-3 backdrop-blur-sm">
      <div className={`mt-0.5 rounded-full p-2 border ${toneCls}`}>{icon}</div>
      <div><p className="text-sm font-bold text-slate-200">{title}</p><p className="text-xs text-slate-400 mt-1.5 leading-relaxed font-medium">{body}</p></div>
    </div>
  );
}
