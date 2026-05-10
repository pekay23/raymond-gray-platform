import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Calendar, Mail, Phone, Car, MapPin, ClipboardList, PenTool } from "lucide-react";
import { format } from "date-fns";
import { VehicleStatusDropdown } from "@/components/admin/VehicleStatusDropdown";
import { AssignTech } from "@/components/admin/AssignTech";

export default async function VehicleBookingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session || session.user?.role !== "ADMIN") {
    redirect("/signin");
  }

  const { id } = await params;
  
  const booking = await prisma.vehicleBooking.findUnique({
    where: { id },
    include: { technician: true }
  });

  if (!booking) return notFound();

  return (
    <div className="space-y-6">
      {/* TOP NAVIGATION */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Link href="/admin/dashboard" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition mb-2">
            <ArrowLeft className="w-4 h-4" /> Back to List
          </Link>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground tracking-tight">Booking: {booking.jobId}</h1>
        </div>

        <div className="self-start md:self-auto flex items-center gap-3 bg-card p-2 rounded-xl shadow-sm border border-border">
          <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider pl-2">Status</span>
          <VehicleStatusDropdown id={booking.id} initialStatus={booking.status || "NEW"} />
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">

        {/* LEFT COLUMN: Main Info */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-card rounded-2xl shadow-sm border border-border overflow-hidden">
            <div className="bg-muted/50 p-6 border-b border-border flex flex-col sm:flex-row justify-between sm:items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center shrink-0">
                  <Car className="w-6 h-6" />
                </div>
                <div className="overflow-hidden">
                  <h2 className="text-lg font-bold text-foreground truncate">{booking.fullName}</h2>
                  <p className="text-sm text-primary font-bold">{booking.serviceType}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground text-sm font-medium">
                <Calendar className="w-4 h-4" />
                {format(new Date(booking.createdAt), "PPP")}
              </div>
            </div>

            <div className="p-6 grid gap-6">
              {/* Data Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-muted/30 p-4 rounded-xl border border-border/50">
                <InfoBox icon={<Mail />} label="Email Address" value={booking.email || "N/A"} href={booking.email ? `mailto:${booking.email}` : undefined} />
                <InfoBox icon={<Phone />} label="WhatsApp" value={booking.whatsappNumber} href={`https://wa.me/${booking.whatsappNumber.replace(/[^0-9]/g, "")}`} isExternal />
                <InfoBox icon={<MapPin />} label="Location" value={booking.location} />
                <InfoBox icon={<Calendar />} label="Preferred Date" value={booking.preferredDate || "Anytime"} />
              </div>


              {/* Vehicle Context */}
              <div className="bg-foreground text-background p-5 rounded-xl flex justify-between items-center shadow-lg">
                <div>
                   <h3 className="text-xs font-bold text-background/50 uppercase tracking-wider mb-1">Vehicle Info</h3>
                   <p className="font-bold text-lg">{booking.vehicleMake} {booking.vehicleModel}</p>
                   <p className="text-sm text-background/70">Reg: {booking.regNumber} &bull; Odo: {booking.odometer || 'Unknown'}</p>
                </div>
                <PenTool className="w-10 h-10 text-background/20" />
              </div>


              {/* Issue Description */}
              <div className="bg-muted/50 p-5 rounded-xl border border-border/50 w-full">
                <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-2">
                  <ClipboardList className="w-4 h-4" /> Message
                </h3>
                <div className="w-full">
                  <MessageDisplay message={booking.description} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Job Assignment */}
        <div className="md:col-span-1">
          <div className="bg-card p-6 rounded-2xl shadow-sm border border-border sticky top-6">
            <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-4">
              Assign Technician
            </h3>



            {booking.technician ? (
              <div className="bg-success/10 border border-success/20 p-4 rounded-lg mb-4">
                <p className="text-xs text-success font-bold uppercase mb-1">Technician</p>
                <p className="text-foreground font-bold">{booking.technician.name}</p>
              </div>
            ) : (


              <p className="text-sm text-muted-foreground mb-4 italic">No technician assigned yet.</p>
            )}

            <AssignTech
              inquiryId={booking.id as string}
              currentTechId={booking.technicianId}
              status={booking.status}
              apiUrl={`/api/vehicle-bookings/${booking.id}`}
            />
          </div>
        </div>

      </div>
    </div>
  );
}

interface InfoBoxProps {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
  href?: string;
  isExternal?: boolean;
}

function InfoBox({ icon, label, value, href, isExternal }: InfoBoxProps) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-1 text-muted-foreground/60 shrink-0">{icon}</div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold text-muted-foreground/60 uppercase tracking-wider mb-0.5">{label}</p>
        {href ? (
          <a
            href={href}
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noopener noreferrer" : undefined}
            className="text-sm font-medium text-primary hover:underline block break-all"
          >
            {value}
          </a>
        ) : (
          <p className="text-sm font-medium text-foreground wrap-break-word">{value}</p>
        )}
      </div>
    </div>
  );
}

function MessageDisplay({ message }: { message: string }) {
  const lines = message.split('\n').filter(line => line.trim().length > 0);
  
  // Detection for structured patterns
  const isStructured = lines.some(line => line.includes(':'));
  
  if (!isStructured) {
    return (
      <p className="text-foreground/80 text-sm md:text-base leading-relaxed whitespace-pre-wrap wrap-break-word border-l-2 border-primary/30 pl-3 italic">
        {message}
      </p>
    );
  }

  return (
    <div className="space-y-4 pt-2">
      {lines.map((line, idx) => {
        if (line.includes(':')) {
          const [key, ...vals] = line.split(':');
          const value = vals.join(':').trim();
          
          if (line.toUpperCase() === line || line.startsWith('FROM')) {
            return (
              <div key={idx} className="pb-1 border-b border-primary/10">
                <p className="text-[10px] font-black text-primary uppercase tracking-widest">{line}</p>
              </div>
            );
          }

          return (
            <div key={idx} className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 border-l-2 border-primary/10 pl-3 py-1 group/item hover:border-primary/40 transition-colors">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest pt-0.5">
                {key.trim()}
              </span>
              <span className="sm:col-span-2 text-sm font-bold text-foreground tracking-tight">
                {value || "-"}
              </span>
            </div>
          );
        }
        
        return (
          <p key={idx} className="text-sm text-foreground/80 font-medium pl-3 italic border-l-2 border-primary/10 opacity-70">
            {line}
          </p>
        );
      })}
    </div>
  );
}
