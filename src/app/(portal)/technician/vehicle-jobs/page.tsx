import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { statusBadgeClasses, statusLabel } from "@/lib/status-colors";
import Link from "next/link";
import { Car, ArrowRight, CheckCircle, Wrench } from "lucide-react";
import { format } from "date-fns";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/portal/PageHeader";
import { SectionCard } from "@/components/portal/SectionCard";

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
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12 max-w-4xl mx-auto">
      <PageHeader 
        title="Vehicle Jobs" 
        subtitle={`${activeBookings.length} active · ${completedBookings.length} completed`}
      />

      {/* Compact Stats */}
      <div className="flex gap-3">
        <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2">
          <Wrench className="w-4 h-4 text-amber-500" />
          <span className="text-xs font-bold text-foreground">{activeBookings.length} active</span>
        </div>
        <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-3 py-2">
          <CheckCircle className="w-4 h-4 text-emerald-500" />
          <span className="text-xs font-bold text-foreground">{completedBookings.length} done</span>
        </div>
      </div>

      {/* Compact List */}
      <SectionCard>
        {allJobs.length === 0 ? (
          <div className="py-20 text-center">
            <Car className="w-10 h-10 text-muted-foreground/20 mx-auto mb-4" />
            <p className="text-sm text-muted-foreground">No vehicle jobs assigned yet.</p>
          </div>
        ) : (
          <div className="space-y-1.5">
          {allJobs.map((job) => (
            <Link
              key={job.id}
              href={`/technician/vehicle-jobs/${job.id}`}
              className="flex items-center gap-4 p-3 rounded-lg border border-border/50 hover:border-primary/30 bg-card hover:bg-muted/30 transition-all group"
            >
              <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center shrink-0">
                <Car className="w-4 h-4 text-muted-foreground" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-foreground truncate">
                  {job.vehicleMake} {job.vehicleModel}
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[10px] text-muted-foreground font-mono uppercase tracking-wider">
                    {job.regNumber}
                  </span>
                  <span className="w-1 h-1 rounded-full bg-border" />
                  <span className="text-[10px] text-muted-foreground truncate">{job.fullName}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase border ${statusBadgeClasses(job.status)}`}>
                  {statusLabel(job.status)}
                </span>
                <span className="text-[10px] text-muted-foreground tabular-nums">
                  {format(new Date(job.createdAt), "MMM d")}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </Link>
          ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}
