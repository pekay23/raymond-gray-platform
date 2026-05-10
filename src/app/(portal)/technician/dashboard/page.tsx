import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { statusBadgeClasses, statusLabel } from "@/lib/status-colors";
import Link from "next/link";
import { CheckCircle, Clock, ArrowRight, Activity, ShieldCheck, Briefcase } from "lucide-react";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { redirect } from "next/navigation";

export default async function TechDashboard() {
  const session = await auth();

  if (!session || session.user.role !== "TECHNICIAN") {
    redirect("/signin?callbackUrl=/technician/dashboard");
  }

  // Parallel data fetching with granular selects
  const [assignedInquiries, completedInquiries, assignedVehicleBookings, completedVehicleBookings] =
    await Promise.all([
      prisma.inquiry.findMany({
        where: {
          technicianId: session.user.id,
          status: { in: ["ASSIGNED", "IN_PROGRESS"] },
        },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          createdAt: true,
          status: true,
          name: true,
          message: true,
        },
      }),
      prisma.inquiry.count({
        where: { technicianId: session.user.id, status: "RESOLVED" },
      }),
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
      prisma.vehicleBooking.count({
        where: { technicianId: session.user.id, status: "COMPLETED" },
      }),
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
  ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  const totalCompleted = completedInquiries + completedVehicleBookings;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-foreground tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Welcome back, {session.user.name}. Here are your current assignments.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-11 h-11 bg-amber-500/10 rounded-xl flex items-center justify-center shrink-0 border border-amber-500/20">
              <Briefcase className="w-5 h-5 text-amber-500" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-medium">Active Jobs</p>
              <p className="text-2xl font-extrabold text-foreground tabular-nums">{allAssignedJobs.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-11 h-11 bg-emerald-500/10 rounded-xl flex items-center justify-center shrink-0 border border-emerald-500/20">
              <CheckCircle className="w-5 h-5 text-emerald-500" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-medium">Completed</p>
              <p className="text-2xl font-extrabold text-foreground tabular-nums">{totalCompleted}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="col-span-2 lg:col-span-1">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-11 h-11 bg-primary/10 rounded-xl flex items-center justify-center shrink-0 border border-primary/20">
              <Activity className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-medium">Status</p>
              <p className="text-sm font-bold text-foreground">Online — Ready</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Jobs Table */}
      <Card>
        <CardHeader className="pb-0">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-bold">My Jobs</CardTitle>
            <Link href="/technician/jobs" className="text-xs font-semibold text-primary hover:underline">
              View All
            </Link>
          </div>
        </CardHeader>
        <CardContent className="pt-4">
          {allAssignedJobs.length === 0 ? (
            <div className="py-16 text-center">
              <Briefcase className="w-10 h-10 text-muted-foreground/20 mx-auto mb-4" />
              <p className="text-sm text-muted-foreground">No active jobs at the moment.</p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Client</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Received</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {allAssignedJobs.map((job) => (
                      <TableRow key={job.id}>
                        <TableCell>
                          <div>
                            <p className="font-semibold text-foreground text-sm">{job.name}</p>
                            <p className="text-xs text-muted-foreground line-clamp-1">{job.message}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                              job.type === "Vehicle"
                                ? "bg-amber-500/10 text-amber-600 border-amber-500/30"
                                : "bg-blue-500/10 text-blue-600 border-blue-500/30"
                            }`}
                          >
                            {job.type}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border ${statusBadgeClasses(job.status)}`}
                          >
                            {statusLabel(job.status)}
                          </span>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                          {format(new Date(job.createdAt), "MMM d, h:mm a")}
                        </TableCell>
                        <TableCell className="text-right">
                          <Link
                            href={job.detailLink}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                          >
                            {job.status === "IN_PROGRESS" ? "Resume" : "Start"}
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden space-y-3">
                {allAssignedJobs.map((job) => (
                  <Link
                    key={job.id}
                    href={job.detailLink}
                    className="block p-4 bg-muted/20 rounded-xl border border-border hover:border-primary/30 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                            job.type === "Vehicle"
                              ? "bg-amber-500/10 text-amber-600 border-amber-500/30"
                              : "bg-blue-500/10 text-blue-600 border-blue-500/30"
                          }`}
                        >
                          {job.type}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border ${statusBadgeClasses(job.status)}`}
                        >
                          {statusLabel(job.status)}
                        </span>
                      </div>
                      <ArrowRight className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                    </div>
                    <p className="font-semibold text-foreground text-sm">{job.name}</p>
                    <p className="text-xs text-muted-foreground line-clamp-1 mt-1">{job.message}</p>
                    <div className="flex items-center gap-1.5 mt-2 text-[11px] text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      {format(new Date(job.createdAt), "MMM d, h:mm a")}
                    </div>
                  </Link>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
