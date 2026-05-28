import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Calendar, Mail, Phone, User, MessageSquare, Reply, MapPin, ShieldCheck, Activity } from "lucide-react";
import { format } from "date-fns";
import { StatusToggle } from "@/components/admin/StatusToggle";
import { AssignTech } from "@/components/admin/AssignTech";
import { FiscalControls } from "@/components/admin/FiscalControls";

export default async function InquiryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session || !["ADMIN", "SUPER_ADMIN"].includes(session.user?.role ?? "")) {
    redirect("/signin");
  }

  const resolvedParams = await params;
  const inquiryId = parseInt(resolvedParams.id);
  
  if (isNaN(inquiryId)) return notFound();

  const inquiry = await prisma.inquiry.findUnique({
    where: { id: inquiryId },
    include: { technician: true }
  });

  if (!inquiry) return notFound();

  // Generate Map Link if coordinates exist
  const mapLink = inquiry.latitude && inquiry.longitude 
    ? `https://www.google.com/maps/search/?api=1&query=${inquiry.latitude},${inquiry.longitude}`
    : null;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      
      {/* TOP NAVIGATION / HEADER */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-4">
          <Link href="/admin/inquiries" className="inline-flex items-center gap-2 text-[10px] font-black text-muted-foreground uppercase tracking-widest hover:text-primary transition-colors group">
            <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" /> Back to Enquiries
          </Link>
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="bg-foreground text-background text-[10px] font-black px-2.5 py-1 rounded-lg uppercase tracking-widest shadow-xl shadow-foreground/10">
                Enquiry Details
              </span>

              <span className="text-muted-foreground font-bold text-xs uppercase tracking-tighter opacity-50">Ref ID: {inquiry.id}</span>
            </div>
            <h1 className="text-3xl font-extrabold text-foreground tracking-tight">{inquiry.name}</h1>
          </div>
        </div>
        
        <div className="bg-card border border-border px-6 py-4 rounded-2xl shadow-sm flex items-center gap-6">
          <div className="space-y-1">
            <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-60">Status</p>
            <StatusToggle id={inquiry.id} initialStatus={inquiry.status || "PENDING"} />
          </div>
        </div>

      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* LEFT COLUMN: Deep Intel */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-card rounded-2xl shadow-sm border border-border/50 overflow-hidden">
            <div className="p-8 border-b border-border/50 bg-muted/10 flex flex-col sm:flex-row justify-between sm:items-center gap-6">
               <div className="flex items-center gap-5">
                 <div className="w-16 h-16 bg-primary/10 text-primary border border-primary/20 rounded-2xl flex items-center justify-center shadow-lg shadow-primary/5">
                   {inquiry.name ? <span className="text-2xl font-black">{inquiry.name[0].toUpperCase()}</span> : <User className="w-6 h-6" />}
                 </div>
                 <div>
                   <h2 className="text-xl font-extrabold text-foreground tracking-tight leading-none mb-1.5">{inquiry.name}</h2>
                   <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                     <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span>
                     Customer
                   </p>
                 </div>
               </div>
               
               <div className="flex flex-col sm:items-end gap-3">
                 <div className="flex items-center gap-2 text-muted-foreground text-[10px] font-black uppercase tracking-widest opacity-60">
                   <Calendar className="w-3.5 h-3.5" />
                   {format(new Date(inquiry.createdAt), "PPP p")}
                 </div>
                 <a 
                   href={`mailto:${inquiry.email}?subject=Re: Your Enquiry - Raymond Gray&body=Hi ${inquiry.name},%0D%0A%0D%0AThank you for contacting Raymond Gray...`}

                   className="inline-flex items-center justify-center gap-3 bg-foreground text-background px-6 py-2.5 rounded-xl font-black text-xs uppercase tracking-widest hover:opacity-90 transition-all shadow-xl shadow-foreground/10 active:scale-[0.98]"
                 >
                   <Reply className="w-4 h-4 fill-current" /> Send Reply
                 </a>
               </div>
            </div>

            <div className="p-8 grid gap-8">
              {/* Detailed Intel Grid */}
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
                <DetailBox icon={<Mail className="w-4 h-4" />} label="Email Address" value={inquiry.email} href={`mailto:${inquiry.email}`} />
                <DetailBox icon={<Phone className="w-4 h-4" />} label="Phone Number" value={inquiry.phone || "UNSPECIFIED"} href={inquiry.phone ? `tel:${inquiry.phone}` : undefined} />
                {mapLink && (
                  <DetailBox icon={<MapPin className="w-4 h-4" />} label="Location" value="View on Map" href={mapLink} isExternal />
                )}
              </div>


              {/* Message Payload */}
              <div className="space-y-4 pt-4 border-t border-border/30">
                <div className="flex items-center gap-3">
                  <MessageSquare className="w-4 h-4 text-primary opacity-50" />
                  <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Message Content</h3>
                </div>

                <div className="bg-muted/20 p-6 sm:p-8 rounded-3xl border border-border/50 relative overflow-hidden group">
                  <div className="absolute -right-4 -bottom-4 opacity-[0.03] group-hover:opacity-[0.06] transition-opacity pointer-events-none">
                    <MessageSquare className="w-32 h-32" />
                  </div>
                  <MessageDisplay message={inquiry.message} />
                </div>

              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Operational Controls */}
        <div className="lg:col-span-1 space-y-8">
          <div className="bg-card rounded-2xl shadow-sm border border-border/50 overflow-hidden">
            <div className="p-6 border-b border-border/50 bg-muted/10">
              <div className="flex items-center gap-3">
                <Activity className="w-4 h-4 text-primary" />
                <h3 className="text-[10px] font-black text-foreground uppercase tracking-widest">Logistics Module</h3>
              </div>
            </div>

            <div className="p-8 space-y-8">
              <div className="space-y-4">
                {inquiry.technician && !inquiry.autoSuggested ? (
                  <div className="bg-primary/5 border border-primary/20 p-5 rounded-2xl relative overflow-hidden group animate-in fade-in zoom-in-95 duration-300">
                    <div className="absolute -right-2 -bottom-2 opacity-[0.05] group-hover:rotate-12 transition-transform">
                      <ShieldCheck className="w-16 h-16" />
                    </div>
                    <p className="text-[10px] text-primary font-black uppercase tracking-widest mb-2">Active Agent</p>
                    <p className="text-lg font-black text-foreground tracking-tight">{inquiry.technician.name}</p>
                    {inquiry.startCode && (
                      <div className="mt-4 pt-4 border-t border-primary/10">
                        <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-tighter opacity-60">Job Code</p>
                        <p className="font-mono text-xl font-black tracking-[0.3em] text-primary">{inquiry.startCode}</p>
                      </div>
                    )}
                  </div>
                ) : inquiry.technician && inquiry.autoSuggested ? (
                  <div className="bg-amber-500/5 border-2 border-dashed border-amber-500/30 p-5 rounded-2xl relative overflow-hidden group animate-pulse duration-2000">
                    <div className="absolute -right-2 -bottom-2 opacity-10 group-hover:scale-110 transition-transform">
                      <Activity className="w-16 h-16 text-amber-500/50" />
                    </div>
                    <p className="text-[10px] text-amber-600 dark:text-amber-400 font-black uppercase tracking-widest mb-2 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping"></span>
                      Proposed Recommendation
                    </p>
                    <p className="text-lg font-black text-foreground tracking-tight">{inquiry.technician.name}</p>
                    <p className="text-[10px] font-semibold text-muted-foreground mt-2">Selected automatically by category match & active workload capacity.</p>
                  </div>
                ) : (
                  <div className="bg-muted/30 border border-dashed border-border p-6 rounded-2xl text-center">
                    <p className="text-xs font-bold text-muted-foreground italic opacity-50">No technician assigned yet.</p>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-border/30">
                <AssignTech 
                  inquiryId={inquiry.id} 
                  currentTechId={inquiry.technicianId} 
                  autoSuggested={inquiry.autoSuggested}
                  status={inquiry.status}
                />
              </div>
            </div>
          </div>

          <FiscalControls 
             apiUrl={`/api/admin/inquiries/${inquiry.id}`}
             initialQuoted={inquiry.quotedAmount}
             initialApproved={inquiry.approvedAmount}
             initialInvoice={inquiry.invoiceNo}
             initialPaymentStatus={inquiry.paymentStatus}
             initialNotes={inquiry.notes}
          />

        </div>

      </div>
    </div>
  );
}

function DetailBox({ icon, label, value, href, isExternal }: { icon: React.ReactNode; label: string; value: React.ReactNode; href?: string; isExternal?: boolean }) {
  return (
    <div className="space-y-1.5 group">
      <div className="flex items-center gap-2 opacity-60 group-hover:opacity-100 transition-opacity">
        <div className="text-primary">{icon}</div>
        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{label}</p>
      </div>
      {href ? (
        <a 
          href={href} 
          target={isExternal ? "_blank" : undefined}
          rel={isExternal ? "noopener noreferrer" : undefined}
          className="text-sm font-black text-foreground hover:text-primary transition-colors block break-all tracking-tight leading-tight"
        >
          {value}
        </a>
      ) : (
        <p className="text-sm font-black text-foreground wrap-break-word tracking-tight">{value}</p>
      )}
    </div>
  );
}

function MessageDisplay({ message }: { message: string }) {
  const lines = message.split('\n').filter(line => line.trim().length > 0);
  
  // Detection for structured patterns
  const isStructured = lines.some(line => line.includes(':'));
  
  if (!isStructured) {
    return (
      <p className="text-foreground/90 font-medium text-lg italic leading-relaxed whitespace-pre-wrap wrap-break-word relative z-10">
        &quot;{message}&quot;
      </p>
    );
  }

  return (
    <div className="relative z-10 space-y-6">
      {lines.map((line, idx) => {
        if (line.includes(':')) {
          const [key, ...vals] = line.split(':');
          const value = vals.join(':').trim();
          
          // Header detection (all caps or contains certain words)
          if (line.toUpperCase() === line || line.startsWith('FROM')) {
            return (
              <div key={idx} className="pt-2 pb-2 border-b border-primary/10">
                <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">{line}</p>
              </div>
            );
          }

          return (
            <div key={idx} className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-4 group/item">
              <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-60 group-hover/item:opacity-100 transition-opacity pt-1">
                {key.trim()}
              </span>
              <span className="sm:col-span-2 text-sm font-bold text-foreground tracking-tight leading-snug">
                {value || "-"}
              </span>
            </div>
          );
        }
        
        return (
          <p key={idx} className="text-sm font-medium text-foreground/80 italic pl-4 border-l-2 border-primary/20">
            {line}
          </p>
        );
      })}
    </div>
  );
}
