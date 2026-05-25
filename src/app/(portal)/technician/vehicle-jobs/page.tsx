import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { statusBadgeClasses, statusLabel } from "@/lib/status-colors";
import Link from "next/link";
import { Car, ShieldCheck, ArrowRight, Clock, CheckCircle, Briefcase } from "lucide-react";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { redirect } from "next/navigation";

export default async function TechVehicleJobsPage() {
  const session = await auth();

  if (!session || session.user.role !== "TECHNICIAN") {
    redirect("/signin?callbackUrl=/technician/vehicle-jobs");
  }

  const [activeBookings, completedBookings] = await Promise.all([
    prisma.vehicleBooking.findMany({
      where: {
        technicianId: session.user.id,
        status: { in: ["NEW", "BOOKED", "QUOTED", "APPROVED", "IN_PROGRESS"] },
      },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        jobId: true,
        fullName: true,
        vehicleMake: true,
        vehicleModel: true,
        regNumber: true,
        serviceType: true,
        status: true,
        createdAt: true,
        location: true,
      },
    }),
    prisma.vehicleBooking.findMany({
      where: {
        technicianId: session.user.id,
        status: { in: ["COMPLETED", "INVOICED", "PAID"] },
      },
      orderBy: { createdAt: "desc" },
      take: 20,
      select: {
        id: true,
        jobId: true,
        fullName: true,
        vehicleMake: true,
        vehicleModel: true,
        regNumber: true,
        serviceType: true,
        status: true,
        createdAt: true,
      },
    }),
  ]);

  const allJobs = [...activeBookings, ...completedBookings];

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-foreground tracking-tight">
          Vehicle Jobs
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          {activeBookings.length} active job{activeBookings.length !== 1 ? "s" : ""} · {completedBookings.length} completed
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
              <p className="text-xs text-muted-foreground font-medium">Active</p>
              <p className="text-2xl font-extrabold text-foreground tabular-nums">
                {activeBookings.length}
              </p>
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
              <p className="text-2xl font-extrabold text-foreground tabular-nums">
                {completedBookings.length}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card className="col-span-2 lg:col-span-1">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-11 h-11 bg-blue-500/10 rounded-xl flex items-center justify-center shrink-0 border border-blue-500/20">
              <Car className="w-5 h-5 text-blue-500" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-medium">Total</p>
              <p className="text-2xl font-extrabold text-foreground tabular-nums">
                {allJobs.length}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Jobs List */}
      <Card>
        <CardHeader className="pb-0">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Car className="w-4 h-4 text-muted-foreground" />
            All Vehicle Jobs
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          {allJobs.length === 0 ? (
            <div className="py-16 text-center">
              <Car className="w-10 h-10 text-muted-foreground/20 mx-auto mb-4" />
              <p className="text-sm text-muted-foreground">
                No vehicle jobs assigned yet.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Job ID</TableHead>
                      <TableHead>Vehicle</TableHead>
                      <TableHead>Client</TableHead>
                      <TableHead>Service</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right" />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {allJobs.map((job) => (
                      <TableRow key={job.id}>
                        <TableCell className="text-xs font-mono text-muted-foreground">
                          {job.jobId}
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-semibold text-foreground text-sm">
                              {job.vehicleMake} {job.vehicleModel}
                            </p>
                            <p className="text-xs text-muted-foreground font-mono tracking-wider">
                              {job.regNumber}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-foreground">
                          {job.fullName}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {job.serviceType}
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
                            href={`/technician/vehicle-jobs/${job.id}`}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                          >
                            View <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="md:hidden space-y-2">
                {allJobs.map((job) => (
                  <Link
                    key={job.id}
                    href={`/technician/vehicle-jobs/${job.id}`}
                    className="block p-3 bg-card rounded-lg border shadow-sm hover:border-primary/30 transition-all active:scale-[0.98]"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <p className="font-bold text-foreground text-sm leading-none truncate pr-2">
                        {job.vehicleMake} {job.vehicleModel}
                      </p>
                      <ArrowRight className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                    </div>
                    <p className="text-[11px] font-medium text-muted-foreground mb-2 flex items-center gap-1.5">
                      <span className="uppercase tracking-wider">{job.regNumber}</span>
                      <span className="w-1 h-1 rounded-full bg-border shrink-0" />
                      <span className="truncate">{job.fullName}</span>
                    </p>
                    <div className="flex items-center justify-between pt-2 border-t border-border/40">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[9px] font-black px-1.5 py-0.5 rounded border bg-amber-500/5 text-amber-600 border-amber-500/20 uppercase tracking-widest truncate max-w-[100px]">
                          {job.serviceType}
                        </span>
                        <span className={`text-[9px] font-black px-1.5 py-0.5 rounded uppercase tracking-widest border ${statusBadgeClasses(job.status)}`}>
                          {statusLabel(job.status)}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-[9px] font-medium text-muted-foreground uppercase tracking-wider shrink-0">
                        <Clock className="w-2.5 h-2.5" />
                        {format(new Date(job.createdAt), "MMM d")}
                      </div>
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
