import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { statusBadgeClasses, statusLabel } from "@/lib/status-colors";
import Link from "next/link";
import { CheckCircle, Clock, ArrowRight, Briefcase } from "lucide-react";
import { format } from "date-fns";
import { PageHeader } from "@/components/portal/PageHeader";
import { KpiCard } from "@/components/portal/KpiCard";
import { SectionCard } from "@/components/portal/SectionCard";
import { TechLocationShare } from "@/components/portal/TechLocationShare";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { redirect } from "next/navigation";

export default async function TechDashboard() {
  const session = await auth();

  if (!session || session.user.role !== "TECHNICIAN") {
    redirect("/signin?callbackUrl=/technician/dashboard");
  }

  const [assignedInquiries, completedInquiries, assignedVehicleBookings, completedVehicleBookings, assignedTasks, completedTasks] =
    await Promise.all([
      prisma.inquiry.findMany({
        where: { technicianId: session.user.id, status: { in: ["ASSIGNED", "IN_PROGRESS"] } },
        orderBy: { createdAt: "desc" },
        select: { id: true, createdAt: true, status: true, name: true, message: true },
      }),
      prisma.inquiry.count({ where: { technicianId: session.user.id, status: "RESOLVED" } }),
      prisma.vehicleBooking.findMany({
        where: {
          technicianId: session.user.id,
          status: { in: ["IN_PROGRESS", "NEW", "BOOKED", "QUOTED", "APPROVED"] },
        },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          createdAt: true,
          status: true,
          fullName: true,
          vehicleMake: true,
          vehicleModel: true,
          serviceType: true,
        },
      }),
      prisma.vehicleBooking.count({ where: { technicianId: session.user.id, status: "COMPLETED" } }),
      prisma.task.findMany({
        where: {
          assigneeId: session.user.id,
          status: { in: ["ASSIGNED", "IN_PROGRESS", "ON_HOLD"] },
        },
        orderBy: [{ dueDate: "asc" }, { createdAt: "desc" }],
        select: {
          id: true,
          ref: true,
          title: true,
          description: true,
          status: true,
          createdAt: true,
          dueDate: true,
          company: { select: { name: true } },
          facility: { select: { name: true } },
        },
      }),
      prisma.task.count({ where: { assigneeId: session.user.id, status: "COMPLETED" } }),
    ]);

  const allAssignedJobs = [
    ...assignedInquiries.map((i) => ({
      id: i.id,
      createdAt: i.createdAt,
      status: i.status,
      name: i.name,
      message: i.message,
      type: "Service" as const,
      detailLink: `/technician/jobs/${i.id}`,
    })),
    ...assignedVehicleBookings.map((v) => ({
      id: v.id,
      createdAt: v.createdAt,
      status: v.status,
      name: v.fullName,
      message: `${v.vehicleMake} ${v.vehicleModel} — ${v.serviceType}`,
      type: "Vehicle" as const,
      detailLink: `/technician/vehicle-jobs/${v.id}`,
    })),
    ...assignedTasks.map((task) => ({
      id: task.id,
      createdAt: task.dueDate || task.createdAt,
      status: task.status,
      name: task.company?.name || task.facility?.name || task.ref,
      message: `${task.ref} - ${task.title}`,
      type: "Work Order" as const,
      detailLink: "/technician/jobs",
    })),
  ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  const totalCompleted = completedInquiries + completedVehicleBookings + completedTasks;

  return (
    <div className="space-y-6 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <PageHeader title="Dashboard" subtitle={`Welcome back, ${session.user.name}. Here are your current assignments.`}>
        <TechLocationShare userId={session.user.id} name={session.user.name ?? "Technician"} />
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-bold text-muted-foreground">
          <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" />
          Online — ready
        </span>
      </PageHeader>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 min-w-0">
        <KpiCard label="Active Jobs" value={allAssignedJobs.length} icon={Briefcase} tone="warning" hint="Assigned & in progress" />
        <KpiCard label="Completed" value={totalCompleted} icon={CheckCircle} tone="success" hint="Lifetime resolved" />
        <KpiCard label="Work Orders" value={assignedTasks.length} icon={Clock} tone="accent" hint="Assigned FM tasks" className="col-span-2 lg:col-span-1 min-w-0" />
      </div>

      <SectionCard
        title="My Jobs"
        description="Your assigned building and vehicle jobs"
        action={{ label: "View all", href: "/technician/jobs" }}
        bodyClassName={allAssignedJobs.length === 0 ? "p-5" : "p-0"}
      >
        {allAssignedJobs.length === 0 ? (
          <div className="py-12 text-center">
            <Briefcase className="mx-auto mb-3 h-10 w-10 text-muted-foreground/30" />
            <p className="text-sm text-muted-foreground">No active jobs at the moment.</p>
          </div>
        ) : (
          <>
            <div className="hidden md:block">
              <Table>
                <TableHeader>
                  <TableRow className="border-b border-border/50 bg-muted/20 hover:bg-muted/20">
                    <TableHead className="py-4 pl-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground w-24">ID / Ref</TableHead>
                    <TableHead className="py-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground w-48">Client</TableHead>
                    <TableHead className="py-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Details</TableHead>
                    <TableHead className="py-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Type</TableHead>
                    <TableHead className="py-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Status</TableHead>
                    <TableHead className="py-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Received</TableHead>
                    <TableHead className="py-4 pr-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {allAssignedJobs.map((job) => (
                    <TableRow key={`${job.type}-${job.id}`} className="group hover:bg-muted/30 border-b border-border/50">
                      <TableCell className="pl-4 font-mono text-xs text-muted-foreground font-bold">
                        {String(job.id).slice(0, 8).toUpperCase()}
                      </TableCell>
                      <TableCell>
                        <p className="font-semibold text-foreground text-sm">{job.name}</p>
                      </TableCell>
                      <TableCell>
                        <p className="text-xs text-muted-foreground line-clamp-1 max-w-[200px]" title={job.message}>{job.message}</p>
                      </TableCell>
                      <TableCell>
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                          job.type === "Vehicle" ? "border-warning/30 bg-warning/10 text-warning" :
                          job.type === "Work Order" ? "border-primary/30 bg-primary/10 text-primary" :
                          "border-info/30 bg-info/10 text-info"
                        }`}>
                          {job.type}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${statusBadgeClasses(job.status)}`}>
                          {statusLabel(job.status)}
                        </span>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                        {format(new Date(job.createdAt), "MMM d, h:mm a")}
                      </TableCell>
                      <TableCell className="pr-5 text-right">
                        <Link href={job.detailLink} className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline">
                          {job.status === "IN_PROGRESS" ? "Resume" : "Open"}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <div className="divide-y divide-border md:hidden">
              {allAssignedJobs.map((job) => (
                <Link key={`${job.type}-${job.id}`} href={job.detailLink} className="block p-4 transition-colors hover:bg-muted/40">
                  <div className="mb-2 flex items-center gap-2">
                    <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                      job.type === "Vehicle" ? "border-warning/30 bg-warning/10 text-warning" :
                      job.type === "Work Order" ? "border-primary/30 bg-primary/10 text-primary" :
                      "border-info/30 bg-info/10 text-info"
                    }`}>
                      {job.type}
                    </span>
                    <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${statusBadgeClasses(job.status)}`}>
                      {statusLabel(job.status)}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-foreground">{job.name}</p>
                  <p className="line-clamp-1 text-xs text-muted-foreground">{job.message}</p>
                  <div className="mt-2 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    {format(new Date(job.createdAt), "MMM d, h:mm a")}
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}
      </SectionCard>
    </div>
  );
}
