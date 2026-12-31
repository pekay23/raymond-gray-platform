import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Mail, Shield } from "lucide-react";
import { AvatarUpload } from "@/components/portal/AvatarUpload";
import { Badge } from "@/components/ui/badge";

import { PasskeySecurityCard } from "@/components/portal/PasskeySecurityCard";
import { TotpSecurityCard } from "@/components/portal/TotpSecurityCard";
import { PushNotificationCard } from "@/components/portal/PushNotificationCard";

function PasskeySection() {
  return <PasskeySecurityCard />;
}

function TotpSection() {
  return <TotpSecurityCard />;
}

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { PageHeader } from "@/components/portal/PageHeader";
import { SectionCard } from "@/components/portal/SectionCard";

export default async function ClientSettingsPage() {
  const session = await auth();

  if (!session) {
    redirect("/signin?callbackUrl=/client/settings");
  }

  const me = await prisma.user.findUnique({ where: { id: session.user.id }, select: { image: true } });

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
      <PageHeader title="Settings" subtitle="Manage your account preferences and security settings." />

      <Tabs defaultValue="account" className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-xs bg-muted/50 p-1 rounded-xl mb-6">
          <TabsTrigger value="account" className="rounded-lg text-xs font-bold">Account</TabsTrigger>
          <TabsTrigger value="security" className="rounded-lg text-xs font-bold">Security</TabsTrigger>
        </TabsList>

        <TabsContent value="account" className="space-y-6 animate-in fade-in-50 duration-500">
          <SectionCard title="Profile" icon={Shield}>
            <div className="flex items-center gap-4">
              <AvatarUpload userId={session.user.id} initialImage={me?.image} initials={initials} />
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
          </SectionCard>

          <SectionCard title="Account Details" icon={Mail}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex items-center gap-3 p-4 rounded-xl border border-border/50 bg-muted/20">
                <Mail className="w-4 h-4 text-muted-foreground shrink-0" />
                <div className="min-w-0">
                  <p className="text-[10px] font-bold text-muted-foreground uppercase">Email</p>
                  <p className="text-sm font-medium text-foreground truncate">{session.user.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 rounded-xl border border-border/50 bg-muted/20">
                <Shield className="w-4 h-4 text-muted-foreground shrink-0" />
                <div className="min-w-0">
                  <p className="text-[10px] font-bold text-muted-foreground uppercase">Account Type</p>
                  <p className="text-sm font-medium text-foreground truncate">{session.user.role === "CLIENT" ? "Client" : session.user.role}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 rounded-xl border border-border/50 bg-muted/20 sm:col-span-2">
                <Shield className="w-4 h-4 text-muted-foreground shrink-0" />
                <div className="min-w-0">
                  <p className="text-[10px] font-bold text-muted-foreground uppercase">Client ID</p>
                  <p className="text-sm font-mono font-bold text-foreground truncate">{session.user.displayId || session.user.id}</p>
                </div>
              </div>
            </div>
          </SectionCard>

          {discoveryReports.length > 0 && (
            <SectionCard title="Linked Discovery Reports">
              <div className="space-y-2">
                {discoveryReports.map((report) => (
                  <div
                    key={report.id}
                    className="flex items-center justify-between p-3 rounded-xl border border-border/50 bg-muted/20 hover:border-primary/30 transition-colors"
                  >
                    <div className="min-w-0 pr-4">
                      <p className="text-sm font-medium text-foreground truncate">{report.contactPerson}</p>
                      <p className="text-[10px] text-muted-foreground truncate">
                        {new Date(report.meetingDate).toLocaleDateString()} · {report.opportunityType}
                      </p>
                    </div>
                    <a
                      href={`/admin/discovery/${report.id}`}
                      className="text-xs font-bold text-primary hover:underline shrink-0"
                    >
                      View
                    </a>
                  </div>
                ))}
              </div>
            </SectionCard>
          )}
        </TabsContent>

        <TabsContent value="security" className="space-y-6 animate-in fade-in-50 duration-500">
          <PasskeySection />
          <TotpSection />
          <PushNotificationCard />
        </TabsContent>
      </Tabs>
    </div>
  );
}