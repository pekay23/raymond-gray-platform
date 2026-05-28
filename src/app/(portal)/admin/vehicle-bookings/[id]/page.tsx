import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Calendar, Mail, Phone, Car, MapPin, ClipboardList, PenTool } from "lucide-react";
import { format } from "date-fns";
import { VehicleStatusDropdown } from "@/components/admin/VehicleStatusDropdown";
import { AssignTech } from "@/components/admin/AssignTech";
import { FiscalControls } from "@/components/admin/FiscalControls";

export default async function VehicleBookingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session || !["ADMIN", "SUPER_ADMIN"].includes(session.user?.role ?? "")) {
    redirect("/signin");
  }

  const { id } = await params;
  
  const booking = await prisma.vehicleBooking.findUnique({
    where: { id },
    include: { technician: true }
  });

  if (!booking) return notFound();

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-20">
      {/* TOP NAVIGATION */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Link href="/admin/dashboard" className="flex items-center gap-2 text-[11px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition mb-2 group">
            <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" /> Back to Ledger
          </Link>
          <h1 className="text-3xl font-black text-foreground tracking-tight">Ref: {booking.jobId}</h1>
        </div>

        <div className="self-start md:self-auto flex items-center gap-3 bg-card p-2 px-4 rounded-xl shadow-sm border border-border/60">
          <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest pl-2 opacity-60">Workflow Status</span>
          <VehicleStatusDropdown id={booking.id} initialStatus={booking.status || "NEW"} />
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">

        {/* LEFT COLUMN: Main Info */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-card rounded-2xl shadow-sm border border-border/50 overflow-hidden">
            <div className="bg-muted/10 p-8 border-b border-border/50 flex flex-col sm:flex-row justify-between sm:items-center gap-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-primary/10 text-primary rounded-2xl flex items-center justify-center shrink-0 shadow-inner border border-primary/20">
                  <Car className="w-7 h-7" />
                </div>
                <div className="overflow-hidden">
                  <h2 className="text-xl font-black text-foreground tracking-tight truncate leading-none mb-1">{booking.fullName}</h2>
                  <p className="text-xs text-primary font-black uppercase tracking-widest">{booking.serviceType}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground text-[11px] font-black uppercase tracking-widest bg-background/50 px-3 py-1.5 rounded-lg border border-border/30">
                <Calendar className="w-3.5 h-3.5" />
                {format(new Date(booking.createdAt), "PPP")}
              </div>
            </div>

            <div className="p-8 grid gap-8">
              {/* Data Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 p-6 rounded-2xl border border-border/50 bg-muted/20">
                <InfoBox icon={<Mail />} label="Email Address" value={booking.email || "N/A"} href={booking.email ? `mailto:${booking.email}` : undefined} />
                <InfoBox icon={<Phone />} label="WhatsApp" value={booking.whatsappNumber} href={`https://wa.me/${booking.whatsappNumber.replace(/[^0-9]/g, "")}`} isExternal />
                <InfoBox icon={<MapPin />} label="Location" value={booking.location} />
                <InfoBox icon={<Calendar />} label="Preferred Date" value={booking.preferredDate || "Anytime"} />
              </div>


              {/* Vehicle Context */}
              <div className="bg-slate-900 text-slate-50 p-6 rounded-2xl flex justify-between items-center shadow-2xl relative overflow-hidden group">
                 <div className="absolute right-0 top-0 opacity-10 group-hover:opacity-20 transition-opacity">
                    <Car className="w-40 h-40 -mr-10 -mt-10 rotate-12 text-white" />
                 </div>
                 <div className="relative z-10">
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2"><PenTool className="w-3.5 h-3.5" /> Vehicle Asset Data</h3>
                    <p className="font-black text-2xl tracking-tight">{booking.vehicleMake} {booking.vehicleModel}</p>
                    <p className="text-sm font-bold text-slate-400 mt-1 flex items-center gap-3">
                       <span className="bg-slate-800 px-2 py-0.5 rounded font-mono text-white">{booking.regNumber}</span>
                       <span>&bull;</span>
                       <span>Odo: {booking.odometer || 'N/A'}</span>
                    </p>
                 </div>
              </div>


              {/* Issue Description */}
              <div className="space-y-4 border-t border-border/30 pt-4">
                <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] flex items-center gap-2">
                  <ClipboardList className="w-4 h-4 text-primary/50" /> Narrative & Requests
                </h3>
                <div className="bg-muted/10 p-6 sm:p-8 rounded-3xl border border-border/30 relative overflow-hidden w-full">
                  <MessageDisplay message={booking.description} />
                </div>
              </div>

              {/* Uploaded Photos */}
              {booking.photoUrls && booking.photoUrls.length > 0 && (
                <div className="space-y-4 border-t border-border/30 pt-4">
                  <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] flex items-center gap-2">
                    <ClipboardList className="w-4 h-4 text-primary/50" /> Uploaded Media
                  </h3>
                  <div className="flex flex-wrap gap-4">
                    {booking.photoUrls.map((url, idx) => (
                      <div key={idx} className="relative w-32 h-32 rounded-xl overflow-hidden border border-border/50">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img 
                          src={url} 
                          alt={`Vehicle service photo ${idx + 1} for job ${booking.jobId}`} 
                          className="object-cover w-full h-full hover:scale-105 transition-transform" 
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Operations & Finance */}
        <div className="lg:col-span-1 space-y-8">
          {/* Section 1: Assignment */}
          <div className="bg-card p-8 rounded-2xl shadow-sm border border-border/50 sticky top-8">
            <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-6 opacity-70">
              Logistics Command
            </h3>

            {booking.technician ? (
              <div className="bg-emerald-500/5 border border-emerald-500/10 p-5 rounded-2xl mb-6">
                <p className="text-[10px] text-emerald-600 font-black uppercase tracking-widest mb-2">Active Specialist</p>
                <p className="text-lg font-black text-foreground tracking-tight">{booking.technician.name}</p>
              </div>
            ) : (
              <div className="bg-muted/30 border border-dashed border-border/50 p-6 rounded-2xl mb-6 text-center">
                 <p className="text-xs font-bold text-muted-foreground italic opacity-50">No specialist allocated yet.</p>
              </div>
            )}

            <AssignTech
              inquiryId={booking.id as string}
              currentTechId={booking.technicianId}
              status={booking.status}
              apiUrl={`/api/vehicle-bookings/${booking.id}`}
            />
          </div>

          {/* Section 2: Fiscal Controls */}
          <FiscalControls 
             apiUrl={`/api/vehicle-bookings/${booking.id}`}
             initialQuoted={booking.quotedAmount}
             initialApproved={booking.approvedAmount}
             initialInvoice={booking.invoiceNo}
             initialPaymentStatus={booking.paymentStatus}
             initialNotes={booking.notes}
          />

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
    <div className="flex items-start gap-4 group">
      <div className="mt-1 text-primary opacity-60 shrink-0 group-hover:opacity-100 transition-opacity">{icon}</div>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1 opacity-70">{label}</p>
        {href ? (
          <a
            href={href}
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noopener noreferrer" : undefined}
            className="text-sm font-black text-foreground hover:text-primary transition-colors block break-all tracking-tight"
          >
            {value}
          </a>
        ) : (
          <p className="text-sm font-black text-foreground wrap-break-word tracking-tight">{value}</p>
        )}
      </div>
    </div>
  );
}

function MessageDisplay({ message }: { message: string }) {
  const lines = message.split('\n').filter(line => line.trim().length > 0);
  
  const isStructured = lines.some(line => line.includes(':'));
  
  if (!isStructured) {
    return (
      <p className="text-foreground/90 text-lg font-medium italic leading-relaxed whitespace-pre-wrap wrap-break-word border-l-2 border-primary/30 pl-5 relative z-10">
        &quot;{message}&quot;
      </p>
    );
  }

  return (
    <div className="space-y-6 pt-2 relative z-10">
      {lines.map((line, idx) => {
        if (line.includes(':')) {
          const [key, ...vals] = line.split(':');
          const value = vals.join(':').trim();
          
          if (line.toUpperCase() === line || line.startsWith('FROM')) {
            return (
              <div key={idx} className="pb-2 border-b border-primary/10">
                <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">{line}</p>
              </div>
            );
          }

          return (
            <div key={idx} className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-6 group/item border-l-2 border-transparent hover:border-primary/20 transition-all pl-4">
              <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest pt-1 opacity-60 group-hover/item:opacity-100 transition-opacity">
                {key.trim()}
              </span>
              <span className="sm:col-span-2 text-sm font-bold text-foreground tracking-tight leading-snug">
                {value || "-"}
              </span>
            </div>
          );
        }
        
        return (
          <p key={idx} className="text-sm font-medium text-foreground/80 italic pl-6 border-l-2 border-primary/10 opacity-80">
            {line}
          </p>
        );
      })}
    </div>
  );
}
