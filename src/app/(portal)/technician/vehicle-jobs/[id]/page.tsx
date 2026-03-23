import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { MapPin, Phone, ArrowLeft, Car, Mail, Calendar, ClipboardList } from "lucide-react";
import Link from "next/link";
import { TechVehicleStatusAction } from "@/components/technician/TechVehicleStatusAction";

export default async function TechVehicleJobPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  
  const job = await prisma.vehicleBooking.findUnique({ where: { id } });
  
  if (!job) return <div className="p-8 text-foreground">Job Not Found</div>;

  // Ensure strict string comparison for IDs
  if (job.technicianId !== session?.user.id) {
      return (
        <div className="p-8 text-center min-h-screen flex flex-col items-center justify-center">
            <h1 className="text-xl font-bold text-destructive">Unauthorized Access</h1>
            <p className="text-muted-foreground mt-2">This job is assigned to another technician.</p>
            <p className="text-xs text-muted-foreground/60 mt-4">Job ID: {job.id}</p>
            <Link href="/technician/dashboard" className="mt-6 text-primary hover:underline">
              Return to Dashboard
            </Link>
        </div>
      );
  }

  // Generate Map Link
  const mapQuery = encodeURIComponent(`${job.location}, Accra, Ghana`);
  const mapLink = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;

  return (
    <div className="p-4 md:p-6 max-w-lg mx-auto space-y-6">
      <Link href="/technician/dashboard" className="flex items-center gap-2 text-muted-foreground font-bold mb-4 hover:text-foreground transition">
        <ArrowLeft className="w-5 h-5" /> Back to Dashboard
      </Link>

      <div className="bg-card rounded-2xl shadow-lg border border-border overflow-hidden">

        {/* Header */}
        <div className="bg-primary p-6 text-primary-foreground">
          <h1 className="text-2xl font-bold mb-1">Vehicle Job #{job.jobId}</h1>
          <p className="text-primary-foreground/70 text-sm">Client: {job.fullName}</p>
        </div>

        <div className="p-6 space-y-6">

          {/* Contact & Map Actions */}
          <div className="grid grid-cols-2 gap-4">
            <a href={`https://wa.me/${job.whatsappNumber.replace(/[^0-9]/g, "")}`} className="flex flex-col items-center justify-center bg-muted/50 hover:bg-muted p-4 rounded-xl border border-border transition">
              <Phone className="w-6 h-6 text-foreground/70 mb-2"/>
              <span className="text-sm font-bold text-foreground/70 text-center">WhatsApp<br/><span className="text-xs font-normal">{job.whatsappNumber}</span></span>
            </a>
            <a href={mapLink} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center justify-center bg-info/10 hover:bg-info/20 p-4 rounded-xl border border-info/30 transition">
              <MapPin className="w-6 h-6 text-info mb-2"/>
              <span className="text-sm font-bold text-info text-center">Navigate<br/><span className="text-xs font-normal line-clamp-1 break-all">{job.location}</span></span>
            </a>
          </div>

          {/* Vehicle Context */}
          <div className="bg-foreground text-background p-5 rounded-xl flex justify-between items-center shadow-lg">
            <div>
               <h3 className="text-xs font-bold text-background/50 uppercase tracking-wider mb-1">Vehicle Details</h3>
               <p className="font-bold text-lg">{job.vehicleMake} {job.vehicleModel}</p>
               <p className="text-sm text-background/70">Reg: {job.regNumber}</p>
            </div>
            <Car className="w-10 h-10 text-background/20" />
          </div>

          {/* Job Details */}
          <div>
            <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">Job Description</h3>
            <div className="bg-muted/50 p-4 rounded-lg border border-border/50">
               <div className="mb-3 pb-3 border-b border-border">
                   <p className="text-sm font-bold text-primary">{job.serviceType}</p>
               </div>
              <p className="text-foreground/80 text-sm leading-relaxed whitespace-pre-wrap">
                {job.description}
              </p>
            </div>
          </div>

          {/* JOB ACTION CARD */}
          <div className="bg-muted/50 border border-border p-6 rounded-2xl shadow-sm">
             <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-4 text-center">Update Progress</h3>
             <TechVehicleStatusAction jobId={job.id} currentStatus={job.status} />
          </div>

        </div>
      </div>
    </div>
  );
}
