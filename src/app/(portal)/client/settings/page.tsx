import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Mail, Shield } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { PasskeySecurityCard } from "@/components/portal/PasskeySecurityCard";
import { TotpSecurityCard } from "@/components/portal/TotpSecurityCard";

function PasskeySection() {
  return <PasskeySecurityCard />;
}

function TotpSection() {
  return <TotpSecurityCard />;
}

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default async function ClientSettingsPage() {
  const session = await auth();

  if (!session) {
    redirect("/signin?callbackUrl=/client/settings");
  }

  const discoveryReports = await prisma.discoveryReport.findMany({
    where: { clientId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 5,
    select: { id: true, contactPerson: true, meetingDate: true, opportunityType: true },
  });

  const initials = session.user.name
    ? session.user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "U";

  return (
    <div className="space-y-6 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-3xl mx-auto">
      <h1 className="text-2xl font-extrabold text-foreground tracking-tight">Settings</h1>

      <Tabs defaultValue="account" className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-xs bg-muted/50 p-1 rounded-xl mb-6">
          <TabsTrigger value="account" className="rounded-lg text-xs font-bold">Account</TabsTrigger>
          <TabsTrigger value="security" className="rounded-lg text-xs font-bold">Security</TabsTrigger>
        </TabsList>

        <TabsContent value="account" className="space-y-6 animate-in fade-in-50 duration-500">
          <div className="bg-card border border-border/50 rounded-2xl p-6 flex items-center gap-4">
            <Avatar className="h-14 w-14 text-lg font-bold bg-primary/10">
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
            <div>
              <h2 className="text-xl font-bold text-foreground">{session.user.name}</h2>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="secondary" className="text-[10px] font-bold uppercase">
                  {session.user.role}
                </Badge>
                <span className="text-sm text-muted-foreground">{session.user.email}</span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-3 p-4 rounded-xl border border-border/50 bg-muted/20">
              <Mail className="w-4 h-4 text-muted-foreground" />
              <div>
                <p className="text-[10px] font-bold text-muted-foreground uppercase">Email</p>
                <p className="text-sm font-medium text-foreground">{session.user.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 rounded-xl border border-border/50 bg-muted/20">
              <Shield className="w-4 h-4 text-muted-foreground" />
              <div>
                <p className="text-[10px] font-bold text-muted-foreground uppercase">Account Type</p>
                <p className="text-sm font-medium text-foreground">{session.user.role === "CLIENT" ? "Client" : session.user.role}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 rounded-xl border border-border/50 bg-muted/20">
              <div className="text-[10px] font-bold text-muted-foreground uppercase">User ID</div>
              <p className="text-xs font-mono font-bold text-foreground truncate">{session.user.displayId || session.user.id}</p>
            </div>
          </div>

          {discoveryReports.length > 0 && (
            <div>
              <Separator className="mb-4" />
              <h3 className="text-base font-bold text-foreground mb-3">Linked Discovery Reports</h3>
              <div className="space-y-2">
                {discoveryReports.map((report) => (
                  <div
                    key={report.id}
                    className="flex items-center justify-between p-3 rounded-lg border border-border/50 bg-muted/20"
                  >
                    <div>
                      <p className="text-sm font-medium text-foreground">{report.contactPerson}</p>
                      <p className="text-[10px] text-muted-foreground">
                        {new Date(report.meetingDate).toLocaleDateString()} · {report.opportunityType}
                      </p>
                    </div>
                    <a
                      href={`/admin/discovery/${report.id}`}
                      className="text-xs font-bold text-primary hover:underline"
                    >
                      View
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="security" className="space-y-6 animate-in fade-in-50 duration-500">
          <PasskeySection />
          <TotpSection />
        </TabsContent>
      </Tabs>
    </div>
  );
}