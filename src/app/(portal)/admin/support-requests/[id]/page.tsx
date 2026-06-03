import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Calendar, Mail, Phone, Building, MessageCircle, ClipboardList } from "lucide-react";
import { format } from "date-fns";
import { MessageDisplay } from "@/components/admin/MessageDisplay";
import { SupportRequestControls } from "@/components/admin/SupportRequestControls";

export default async function SupportRequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session || !["ADMIN", "SUPER_ADMIN"].includes(session.user?.role ?? "")) {
    redirect("/signin");
  }

  const { id } = await params;

  const supportRequest = await prisma.supportServiceRequest.findUnique({
    where: { id },
  });

  if (!supportRequest) return notFound();

  const waLink = supportRequest.phone
    ? `https://wa.me/${supportRequest.phone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
        `Hello ${supportRequest.fullName}, this is regarding your support request (Ref: ${supportRequest.ref})...`
      )}`
    : undefined;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500 pb-20">
      {/* TOP NAV */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/support-requests"
            className="flex items-center gap-2 text-[11px] font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition mb-2 group"
          >
            <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" /> Back to Support Requests
          </Link>
          <h1 className="text-3xl font-black text-foreground tracking-tight">Ref: {supportRequest.ref}</h1>
          <p className="text-xs text-muted-foreground font-medium mt-1">Source: {supportRequest.sourceDomain}</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* LEFT: Main info */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-card rounded-2xl shadow-sm border border-border/50 overflow-hidden">
            <div className="bg-muted/10 p-8 border-b border-border/50 flex flex-col sm:flex-row justify-between sm:items-center gap-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-primary/10 text-primary rounded-2xl flex items-center justify-center shrink-0 shadow-inner border border-primary/20">
                  <MessageCircle className="w-7 h-7" />
                </div>
                <div className="overflow-hidden">
                  <h2 className="text-xl font-black text-foreground tracking-tight truncate leading-none mb-1">
                    {supportRequest.fullName}
                  </h2>
                  <p className="text-xs text-primary font-black uppercase tracking-widest">
                    {supportRequest.serviceType || "Support Inquiry"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground text-[11px] font-black uppercase tracking-widest bg-background/50 px-3 py-1.5 rounded-lg border border-border/30">
                <Calendar className="w-3.5 h-3.5" />
                {format(new Date(supportRequest.createdAt), "PPP")}
              </div>
            </div>

            <div className="p-8 grid gap-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 p-6 rounded-2xl border border-border/50 bg-muted/20">
                <InfoBox
                  icon={<Mail />}
                  label="Email Address"
                  value={supportRequest.email || "N/A"}
                  href={supportRequest.email ? `mailto:${supportRequest.email}` : undefined}
                />
                <InfoBox
                  icon={<Phone />}
                  label="Phone"
                  value={supportRequest.phone || "N/A"}
                  href={waLink}
                  isExternal
                />
                <InfoBox icon={<Building />} label="Company" value={supportRequest.company || "N/A"} />
              </div>

              <div className="space-y-4 border-t border-border/30 pt-4">
                <h3 className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] flex items-center gap-2">
                  <ClipboardList className="w-4 h-4 text-primary/50" /> Message
                </h3>
                <div className="bg-muted/10 p-6 sm:p-8 rounded-3xl border border-border/30 relative overflow-hidden w-full">
                  <MessageDisplay message={supportRequest.message} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT: Controls */}
        <div className="lg:col-span-1 space-y-8">
          <div className="bg-card p-8 rounded-2xl shadow-sm border border-border/50 sticky top-8">
            <SupportRequestControls
              id={supportRequest.id}
              initialStatus={supportRequest.status}
              initialNotes={supportRequest.notes}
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
