import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Mail, Phone, Car, MapPin, ClipboardList, PenTool } from "lucide-react";
import { format } from "date-fns";
import { VehicleStatusDropdown } from "@/components/admin/VehicleStatusDropdown";
import { AssignTech } from "@/components/admin/AssignTech";

export default async function VehicleBookingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  const booking = await prisma.vehicleBooking.findUnique({
    where: { id },
    include: { technician: true }
  });

  if (!booking) return notFound();

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto">
      {/* TOP NAVIGATION */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Link href="/admin/dashboard" className="flex items-center gap-2 text-slate-500 hover:text-slate-900 transition mb-2">
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </Link>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900">Vehicle Job: {booking.jobId}</h1>
        </div>
        <div className="self-start md:self-auto flex items-center gap-3 bg-white p-2 rounded-xl shadow-sm border border-slate-200">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider pl-2">Status</span>
          <VehicleStatusDropdown id={booking.id} initialStatus={booking.status || "NEW"} />
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        
        {/* LEFT COLUMN: Main Info */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="bg-slate-50 p-6 border-b border-slate-200 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center shrink-0">
                  <Car className="w-6 h-6" />
                </div>
                <div className="overflow-hidden">
                  <h2 className="text-lg font-bold text-slate-900 truncate">{booking.fullName}</h2>
                  <p className="text-sm text-purple-600 font-bold">{booking.serviceType}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-slate-500 text-sm font-medium">
                <Calendar className="w-4 h-4" />
                {format(new Date(booking.createdAt), "PPP")}
              </div>
            </div>

            <div className="p-6 grid gap-6">
              {/* Data Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                <InfoBox icon={<Mail />} label="Email" value={booking.email || "N/A"} href={booking.email ? `mailto:${booking.email}` : undefined} />
                <InfoBox icon={<Phone />} label="WhatsApp" value={booking.whatsappNumber} href={`https://wa.me/${booking.whatsappNumber.replace(/[^0-9]/g, "")}`} isExternal />
                <InfoBox icon={<MapPin />} label="Location" value={booking.location} />
                <InfoBox icon={<Calendar />} label="Preferred Date" value={booking.preferredDate || "As soon as possible"} />
              </div>

              {/* Vehicle Context */}
              <div className="bg-slate-900 text-white p-5 rounded-xl border border-slate-800 flex justify-between items-center shadow-lg shadow-slate-900/10">
                <div>
                   <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Vehicle Details</h3>
                   <p className="font-bold text-lg">{booking.vehicleMake} {booking.vehicleModel}</p>
                   <p className="text-sm text-slate-300">Reg: {booking.regNumber} &bull; Odo: {booking.odometer || 'Unknown'}</p>
                </div>
                <PenTool className="w-10 h-10 text-slate-700" />
              </div>

              {/* Issue Description */}
              <div className="bg-slate-50 p-5 rounded-xl border border-slate-100 w-full">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                  <ClipboardList className="w-4 h-4" /> Issue Description
                </h3>
                <div className="w-full">
                  <p className="text-slate-800 text-sm md:text-base leading-relaxed whitespace-pre-wrap break-words border-l-2 border-purple-200 pl-3 italic">
                    {booking.description}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Job Assignment */}
        <div className="md:col-span-1">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 sticky top-6">
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">
              Technician Assignment
            </h3>
            
            {booking.technician ? (
              <div className="bg-green-50 border border-green-100 p-4 rounded-lg mb-4">
                <p className="text-xs text-green-600 font-bold uppercase mb-1">Assigned To</p>
                <p className="text-slate-900 font-bold">{booking.technician.name}</p>
              </div>
            ) : (
              <p className="text-sm text-slate-500 mb-4 italic">No technician assigned yet.</p>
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

function InfoBox({ icon, label, value, href, isExternal }: any) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-1 text-slate-400 shrink-0">{icon}</div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-0.5">{label}</p>
        {href ? (
          <a 
            href={href} 
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? "noopener noreferrer" : undefined}
            className="text-sm font-medium text-blue-600 hover:underline block break-all"
          >
            {value}
          </a>
        ) : (
          <p className="text-sm font-medium text-slate-900 break-words">{value}</p>
        )}
      </div>
    </div>
  );
}
