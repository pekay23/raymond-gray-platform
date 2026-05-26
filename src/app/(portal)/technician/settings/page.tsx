import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Mail, Shield } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { PasskeySecurityCard } from "@/components/portal/PasskeySecurityCard";
import { TotpSecurityCard } from "@/components/portal/TotpSecurityCard";

function PasskeySection() {
  return <PasskeySecurityCard />;
}

function TotpSection() {
  return <TotpSecurityCard />;
}

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default async function TechnicianSettingsPage() {
  const session = await auth();

  if (!session || session.user.role !== "TECHNICIAN") {
    redirect("/signin?callbackUrl=/technician/settings");
  }

  const initials = session.user.name
    ? session.user.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "T";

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
                <p className="text-sm font-medium text-foreground">Technician</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 rounded-xl border border-border/50 bg-muted/20">
              <div className="text-[10px] font-bold text-muted-foreground uppercase">User ID</div>
              <p className="text-xs font-mono font-bold text-foreground truncate">{session.user.displayId || session.user.id}</p>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="security" className="space-y-6 animate-in fade-in-50 duration-500">
          <PasskeySection />
          <TotpSection />
        </TabsContent>
      </Tabs>
    </div>
  );
}