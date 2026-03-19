import { auth } from "@/lib/auth";
import { Mail, Shield, FileText, ChevronRight, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { format } from "date-fns";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

export default async function ClientProfilePage() {
  const session = await auth();

  if (!session) {
    return (
      <div className="p-12 text-center">
        <ShieldCheck className="w-12 h-12 text-destructive mx-auto mb-4 opacity-50" />
        <h3 className="text-xl font-bold text-foreground">Access Denied</h3>
        <p className="text-muted-foreground mt-2">You do not have permission to view this page.</p>
      </div>
    );
  }

  const reports = await prisma.discoveryReport.findMany({
    where: { clientId: session.user.id },
    orderBy: { createdAt: "desc" },
  });

  const initials = session.user.name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) ?? "U";

  return (
    <div className="max-w-2xl mx-auto pb-20 space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">

      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground tracking-tight">My Profile</h1>
        <p className="text-muted-foreground text-sm mt-1">Your account information and linked reports.</p>
      </div>

      {/* Avatar + Name */}
      <div className="flex items-center gap-4">
        <Avatar className="h-14 w-14 rounded-xl">
          <AvatarFallback className="rounded-xl bg-primary text-primary-foreground text-lg font-bold">
            {initials}
          </AvatarFallback>
        </Avatar>
        <div>
          <p className="text-base font-semibold text-foreground leading-tight">{session.user.name}</p>
          <Badge variant="secondary" className="mt-1 capitalize">
            {session.user.role?.toLowerCase()}
          </Badge>
        </div>
      </div>

      <Separator />

      {/* Account Details */}
      <div className="space-y-5">
        <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Account Details</h2>

        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-md bg-muted flex items-center justify-center shrink-0">
              <Mail className="w-4 h-4 text-muted-foreground" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">Email address</p>
              <p className="text-sm font-medium text-foreground">{session.user.email || "—"}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-md bg-muted flex items-center justify-center shrink-0">
              <Shield className="w-4 h-4 text-muted-foreground" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">Account type</p>
              <p className="text-sm font-medium text-foreground capitalize">{session.user.role?.toLowerCase()}</p>
            </div>
          </div>
        </div>
      </div>

      <Separator />

      {/* Reports */}
      <div className="space-y-5">
        <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">Your Reports</h2>

        {reports.length === 0 ? (
          <p className="text-sm text-muted-foreground italic">No reports have been shared with you yet.</p>
        ) : (
          <div className="divide-y divide-border">
            {reports.map((report) => (
              <Link
                key={report.id}
                href={`/admin/discovery/${report.id}`}
                className="flex items-center justify-between py-3 hover:bg-muted/40 px-2 rounded-lg transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-md bg-muted flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                      Discovery Report
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {format(new Date(report.meetingDate), "PPP")}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </Link>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
