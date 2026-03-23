import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { statusBadgeClasses, statusLabel } from "@/lib/status-colors";
import Link from "next/link";
import { MapPin, Clock, ArrowRight, ShieldCheck, Briefcase, Car } from "lucide-react";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default async function TechJobsList({ searchParams }: { searchParams: Promise<{ search?: string }> }) {
  const { search } = await searchParams;
  const session = await auth();

  if (!session || session.user.role !== "TECHNICIAN") {
    return (
      <div className="p-12 text-center bg-card border border-border rounded-xl animate-in fade-in duration-500">
        <ShieldCheck className="w-12 h-12 text-destructive mx-auto mb-4 opacity-50" />
        <h3 className="text-xl font-bold text-foreground">Access Denied</h3>
        <p className="text-muted-foreground mt-2">You don&apos;t have permission to view this page.</p>
      </div>
    );
  }

  const jobs = await prisma.inquiry.findMany({
    where: {
      technicianId: session.user.id,
      status: { not: "RESOLVED" },
      OR: search ? [
        { name: { contains: search, mode: 'insensitive' } },
        { message: { contains: search, mode: 'insensitive' } }
      ] : undefined
    },
    orderBy: { createdAt: "desc" }
  });

  const vehicleJobs = await prisma.vehicleBooking.findMany({
    where: {
      technicianId: session.user.id,
      status: { notIn: ["PAID", "COMPLETED"] },
      OR: search ? [
        { fullName: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ] : undefined
    },
    orderBy: { createdAt: "desc" }
  });

  const totalJobs = jobs.length + vehicleJobs.length;

  // Combine into a single list for unified display
  const allJobs = [
    ...jobs.map(job => ({
      id: String(job.id),
      name: job.name,
      description: job.message,
      status: job.status,
      type: "Service" as const,
      location: job.address || (job.latitude && job.longitude ? `${job.latitude.toFixed(4)}, ${job.longitude.toFixed(4)}` : null),
      detail: null as string | null,
      createdAt: job.createdAt,
      href: `/technician/jobs/${job.id}`,
    })),
    ...vehicleJobs.map(vJob => ({
      id: vJob.id,
      name: vJob.fullName,
      description: vJob.description,
      status: vJob.status,
      type: "Vehicle" as const,
      location: vJob.location || null,
      detail: `${vJob.vehicleMake} ${vJob.vehicleModel} · ${vJob.regNumber}`,
      createdAt: vJob.createdAt,
      href: `/technician/vehicle-jobs/${vJob.id}`,
    })),
  ].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">

      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-foreground tracking-tight">My Jobs</h1>
        <p className="text-muted-foreground text-sm mt-1">
          {totalJobs === 0 ? "No active jobs right now." : `You have ${totalJobs} active job${totalJobs === 1 ? "" : "s"}.`}
        </p>
      </div>

      {totalJobs === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <Briefcase className="w-10 h-10 text-muted-foreground/20 mx-auto mb-4" />
            <p className="text-lg font-bold text-foreground">No active jobs</p>
            <p className="text-sm text-muted-foreground mt-1">New jobs will appear here when assigned to you.</p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="pt-4">
            {/* Desktop Table */}
            <div className="hidden md:block">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Client</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Received</TableHead>
                    <TableHead className="text-right" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {allJobs.map((job) => (
                    <TableRow key={job.id} className="group">
                      <TableCell>
                        <div>
                          <p className="font-semibold text-foreground text-sm">{job.name}</p>
                          <p className="text-xs text-muted-foreground line-clamp-1 max-w-xs">{job.detail || job.description}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          job.type === "Vehicle" ? "bg-amber-500/10 text-amber-600 border-amber-500/30" : "bg-blue-500/10 text-blue-600 border-blue-500/30"
                        }`}>
                          {job.type}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border ${statusBadgeClasses(job.status)}`}>
                          {statusLabel(job.status)}
                        </span>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {job.location ? (
                          <span className="flex items-center gap-1.5">
                            <MapPin className="w-3 h-3 shrink-0" />
                            <span className="truncate max-w-[180px]">{job.location}</span>
                          </span>
                        ) : (
                          <span className="text-muted-foreground/50">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                        {format(new Date(job.createdAt), "MMM d, h:mm a")}
                      </TableCell>
                      <TableCell className="text-right">
                        <Link
                          href={job.href}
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

            {/* Mobile Cards */}
            <div className="md:hidden space-y-3">
              {allJobs.map((job) => (
                <Link
                  key={job.id}
                  href={job.href}
                  className="block p-4 bg-muted/20 rounded-xl border border-border hover:border-primary/30 transition-colors"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        job.type === "Vehicle" ? "bg-amber-500/10 text-amber-600 border-amber-500/30" : "bg-blue-500/10 text-blue-600 border-blue-500/30"
                      }`}>
                        {job.type}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border ${statusBadgeClasses(job.status)}`}>
                        {statusLabel(job.status)}
                      </span>
                    </div>
                    <ArrowRight className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <p className="font-semibold text-foreground text-sm">{job.name}</p>
                  <p className="text-xs text-muted-foreground line-clamp-1 mt-1">{job.detail || job.description}</p>
                  <div className="flex items-center gap-3 mt-2 text-[11px] text-muted-foreground">
                    {job.location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {job.location}</span>}
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {format(new Date(job.createdAt), "MMM d")}</span>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
