import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CheckCircle, Clock, Briefcase, Calendar } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/portal/PageHeader";
import { KpiCard } from "@/components/portal/KpiCard";
import { SectionCard } from "@/components/portal/SectionCard";
import { TechLocationShare } from "@/components/portal/TechLocationShare";
import { CheckInControl } from "@/components/portal/CheckInControl";
import { TechDashboardTabs, type DashboardJob } from "@/components/portal/TechDashboardTabs";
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
        select: { id: true, createdAt: true, status: true, name: true, message: true, address: true },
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
          jobId: true,
          createdAt: true,
          status: true,
          fullName: true,
          vehicleMake: true,
          vehicleModel: true,
          serviceType: true,
          location: true,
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
          facility: { select: { name: true, address: true, city: true } },
        },
      }),
      prisma.task.count({ where: { assigneeId: session.user.id, status: "COMPLETED" } }),
    ]);

  // PM tasks assigned to me (PM.assignedTo stores the technician's display name)
  const myPmCount = session.user.name
    ? await prisma.preventiveMaintenance.count({ where: { assignedTo: session.user.name, status: { notIn: ["DONE", "CANCELLED"] } } })
    : 0;

  const allAssignedJobs: DashboardJob[] = [
    ...assignedInquiries.map((i) => ({
      id: `SRV-${String(i.id).padStart(4, "0")}`,
      createdAt: i.createdAt,
      status: i.status,
      name: i.name,
      message: i.message,
      type: "Service" as const,
      detailLink: `/technician/jobs/${i.id}`,
      location: i.address || null,
    })),
    ...assignedVehicleBookings.map((v) => ({
      id: v.jobId,
      createdAt: v.createdAt,
      status: v.status,
      name: v.fullName,
      message: `${v.vehicleMake} ${v.vehicleModel} — ${v.serviceType}`,
      type: "Vehicle" as const,
      detailLink: `/technician/vehicle-jobs/${v.id}`,
      location: v.location || null,
    })),
    ...assignedTasks.map((task) => ({
      id: task.ref,
      createdAt: task.dueDate || task.createdAt,
      status: task.status,
      name: task.company?.name || task.facility?.name || task.ref,
      message: `${task.ref} - ${task.title}`,
      type: "Work Order" as const,
      detailLink: "/technician/jobs",
      location: task.facility?.address ? `${task.facility.address}${task.facility.city ? `, ${task.facility.city}` : ''}` : null,
    })),
  ].sort((a, b) => {
    if (a.status === "IN_PROGRESS" && b.status !== "IN_PROGRESS") return -1;
    if (b.status === "IN_PROGRESS" && a.status !== "IN_PROGRESS") return 1;
    return b.createdAt.getTime() - a.createdAt.getTime();
  });

  const totalCompleted = completedInquiries + completedVehicleBookings + completedTasks;
  const inProgressCount = allAssignedJobs.filter(j => j.status === "IN_PROGRESS").length;
  const assignedCount = allAssignedJobs.filter(j => j.status !== "IN_PROGRESS").length;

  return (
    <div className="space-y-6 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <PageHeader title="Dashboard" subtitle={`Welcome back, ${session.user.name}. Here are your current assignments.`}>
        <CheckInControl />
        <TechLocationShare userId={session.user.id} name={session.user.name ?? "Technician"} />
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-bold text-muted-foreground">
          <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" />
          Online — ready
        </span>
      </PageHeader>

      <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-4 md:pb-0 md:grid md:grid-cols-4 no-scrollbar -mx-4 px-4 md:mx-0 md:px-0">
        <div className="snap-center min-w-[260px] md:min-w-0 flex-1 shrink-0">
          <KpiCard label="In Progress" value={inProgressCount} icon={Briefcase} tone="accent" hint="Actively working on" />
        </div>
        <div className="snap-center min-w-[260px] md:min-w-0 flex-1 shrink-0">
          <KpiCard label="Assigned" value={assignedCount} icon={Clock} tone="warning" hint="Waiting to start" />
        </div>
        <Link href="/technician/pm" className="snap-center min-w-[260px] md:min-w-0 flex-1 shrink-0">
          <KpiCard label="PM Tasks" value={myPmCount} icon={Calendar} tone="info" hint="Preventive maintenance" />
        </Link>
        <div className="snap-center min-w-[260px] md:min-w-0 flex-1 shrink-0">
          <KpiCard label="Completed" value={totalCompleted} icon={CheckCircle} tone="success" hint="Lifetime resolved" />
        </div>
      </div>

      <SectionCard
        title="My Jobs"
        description="Your assigned building and vehicle jobs"
        action={{ label: "View all", href: "/technician/jobs" }}
        bodyClassName="p-0 overflow-hidden"
      >
        <TechDashboardTabs initialJobs={allAssignedJobs} />
      </SectionCard>
    </div>
  );
}
