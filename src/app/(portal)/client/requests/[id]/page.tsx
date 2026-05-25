import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { statusBadgeClasses, statusLabel } from "@/lib/status-colors";
import {
  ArrowLeft,
  Clock,
  CheckCircle,
  MessageSquare,
  User,
  Mail,
  Phone,
  MapPin,
  Wrench,
  FileText,
  DollarSign,
} from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { notFound, redirect } from "next/navigation";
import { ClientEndCodeCard } from "@/components/client/ClientEndCodeCard";

function DetailTable({ rows }: { rows: { icon: React.ReactNode; label: string; value: string }[] }) {
  return (
    <div className="overflow-x-auto">
      <Table>
        <TableBody>
          {rows.map((row, i) => (
            <TableRow key={i}>
              <TableCell className="text-muted-foreground text-[10px] sm:text-xs font-medium w-28 sm:w-40 pl-0 align-top py-2 sm:py-3">
                <span className="flex items-center gap-1.5 sm:gap-2">{row.icon} {row.label}</span>
              </TableCell>
              <TableCell className="text-xs sm:text-sm font-medium text-foreground break-all py-2 sm:py-3">
                {row.value}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function PaymentBadge({ status }: { status: string }) {
  const colors = status === "PAID"
    ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
    : status === "PARTIAL"
    ? "bg-amber-500/10 text-amber-600 border-amber-500/30"
    : "bg-red-500/10 text-red-600 border-red-500/30";
  return (
    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest border ${colors}`}>
      {status}
    </span>
  );
}

function TimelineItem({ label, date, icon, isLast }: { label: string; date: Date; icon: React.ReactNode; isLast?: boolean }) {
  return (
    <div className="flex gap-4">
      <div className="flex flex-col items-center">
        <div className="w-7 h-7 rounded-full bg-primary/10 text-primary border border-primary/30 flex items-center justify-center shrink-0">
          {icon}
        </div>
        {!isLast && <div className="w-px flex-1 bg-border mt-1" />}
      </div>
      <div className="pb-6 min-w-0">
        <p className="text-sm font-semibold text-foreground">{label}</p>
        <p className="text-[11px] text-muted-foreground mt-0.5">
          {format(new Date(date), "MMM d, yyyy 'at' h:mm a")}
        </p>
      </div>
    </div>
  );
}

export default async function ClientRequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();

  if (!session) {
    redirect(`/signin?callbackUrl=/client/requests/${id}`);
  }

  const numericId = parseInt(id);
  let requestData: {
    kind: "inquiry" | "vehicle";
    id: string | number;
    status: string;
    name: string;
    email: string | null;
    phone: string | null;
    message: string;
    address: string | null;
    createdAt: Date;
    startedAt: Date | null;
    completedAt: Date | null;
    startCode: string | null;
    endCode: string | null;
    technician: { name: string | null } | null;
    vehicleMake?: string;
    vehicleModel?: string;
    regNumber?: string;
    serviceType?: string;
    jobId?: string;
    quotedAmount?: number | null;
    approvedAmount?: number | null;
    invoiceNo?: string | null;
    paymentStatus?: string | null;
  } | null = null;

  if (!isNaN(numericId)) {
    const inquiry = await prisma.inquiry.findUnique({
      where: { id: numericId },
      include: { technician: { select: { name: true } } },
    });
    if (inquiry && inquiry.email === session.user.email) {
      requestData = {
        kind: "inquiry",
        id: inquiry.id,
        status: inquiry.status,
        name: inquiry.name,
        email: inquiry.email,
        phone: inquiry.phone,
        message: inquiry.message,
        address: inquiry.address,
        createdAt: inquiry.createdAt,
        startedAt: inquiry.startedAt,
        completedAt: inquiry.completedAt,
        startCode: inquiry.startCode,
        endCode: inquiry.endCode,
        technician: inquiry.technician,
        quotedAmount: inquiry.quotedAmount,
        approvedAmount: inquiry.approvedAmount,
        invoiceNo: inquiry.invoiceNo,
        paymentStatus: inquiry.paymentStatus,
      };
    }
  }

  if (!requestData) {
    const booking = await prisma.vehicleBooking.findUnique({
      where: { id },
      include: { technician: { select: { name: true } } },
    });
    if (booking && booking.email === session.user.email) {
      requestData = {
        kind: "vehicle",
        id: booking.id,
        status: booking.status,
        name: booking.fullName,
        email: booking.email,
        phone: booking.whatsappNumber,
        message: booking.description,
        address: booking.location,
        createdAt: booking.createdAt,
        startedAt: null,
        completedAt: null,
        startCode: null,
        endCode: null,
        technician: booking.technician,
        vehicleMake: booking.vehicleMake,
        vehicleModel: booking.vehicleModel,
        regNumber: booking.regNumber,
        serviceType: booking.serviceType,
        jobId: booking.jobId,
        quotedAmount: booking.quotedAmount,
        approvedAmount: booking.approvedAmount,
        invoiceNo: booking.invoiceNo,
        paymentStatus: booking.paymentStatus,
      };
    }
  }

  if (!requestData) return notFound();

  const isActive = requestData.status === "IN_PROGRESS" || requestData.status === "ASSIGNED";
  const isCompleted = ["RESOLVED", "COMPLETED", "PAID"].includes(requestData.status);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12 max-w-5xl mx-auto">

      {/* Back link */}
      <Link
        href="/client/requests"
        className="inline-flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest hover:text-foreground transition-colors group"
      >
        <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
        Back to Requests
      </Link>

      {/* Header */}
      <div>
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <span className={`text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest border ${statusBadgeClasses(requestData.status)}`}>
            {statusLabel(requestData.status)}
          </span>
          <span className="text-muted-foreground text-xs font-mono">
            {requestData.kind === "vehicle" && requestData.jobId ? `#${requestData.jobId}` : `#${requestData.id}`}
          </span>
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
            requestData.kind === "vehicle"
              ? "bg-amber-500/10 text-amber-600 border-amber-500/30"
              : "bg-blue-500/10 text-blue-600 border-blue-500/30"
          }`}>
            {requestData.kind === "vehicle" ? "Vehicle" : "Service"}
          </span>
        </div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight leading-tight wrap-break-word">
          {requestData.kind === "vehicle"
            ? `${requestData.vehicleMake} ${requestData.vehicleModel}`
            : requestData.message.substring(0, 60)}
        </h1>
      </div>

      {/* Active job indicator */}
      {isActive && (
        <Card className="border-amber-500/30 bg-amber-500/5">
          <CardContent className="py-4 sm:py-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-500 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500" />
                </span>
                <span className="text-xs font-bold uppercase tracking-widest text-amber-600">
                  {requestData.status === "IN_PROGRESS" ? "Work in progress" : "Technician assigned"}
                </span>
              </div>
              {requestData.technician?.name && (
                <span className="text-sm font-medium text-foreground sm:ml-auto">
                  Technician: {requestData.technician.name}
                </span>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Completion card */}
      {isCompleted && (
        <Card className="border-emerald-500/30 bg-emerald-500/5">
          <CardContent className="py-6 sm:py-8 text-center">
            <div className="w-12 h-12 sm:w-14 sm:h-14 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4 border border-emerald-500/20">
              <CheckCircle className="w-6 h-6 sm:w-7 sm:h-7 text-emerald-500" />
            </div>
            <p className="text-base sm:text-lg font-bold text-foreground">Request Completed</p>
            <p className="text-sm text-muted-foreground mt-1">
              {requestData.completedAt
                ? `Resolved on ${format(new Date(requestData.completedAt), "MMM d, yyyy")}`
                : "Successfully resolved"}
            </p>
          </CardContent>
        </Card>
      )}

      {/* End code card */}
      {isActive && requestData.endCode && <ClientEndCodeCard endCode={requestData.endCode} />}

      {/* Message */}
      <Card>
        <CardHeader className="pb-0">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-muted-foreground shrink-0" />
            Message
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="bg-muted/30 p-4 sm:p-6 rounded-lg border border-border/50">
            <p className="text-foreground/90 text-sm leading-relaxed wrap-break-word">{requestData.message}</p>
          </div>
        </CardContent>
      </Card>

      {/* Contact & Timing — side by side on larger screens */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-0">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <User className="w-4 h-4 text-muted-foreground shrink-0" />
              Contact Information
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <DetailTable rows={[
              { icon: <User className="w-4 h-4" />, label: "Name", value: requestData.name },
              ...(requestData.email ? [{ icon: <Mail className="w-4 h-4" />, label: "Email", value: requestData.email }] : []),
              ...(requestData.phone ? [{ icon: <Phone className="w-4 h-4" />, label: "Phone", value: requestData.phone }] : []),
              ...(requestData.address ? [{ icon: <MapPin className="w-4 h-4" />, label: "Location", value: requestData.address }] : []),
            ]} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-0">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <Clock className="w-4 h-4 text-muted-foreground shrink-0" />
              Timing
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <DetailTable rows={[
              { icon: <Clock className="w-4 h-4" />, label: "Submitted", value: format(new Date(requestData.createdAt), "MMM d, yyyy 'at' h:mm a") },
              ...(requestData.startedAt ? [{ icon: <Clock className="w-4 h-4" />, label: "Started", value: format(new Date(requestData.startedAt), "MMM d, yyyy 'at' h:mm a") }] : []),
              ...(requestData.completedAt ? [{ icon: <CheckCircle className="w-4 h-4" />, label: "Completed", value: format(new Date(requestData.completedAt), "MMM d, yyyy 'at' h:mm a") }] : []),
              ...(requestData.technician?.name ? [{ icon: <Wrench className="w-4 h-4" />, label: "Technician", value: requestData.technician.name }] : []),
            ]} />
          </CardContent>
        </Card>
      </div>

      {/* Vehicle-specific details */}
      {requestData.kind === "vehicle" && (
        <Card>
          <CardHeader className="pb-0">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <FileText className="w-4 h-4 text-muted-foreground shrink-0" />
              Vehicle Information
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
          <DetailTable rows={[
            { icon: <Wrench className="w-4 h-4" />, label: "Make", value: requestData.vehicleMake || "—" },
            { icon: <Wrench className="w-4 h-4" />, label: "Model", value: requestData.vehicleModel || "—" },
            ...(requestData.regNumber ? [{ icon: <FileText className="w-4 h-4" />, label: "Registration", value: requestData.regNumber }] : []),
            ...(requestData.serviceType ? [{ icon: <Wrench className="w-4 h-4" />, label: "Service Type", value: requestData.serviceType }] : []),
          ]} />
          </CardContent>
        </Card>
      )}

      {/* Cost & Payment */}
      {(requestData.quotedAmount || requestData.approvedAmount || requestData.invoiceNo) && (
        <Card>
          <CardHeader className="pb-0">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-muted-foreground shrink-0" />
              Cost & Payment
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <DetailTable rows={[
              ...(requestData.quotedAmount != null ? [{ icon: <DollarSign className="w-4 h-4" />, label: "Quoted Amount", value: `GHS ${requestData.quotedAmount.toLocaleString()}` }] : []),
              ...(requestData.approvedAmount != null ? [{ icon: <DollarSign className="w-4 h-4" />, label: "Approved Amount", value: `GHS ${requestData.approvedAmount.toLocaleString()}` }] : []),
              ...(requestData.invoiceNo ? [{ icon: <FileText className="w-4 h-4" />, label: "Invoice #", value: requestData.invoiceNo }] : []),
            ]} />
            {requestData.paymentStatus && (
              <Table>
                <TableBody>
                  <TableRow>
                    <TableCell className="text-muted-foreground text-xs font-medium w-40 pl-0 align-top py-3">
                      <span className="flex items-center gap-2"><DollarSign className="w-4 h-4" /> Payment Status</span>
                    </TableCell>
                    <TableCell className="py-3">
                      <PaymentBadge status={requestData.paymentStatus} />
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      )}

      {/* Timeline */}
      <Card>
        <CardHeader className="pb-0">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <Clock className="w-4 h-4 text-muted-foreground shrink-0" />
            Timeline
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="space-y-0">
            <TimelineItem label="Request submitted" date={requestData.createdAt} icon={<FileText className="w-3 h-3" />} />

            {requestData.technician && (
              <TimelineItem
                label={`Assigned to ${requestData.technician.name}`}
                date={requestData.startedAt || requestData.createdAt}
                icon={<Wrench className="w-3 h-3" />}
              />
            )}

            {requestData.startedAt && (
              <TimelineItem label="Work started" date={requestData.startedAt} icon={<Clock className="w-3 h-3" />} />
            )}

            {requestData.completedAt ? (
              <TimelineItem label="Request completed" date={requestData.completedAt} icon={<CheckCircle className="w-3 h-3" />} isLast />
            ) : (
              <div className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="w-7 h-7 rounded-full border-2 border-dashed border-border flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-muted-foreground/30" />
                  </div>
                </div>
                <div className="pb-6">
                  <p className="text-xs text-muted-foreground italic">Awaiting completion...</p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
