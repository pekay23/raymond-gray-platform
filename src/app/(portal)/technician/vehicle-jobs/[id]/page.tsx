import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { MapPin, Phone, ArrowLeft, Car, Mail, Calendar, ClipboardList } from "lucide-react";
import Link from "next/link";
import { TechVehicleStatusAction } from "@/components/technician/TechVehicleStatusAction";

export default async function TechVehicleJobPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  
  const job = await prisma.vehicleBooking.findUnique({ where: { id } });
  
  if (!job) return <div className="p-8">Job Not Found</div>;

  // Ensure strict string comparison for IDs
  if (job.technicianId !== session?.user.id) {
      return (
        <div className="p-8 text-center min-h-screen flex flex-col items-center justify-center">
            <h1 className="text-xl font-bold text-red-600">Unauthorized Access</h1>
            <p className="text-slate-600 mt-2">This job is assigned to another technician.</p>
            <p className="text-xs text-slate-400 mt-4">Job ID: {job.id}</p>
            <Link href="/technician/dashboard" className="mt-6 text-blue-600 hover:underline">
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
      <Link href="/technician/dashboard" className="flex items-center gap-2 text-slate-500 font-bold mb-4 hover:text-slate-800 transition">
        <ArrowLeft className="w-5 h-5" /> Back to Dashboard
      </Link>

      <div className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden">
        
        {/* Header */}
        <div className="bg-purple-600 p-6 text-white">
          <h1 className="text-2xl font-bold mb-1">Vehicle Job #{job.jobId}</h1>
          <p className="text-purple-100 text-sm">Client: {job.fullName}</p>
        </div>
        
        <div className="p-6 space-y-6">
          
          {/* Contact & Map Actions */}
          <div className="grid grid-cols-2 gap-4">
            <a href={`https://wa.me/${job.whatsappNumber.replace(/[^0-9]/g, "")}`} className="flex flex-col items-center justify-center bg-slate-50 hover:bg-slate-100 p-4 rounded-xl border border-slate-200 transition">
              <Phone className="w-6 h-6 text-slate-700 mb-2"/>
              <span className="text-sm font-bold text-slate-700 text-center">WhatsApp<br/><span className="text-xs font-normal">{job.whatsappNumber}</span></span>
            </a>
            <a href={mapLink} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center justify-center bg-blue-50 hover:bg-blue-100 p-4 rounded-xl border border-blue-200 transition">
              <MapPin className="w-6 h-6 text-blue-600 mb-2"/>
              <span className="text-sm font-bold text-blue-600 text-center">Navigate<br/><span className="text-xs font-normal line-clamp-1 break-all">{job.location}</span></span>
            </a>
          </div>

          {/* Vehicle Context */}
          <div className="bg-slate-900 text-white p-5 rounded-xl border border-slate-800 flex justify-between items-center shadow-lg shadow-slate-900/10">
            <div>
               <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Vehicle Details</h3>
               <p className="font-bold text-lg">{job.vehicleMake} {job.vehicleModel}</p>
               <p className="text-sm text-slate-300">Reg: {job.regNumber}</p>
            </div>
            <Car className="w-10 h-10 text-slate-700" />
          </div>

          {/* Job Details */}
          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Job Description</h3>
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
               <div className="mb-3 pb-3 border-b border-slate-200">
                   <p className="text-sm font-bold text-purple-600">{job.serviceType}</p>
               </div>
              <p className="text-slate-800 text-sm leading-relaxed whitespace-pre-wrap">
                {job.description}
              </p>
            </div>
          </div>

          {/* JOB ACTION CARD */}
          <div className="bg-slate-50 border border-slate-200 p-6 rounded-2xl shadow-sm">
             <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4 text-center">Update Progress</h3>
             <TechVehicleStatusAction jobId={job.id} currentStatus={job.status} />
          </div>

        </div>
      </div>
    </div>
  );
}
