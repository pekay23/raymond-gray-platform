import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Calendar, CheckCircle, Clock, AlertTriangle } from "lucide-react";
import { format } from "date-fns";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/portal/PageHeader";
import { KpiCard } from "@/components/portal/KpiCard";
import { SectionCard } from "@/components/portal/SectionCard";

export default async function ClientPmSchedulePage() {
  const session = await auth();

  if (!session) {
    redirect("/signin?callbackUrl=/client/pm-schedule");
  }

  // Fetch the user's companyId
  const user = await prisma.user.findUnique({
    where: { email: session.user.email! },
    select: { companyId: true },
  });

  // Fetch PM entries
  const pmSchedules = await prisma.preventiveMaintenance.findMany({
    where: { companyId: user?.companyId || "non-existent" },
    orderBy: { dueDate: "asc" },
    take: 50,
    include: {
      equipment: { select: { name: true, location: true } },
      facility: { select: { name: true } },
    }
  });


  const stats = {
    total: pmSchedules.length,
    scheduled: pmSchedules.filter(p => p.status === "SCHEDULED" || p.status === "IN_PROGRESS").length,
    dueSoon: pmSchedules.filter(p => p.status === "DUE_SOON").length,
    overdue: pmSchedules.filter(p => p.status === "OVERDUE").length,
    done: pmSchedules.filter(p => p.status === "DONE").length,
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <PageHeader 
        title="Maintenance Schedule" 
        subtitle="View upcoming preventive maintenance for your facilities."
      />

      <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-4 no-scrollbar">
        <div className="snap-center shrink-0 w-[85vw] sm:w-auto">
          <KpiCard label="Overdue" value={stats.overdue} icon={AlertTriangle} tone="danger" hint="Requires attention" />
        </div>
        <div className="snap-center shrink-0 w-[85vw] sm:w-auto">
          <KpiCard label="Due Soon" value={stats.dueSoon} icon={Clock} tone="warning" hint="Next 7 days" />
        </div>
        <div className="snap-center shrink-0 w-[85vw] sm:w-auto">
          <KpiCard label="Scheduled" value={stats.scheduled} icon={Calendar} tone="info" hint="Planned work" />
        </div>
        <div className="snap-center shrink-0 w-[85vw] sm:w-auto">
          <KpiCard label="Completed" value={stats.done} icon={CheckCircle} tone="success" hint="Finished tasks" />
        </div>
      </div>

      <SectionCard title="Maintenance Plan">
        {pmSchedules.length === 0 ? (
          <div className="py-12 text-center">
            <Calendar className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" />
            <p className="mb-4 text-sm text-muted-foreground">No preventive maintenance tasks are currently scheduled for your facilities.</p>
          </div>
        ) : (
          <>
            <div className="hidden md:block">
              <Table>
                <TableHeader>
                  <TableRow className="border-b border-border/50 bg-muted/20">
                    <TableHead className="py-4 pl-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground w-24">Ref</TableHead>
                    <TableHead className="py-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground w-full">Asset / Type</TableHead>
                    <TableHead className="py-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Due Date</TableHead>
                    <TableHead className="py-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pmSchedules.map((pm) => (
                    <TableRow key={pm.id} className="group hover:bg-muted/30 border-b border-border/50">
                      <TableCell className="pl-4 font-mono text-xs text-muted-foreground font-bold">
                        {pm.ref}
                      </TableCell>
                      <TableCell>
                        <div className="text-sm font-bold text-foreground line-clamp-1">
                          {pm.equipment?.name || pm.type}
                        </div>
                        <div className="text-xs text-muted-foreground mt-1 flex items-center">
                          {pm.type} &bull; {pm.facility?.name || "Facility"}
                        </div>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-sm font-medium">
                        {format(new Date(pm.dueDate), "MMM d, yyyy")}
                      </TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          pm.status === "OVERDUE" ? "bg-red-500/10 text-red-600 border-red-500/30" :
                          pm.status === "DUE_SOON" ? "bg-orange-500/10 text-orange-600 border-orange-500/30" :
                          pm.status === "DONE" ? "bg-green-500/10 text-green-600 border-green-500/30" :
                          "bg-blue-500/10 text-blue-600 border-blue-500/30"
                        }`}>
                          {pm.status.replace("_", " ")}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Mobile View */}
            <div className="flex flex-col gap-4 p-4 md:hidden">
              {pmSchedules.map((pm) => (
                <div key={pm.id} className="p-4 rounded-xl border border-border/50 bg-card shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-xs font-bold text-muted-foreground">{pm.ref}</span>
                    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                          pm.status === "OVERDUE" ? "bg-red-500/10 text-red-600 border-red-500/30" :
                          pm.status === "DUE_SOON" ? "bg-orange-500/10 text-orange-600 border-orange-500/30" :
                          pm.status === "DONE" ? "bg-green-500/10 text-green-600 border-green-500/30" :
                          "bg-blue-500/10 text-blue-600 border-blue-500/30"
                        }`}>
                      {pm.status.replace("_", " ")}
                    </span>
                  </div>
                  <h3 className="font-bold text-sm mb-1">{pm.equipment?.name || pm.type}</h3>
                  <p className="text-xs text-muted-foreground mb-3">{pm.type} &bull; {pm.facility?.name || "Facility"}</p>
                  
                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-border/50">
                    <span className="text-xs text-muted-foreground font-medium">Due:</span>
                    <span className="text-sm font-medium">
                      {format(new Date(pm.dueDate), "MMM d, yyyy")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </SectionCard>
    </div>
  );
}
