import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { statusBadgeClasses, statusLabel } from "@/lib/status-colors";
import { MapPin, Phone, CheckCircle, ArrowLeft, Navigation, ShieldCheck, Clock, User, MessageSquare, FileText } from "lucide-react";
import { StartJobForm } from "@/components/technician/StartJobForm";
import { CompleteJobForm } from "@/components/technician/CompleteJobForm";
import { TechnicianNotesForm } from "@/components/technician/TechnicianNotesForm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import Link from "next/link";
import { format } from "date-fns";
import { notFound, redirect } from "next/navigation";

export default async function JobPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session || session.user.role !== "TECHNICIAN") {
    redirect(`/signin?callbackUrl=/technician/jobs/${id}`);
  }

  const jobId = parseInt(id);
  const job = await prisma.inquiry.findUnique({ where: { id: jobId } });

  if (!job) notFound();

  if (job.technicianId !== session?.user.id) {
      return (
        <div className="p-8 text-center min-h-screen flex flex-col items-center justify-center animate-in fade-in duration-500">
            <div className="w-16 h-16 bg-destructive/10 rounded-2xl flex items-center justify-center mb-6 border border-destructive/20">
              <ShieldCheck className="w-8 h-8 text-destructive" />
            </div>
            <h1 className="text-2xl font-black text-foreground tracking-tight">Access Denied</h1>
            <p className="text-muted-foreground font-medium mt-2">This job is assigned to another technician.</p>
            <Link href="/technician/dashboard" className="mt-8 px-6 py-2.5 bg-primary text-primary-foreground rounded-xl font-bold text-sm shadow-lg shadow-primary/20 hover:opacity-90 transition-all">
              Return to Dashboard
            </Link>
        </div>
      );
  }

  const mapQuery = job.address
    ? encodeURIComponent(job.address)
    : `${job.latitude || 5.6037},${job.longitude || -0.1870}`;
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
            <span className="text-muted-foreground text-xs font-medium">#{job.id}</span>
          </div>
          <h1 className="text-2xl font-extrabold text-foreground tracking-tight">{job.name}</h1>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-3">
        <a href={`tel:${job.phone}`} className="flex items-center gap-3 bg-card hover:bg-muted/50 p-4 rounded-xl border border-border transition-colors">
          <div className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center shrink-0">
            <Phone className="w-5 h-5 text-foreground/70"/>
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-foreground">Call Client</p>
            <p className="text-[11px] text-muted-foreground truncate">{job.phone}</p>
          </div>
        </a>
        <a href={mapLink} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 bg-card hover:bg-primary/5 p-4 rounded-xl border border-border transition-colors">
          <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center shrink-0">
            <Navigation className="w-5 h-5 text-primary"/>
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-foreground">Navigate</p>
            <p className="text-[11px] text-muted-foreground truncate">{job.address || "View on map"}</p>
          </div>
        </a>
      </div>

      {/* Job Details Card */}
      <Card>
        <CardHeader className="pb-0">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-muted-foreground" />
            Job Details
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="bg-muted/30 p-4 rounded-lg border border-border/50 mb-4">
            <p className="text-foreground/90 text-sm leading-relaxed">{job.message}</p>
          </div>
          <Table>
            <TableBody>
              <TableRow>
                <TableCell className="text-muted-foreground text-xs font-medium w-32 pl-0">
                  <span className="flex items-center gap-2"><User className="w-3.5 h-3.5" /> Client</span>
                </TableCell>
                <TableCell className="text-sm font-semibold">{job.name}</TableCell>
              </TableRow>
              {job.email && (
                <TableRow>
                  <TableCell className="text-muted-foreground text-xs font-medium pl-0">Email</TableCell>
                  <TableCell className="text-sm">{job.email}</TableCell>
                </TableRow>
              )}
              <TableRow>
                <TableCell className="text-muted-foreground text-xs font-medium pl-0">
                  <span className="flex items-center gap-2"><Phone className="w-3.5 h-3.5" /> Phone</span>
                </TableCell>
                <TableCell className="text-sm">{job.phone}</TableCell>
              </TableRow>
              {job.address && (
                <TableRow>
                  <TableCell className="text-muted-foreground text-xs font-medium pl-0">
                    <span className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5" /> Address</span>
                  </TableCell>
                  <TableCell className="text-sm">{job.address}</TableCell>
                </TableRow>
              )}
              <TableRow>
                <TableCell className="text-muted-foreground text-xs font-medium pl-0">
                  <span className="flex items-center gap-2"><Clock className="w-3.5 h-3.5" /> Received</span>
                </TableCell>
                <TableCell className="text-sm">{format(new Date(job.createdAt), "MMM d, yyyy 'at' h:mm a")}</TableCell>
              </TableRow>
              {job.startedAt && (
                <TableRow>
                  <TableCell className="text-muted-foreground text-xs font-medium pl-0">Started</TableCell>
                  <TableCell className="text-sm">{format(new Date(job.startedAt), "MMM d, yyyy 'at' h:mm a")}</TableCell>
                </TableRow>
              )}
              {job.completedAt && (
                <TableRow>
                  <TableCell className="text-muted-foreground text-xs font-medium pl-0">Completed</TableCell>
                  <TableCell className="text-sm">{format(new Date(job.completedAt), "MMM d, yyyy 'at' h:mm a")}</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Notes Section */}
      <Card>
        <CardHeader className="pb-0">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <FileText className="w-4 h-4 text-muted-foreground" />
            Job Notes
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          {job.notes && (
            <div className="bg-muted/30 p-4 rounded-lg border border-border/50 mb-4">
              <p className="text-foreground/90 text-sm leading-relaxed whitespace-pre-wrap">{job.notes}</p>
            </div>
          )}
          {job.status !== "RESOLVED" && (
            <TechnicianNotesForm jobId={job.id} existingNotes={job.notes || ""} />
          )}
          {!job.notes && job.status === "RESOLVED" && (
            <p className="text-xs text-muted-foreground italic">No notes recorded.</p>
          )}
        </CardContent>
      </Card>

      {/* Action Card */}
      {job.status === "ASSIGNED" && (
        <Card>
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-lg font-bold">Start Job</CardTitle>
            <p className="text-sm text-muted-foreground">Enter the 4-digit code from the client to begin.</p>
          </CardHeader>
          <CardContent>
            <StartJobForm jobId={job.id} />
          </CardContent>
        </Card>
      )}

      {job.status === "IN_PROGRESS" && (
        <Card className="border-primary/30">
          <CardHeader className="text-center pb-2">
            <div className="flex items-center justify-center gap-2 mb-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-500 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
              </span>
              <span className="text-amber-500 text-xs font-bold uppercase tracking-widest">In Progress</span>
            </div>
            <CardTitle className="text-lg font-bold">Complete Job</CardTitle>
            <p className="text-sm text-muted-foreground">
              Started {job.startedAt ? format(new Date(job.startedAt), "h:mm a") : "recently"} — enter the completion code from the client.
            </p>
          </CardHeader>
          <CardContent>
            <CompleteJobForm jobId={job.id} />
          </CardContent>
        </Card>
      )}

      {job.status === "RESOLVED" && (
        <Card className="border-emerald-500/30 bg-emerald-500/5">
          <CardContent className="py-8 text-center">
            <div className="w-14 h-14 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-500/20">
              <CheckCircle className="w-7 h-7 text-emerald-500"/>
            </div>
            <p className="text-lg font-bold text-foreground">Job Completed</p>
            <p className="text-sm text-muted-foreground mt-1">
              {job.completedAt ? `Finished on ${format(new Date(job.completedAt), "MMM d, yyyy 'at' h:mm a")}` : "Successfully resolved"}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
