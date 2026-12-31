import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { statusBadgeClasses, statusLabel } from "@/lib/status-colors";
import { MapPin, Phone, ArrowLeft, Car, ShieldCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import Link from "next/link";
import { format } from "date-fns";
import { TechVehicleStatusAction } from "@/components/technician/TechVehicleStatusAction";
import { notFound, redirect } from "next/navigation";

export default async function TechVehicleJobPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session || session.user.role !== "TECHNICIAN") {
    redirect(`/signin?callbackUrl=/technician/vehicle-jobs/${id}`);
  }

  const job = await prisma.vehicleBooking.findUnique({ where: { id } });

  if (!job) notFound();

  if (job.technicianId !== session?.user.id) {
      return (
        <div className="p-8 text-center min-h-screen flex flex-col items-center justify-center animate-in fade-in duration-500">
            <div className="w-16 h-16 bg-destructive/10 rounded-2xl flex items-center justify-center mb-6 border border-destructive/20">
              <ShieldCheck className="w-8 h-8 text-destructive" />
            </div>
            <h1 className="text-2xl font-black text-foreground tracking-tight">Unauthorized Access</h1>
            <p className="text-muted-foreground mt-2">This job is assigned to another technician.</p>
            <Link href="/technician/dashboard" className="mt-8 px-6 py-2.5 bg-primary text-primary-foreground rounded-xl font-bold text-sm shadow-lg shadow-primary/20 hover:opacity-90 transition-all">
              Return to Dashboard
            </Link>
        </div>
      );
  }

  const mapQuery = job.latitude && job.longitude
    ? `${job.latitude},${job.longitude}`
    : encodeURIComponent(`${job.location}, Accra, Ghana`);
  const mapLink = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      <Link href="/technician/jobs" className="inline-flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest hover:text-foreground transition-colors group">
        <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" /> Back to Jobs
      </Link>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className={`text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest border ${statusBadgeClasses(job.status)}`}>
              {statusLabel(job.status)}
            </span>
            <span className="text-muted-foreground text-xs font-medium">{job.jobId}</span>
          </div>
          <h1 className="text-2xl font-extrabold text-foreground tracking-tight">{job.fullName}</h1>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-3">
        <a href={`https://wa.me/${job.whatsappNumber.replace(/[^0-9]/g, "")}`} className="flex items-center gap-3 bg-card hover:bg-muted/50 p-4 rounded-xl border border-border transition-colors">
          <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center shrink-0">
            <Phone className="w-5 h-5 text-foreground/70"/>
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-foreground">WhatsApp</p>
            <p className="text-[11px] text-muted-foreground truncate">{job.whatsappNumber}</p>
          </div>
        </a>
        <a href={mapLink} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 bg-card hover:bg-primary/5 p-4 rounded-xl border border-border transition-colors">
          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center shrink-0">
            <MapPin className="w-5 h-5 text-primary"/>
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-foreground">Navigate</p>
            <p className="text-[11px] text-muted-foreground truncate">{job.location}</p>
          </div>
        </a>
      </div>

      {/* Vehicle Info Card */}
      <Card>
        <CardHeader className="pb-0">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <Car className="w-4 h-4 text-muted-foreground" />
            Vehicle Details
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          <Table>
            <TableBody>
              <TableRow>
                <TableCell className="text-muted-foreground text-xs font-medium w-32 pl-0">Vehicle</TableCell>
                <TableCell className="text-sm font-semibold">{job.vehicleMake} {job.vehicleModel}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="text-muted-foreground text-xs font-medium pl-0">Reg Number</TableCell>
                <TableCell className="text-sm font-mono">{job.regNumber}</TableCell>
              </TableRow>
              {job.odometer && (
                <TableRow>
                  <TableCell className="text-muted-foreground text-xs font-medium pl-0">Odometer</TableCell>
                  <TableCell className="text-sm">{job.odometer}</TableCell>
                </TableRow>
              )}
              <TableRow>
                <TableCell className="text-muted-foreground text-xs font-medium pl-0">Service Type</TableCell>
                <TableCell className="text-sm font-semibold text-primary">{job.serviceType}</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="text-muted-foreground text-xs font-medium pl-0">Received</TableCell>
                <TableCell className="text-sm">{format(new Date(job.createdAt), "MMM d, yyyy 'at' h:mm a")}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Job Description Card */}
      <Card>
        <CardHeader className="pb-0">
          <CardTitle className="text-sm font-bold">Job Description</CardTitle>
        </CardHeader>
        <CardContent className="pt-4 space-y-6">
          <div className="bg-muted/30 p-4 rounded-lg border border-border/50">
            <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap">{job.description}</p>
          </div>

          {/* Uploaded Photos */}
          {job.photoUrls && job.photoUrls.length > 0 && (
            <div className="space-y-3 border-t border-border/50 pt-4">
              <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Uploaded Media</h3>
              <div className="flex flex-wrap gap-3">
                {job.photoUrls.map((url, idx) => (
                  <div key={idx} className="relative w-24 h-24 sm:w-32 sm:h-32 rounded-xl overflow-hidden border border-border/50 shadow-sm">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img 
                      src={url} 
                      alt={`Vehicle service photo ${idx + 1} for job ${job.jobId}`} 
                      className="object-cover w-full h-full hover:scale-105 transition-transform" 
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Action Card */}
      <Card>
        <CardHeader className="text-center pb-2">
          <CardTitle className="text-sm font-bold">Update Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <TechVehicleStatusAction jobId={job.id} currentStatus={job.status} />
        </CardContent>
      </Card>
    </div>
  );
}
