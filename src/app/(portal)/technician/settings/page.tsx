import { auth } from "@/lib/auth";
import { Mail, Shield, Zap } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { redirect } from "next/navigation";

export default async function TechnicianProfilePage() {
  const session = await auth();

  if (!session || session.user.role !== "TECHNICIAN") {
    redirect("/signin?callbackUrl=/technician/profile");
  }

  const initials = session.user.name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) ?? "U";

  return (
    <div className="pb-20 space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">

      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground tracking-tight">My Profile</h1>
        <p className="text-muted-foreground text-sm mt-1">Your account information.</p>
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

          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-md bg-muted flex items-center justify-center shrink-0">
              <Zap className="w-4 h-4 text-muted-foreground" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">User ID</p>
              <p className="text-sm font-medium text-foreground">{session.user.id.slice(0, 8).toUpperCase()}</p>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
