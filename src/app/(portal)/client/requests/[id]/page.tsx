import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { statusBadgeClasses, statusLabel } from "@/lib/status-colors";
import {
  ArrowLeft,
  ShieldCheck,
  Clock,
  CheckCircle,
  MessageSquare,
  User,
  Mail,
  Phone,
  MapPin,
  Wrench,
  FileText,
  Copy,
  DollarSign,
} from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { notFound, redirect } from "next/navigation";
import { ClientEndCodeCard } from "@/components/client/ClientEndCodeCard";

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

  // Try inquiry first (numeric IDs)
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

  // Try vehicle booking (cuid IDs)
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

  const isActive =
    requestData.status === "IN_PROGRESS" || requestData.status === "ASSIGNED";
  const isCompleted =
    requestData.status === "RESOLVED" ||
    requestData.status === "COMPLETED" ||
    requestData.status === "PAID";

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-12">
      {/* Back link */}
      <Link
        href="/client/requests"
        className="inline-flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest hover:text-foreground transition-colors group"
      >
        <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
        Back to Requests
      </Link>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span
              className={`text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest border ${statusBadgeClasses(requestData.status)}`}
            >
              {statusLabel(requestData.status)}
            </span>
            <span className="text-muted-foreground text-xs font-medium">
              {requestData.kind === "vehicle" && requestData.jobId
                ? `#${requestData.jobId}`
                : `#${requestData.id}`}
            </span>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                requestData.kind === "vehicle"
                  ? "bg-amber-500/10 text-amber-600 border-amber-500/30"
                  : "bg-blue-500/10 text-blue-600 border-blue-500/30"
              }`}
            >
              {requestData.kind === "vehicle" ? "Vehicle" : "Service"}
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-foreground tracking-tight">
            {requestData.kind === "vehicle"
              ? `${requestData.vehicleMake} ${requestData.vehicleModel}`
              : requestData.message.substring(0, 60)}
          </h1>
        </div>
      </div>

      {/* Active job indicator */}
      {isActive && (
        <Card className="border-amber-500/30 bg-amber-500/5">
          <CardContent className="py-6 flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-500 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500" />
              </span>
              <span className="text-amber-600 text-xs font-bold uppercase tracking-widest">
                {requestData.status === "IN_PROGRESS"
                  ? "Work in progress"
                  : "Technician assigned"}
              </span>
            </div>
            {requestData.technician?.name && (
              <span className="text-sm text-foreground font-medium ml-auto">
                Technician: {requestData.technician.name}
              </span>
            )}
          </CardContent>
        </Card>
      )}

      {/* Completion card */}
      {isCompleted && (
        <Card className="border-emerald-500/30 bg-emerald-500/5">
          <CardContent className="py-8 text-center">
            <div className="w-14 h-14 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-emerald-500/20">
              <CheckCircle className="w-7 h-7 text-emerald-500" />
            </div>
            <p className="text-lg font-bold text-foreground">
              Request Completed
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              {requestData.completedAt
                ? `Resolved on ${format(new Date(requestData.completedAt), "MMM d, yyyy 'at' h:mm a")}`
                : "Successfully resolved"}
            </p>
          </CardContent>
        </Card>
      )}

      {/* End code card — shown when job is active and has an end code */}
      {isActive && requestData.endCode && (
        <ClientEndCodeCard endCode={requestData.endCode} />
      )}

      {/* Request Details */}
      <Card>
        <CardHeader className="pb-0">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-muted-foreground" />
            Request Details
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="bg-muted/30 p-4 rounded-lg border border-border/50 mb-4">
            <p className="text-foreground/90 text-sm leading-relaxed">
              {requestData.message}
            </p>
          </div>
          <Table>
            <TableBody>
              <TableRow>
                <TableCell className="text-muted-foreground text-xs font-medium w-32 pl-0">
                  <span className="flex items-center gap-2">
                    <User className="w-3.5 h-3.5" /> Name
                  </span>
                </TableCell>
                <TableCell className="text-sm font-semibold">
                  {requestData.name}
                </TableCell>
              </TableRow>
              {requestData.email && (
                <TableRow>
                  <TableCell className="text-muted-foreground text-xs font-medium pl-0">
                    <span className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5" /> Email
                    </span>
                  </TableCell>
                  <TableCell className="text-sm">
                    {requestData.email}
                  </TableCell>
                </TableRow>
              )}
              {requestData.phone && (
                <TableRow>
                  <TableCell className="text-muted-foreground text-xs font-medium pl-0">
                    <span className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5" /> Phone
                    </span>
                  </TableCell>
                  <TableCell className="text-sm">
                    {requestData.phone}
                  </TableCell>
                </TableRow>
              )}
              {requestData.address && (
                <TableRow>
                  <TableCell className="text-muted-foreground text-xs font-medium pl-0">
                    <span className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5" /> Location
                    </span>
                  </TableCell>
                  <TableCell className="text-sm">
                    {requestData.address}
                  </TableCell>
                </TableRow>
              )}
              <TableRow>
                <TableCell className="text-muted-foreground text-xs font-medium pl-0">
                  <span className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5" /> Submitted
                  </span>
                </TableCell>
                <TableCell className="text-sm">
                  {format(
                    new Date(requestData.createdAt),
                    "MMM d, yyyy 'at' h:mm a"
                  )}
                </TableCell>
              </TableRow>
              {requestData.technician?.name && (
                <TableRow>
                  <TableCell className="text-muted-foreground text-xs font-medium pl-0">
                    <span className="flex items-center gap-2">
                      <Wrench className="w-3.5 h-3.5" /> Technician
                    </span>
                  </TableCell>
                  <TableCell className="text-sm font-semibold">
                    {requestData.technician.name}
                  </TableCell>
                </TableRow>
              )}
              {requestData.startedAt && (
                <TableRow>
                  <TableCell className="text-muted-foreground text-xs font-medium pl-0">
                    Started
                  </TableCell>
                  <TableCell className="text-sm">
                    {format(
                      new Date(requestData.startedAt),
                      "MMM d, yyyy 'at' h:mm a"
                    )}
                  </TableCell>
                </TableRow>
              )}
              {requestData.completedAt && (
                <TableRow>
                  <TableCell className="text-muted-foreground text-xs font-medium pl-0">
                    Completed
                  </TableCell>
                  <TableCell className="text-sm">
                    {format(
                      new Date(requestData.completedAt),
                      "MMM d, yyyy 'at' h:mm a"
                    )}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Vehicle-specific details */}
      {requestData.kind === "vehicle" && (
        <Card>
          <CardHeader className="pb-0">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <FileText className="w-4 h-4 text-muted-foreground" />
              Vehicle Information
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <Table>
              <TableBody>
                <TableRow>
                  <TableCell className="text-muted-foreground text-xs font-medium w-32 pl-0">
                    Make
                  </TableCell>
                  <TableCell className="text-sm font-semibold">
                    {requestData.vehicleMake}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="text-muted-foreground text-xs font-medium pl-0">
                    Model
                  </TableCell>
                  <TableCell className="text-sm font-semibold">
                    {requestData.vehicleModel}
                  </TableCell>
                </TableRow>
                {requestData.regNumber && (
                  <TableRow>
                    <TableCell className="text-muted-foreground text-xs font-medium pl-0">
                      Registration
                    </TableCell>
                    <TableCell className="text-sm font-semibold font-mono tracking-wider">
                      {requestData.regNumber}
                    </TableCell>
                  </TableRow>
                )}
                {requestData.serviceType && (
                  <TableRow>
                    <TableCell className="text-muted-foreground text-xs font-medium pl-0">
                      Service Type
                    </TableCell>
                    <TableCell className="text-sm">
                      {requestData.serviceType}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Financial Details — shown when any cost data exists */}
      {(requestData.quotedAmount || requestData.approvedAmount || requestData.invoiceNo) && (
        <Card>
          <CardHeader className="pb-0">
            <CardTitle className="text-sm font-bold flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-muted-foreground" />
              Cost & Payment
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <Table>
              <TableBody>
                {requestData.quotedAmount != null && (
                  <TableRow>
                    <TableCell className="text-muted-foreground text-xs font-medium w-32 pl-0">
                      Quoted
                    </TableCell>
                    <TableCell className="text-sm font-semibold tabular-nums">
                      GHS {requestData.quotedAmount.toLocaleString()}
                    </TableCell>
                  </TableRow>
                )}
                {requestData.approvedAmount != null && (
                  <TableRow>
                    <TableCell className="text-muted-foreground text-xs font-medium pl-0">
                      Approved
                    </TableCell>
                    <TableCell className="text-sm font-semibold tabular-nums">
                      GHS {requestData.approvedAmount.toLocaleString()}
                    </TableCell>
                  </TableRow>
                )}
                {requestData.invoiceNo && (
                  <TableRow>
                    <TableCell className="text-muted-foreground text-xs font-medium pl-0">
                      Invoice #
                    </TableCell>
                    <TableCell className="text-sm font-mono">
                      {requestData.invoiceNo}
                    </TableCell>
                  </TableRow>
                )}
                {requestData.paymentStatus && (
                  <TableRow>
                    <TableCell className="text-muted-foreground text-xs font-medium pl-0">
                      Payment
                    </TableCell>
                    <TableCell>
                      <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest border ${
                        requestData.paymentStatus === "PAID"
                          ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                          : requestData.paymentStatus === "PARTIAL"
                          ? "bg-amber-500/10 text-amber-600 border-amber-500/30"
                          : "bg-red-500/10 text-red-600 border-red-500/30"
                      }`}>
                        {requestData.paymentStatus}
                      </span>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Timeline */}
      <Card>
        <CardHeader className="pb-0">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <Clock className="w-4 h-4 text-muted-foreground" />
            Timeline
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="relative pl-6 space-y-6">
            {/* Submitted */}
            <TimelineItem
              label="Request submitted"
              date={requestData.createdAt}
              icon={<FileText className="w-3 h-3" />}
              active
            />

            {/* Assigned */}
            {requestData.technician && (
              <TimelineItem
                label={`Assigned to ${requestData.technician.name}`}
                date={requestData.startedAt || requestData.createdAt}
                icon={<Wrench className="w-3 h-3" />}
                active
              />
            )}

            {/* Started */}
            {requestData.startedAt && (
              <TimelineItem
                label="Work started"
                date={requestData.startedAt}
                icon={<Clock className="w-3 h-3" />}
                active
              />
            )}

            {/* Completed */}
            {requestData.completedAt && (
              <TimelineItem
                label="Request completed"
                date={requestData.completedAt}
                icon={<CheckCircle className="w-3 h-3" />}
                active
              />
            )}

            {/* Pending dot */}
            {!isCompleted && (
              <div className="relative flex items-center gap-3">
                <div className="absolute -left-6 top-0 w-5 h-5 rounded-full border-2 border-dashed border-border flex items-center justify-center bg-background">
                  <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/30" />
                </div>
                <span className="text-xs text-muted-foreground italic">
                  Awaiting completion…
                </span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function TimelineItem({
  label,
  date,
  icon,
  active,
}: {
  label: string;
  date: Date;
  icon: React.ReactNode;
  active?: boolean;
}) {
  return (
    <div className="relative flex items-start gap-3">
      <div
        className={`absolute -left-6 top-0 w-5 h-5 rounded-full flex items-center justify-center ${
          active
            ? "bg-primary/10 text-primary border border-primary/30"
            : "bg-muted text-muted-foreground border border-border"
        }`}
      >
        {icon}
      </div>
      {/* Connecting line */}
      <div className="absolute left-[-14px] top-5 w-px h-full bg-border" />
      <div>
        <p className="text-sm font-semibold text-foreground">{label}</p>
        <p className="text-[11px] text-muted-foreground">
          {format(new Date(date), "MMM d, yyyy 'at' h:mm a")}
        </p>
      </div>
    </div>
  );
}
