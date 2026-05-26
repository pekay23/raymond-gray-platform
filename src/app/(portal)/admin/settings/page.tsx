"use client";

import { useState, useEffect } from "react";
import {
  Save, Loader2, ShieldAlert, Info,
  Cpu, HardDrive, Globe, Zap
} from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/portal/PageHeader";
import { SectionCard } from "@/components/portal/SectionCard";
import { PasskeySecurityCard } from "@/components/portal/PasskeySecurityCard";
import { TotpSecurityCard } from "@/components/portal/TotpSecurityCard";

interface SystemStatus {
  database: { status: string; host: string };
  service: { status: string; host: string };
  engine: { status: string; host: string };
  latency: { status: string; host: string };
}

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function SettingsPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [systemStatus, setSystemStatus] = useState<SystemStatus | null>(null);
  const [isStatusLoading, setIsStatusLoading] = useState(true);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await fetch("/api/admin/system/status");
        if (res.ok) {
          const data = await res.json();
          setSystemStatus(data);
        }
      } catch (e) {
        console.error("Status fetch failed", e);
      } finally {
        setIsStatusLoading(false);
      }
    };

    fetchStatus();
    const interval = setInterval(fetchStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 1000));
    toast.info("Protocol Update: Profile management locked in this deployment.");
    setIsLoading(false);
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <PageHeader
        title="Settings"
        subtitle="Manage your account and security."
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary">
          <Zap className="h-3.5 w-3.5 fill-current" />
          Administrator
        </span>
      </PageHeader>

      <Tabs defaultValue="general" className="w-full">
        <TabsList className="inline-flex flex-wrap items-center gap-1 rounded-[2rem] bg-muted/50 p-1 h-auto w-auto max-w-full mb-6">
          <TabsTrigger value="general" className="rounded-full px-4 sm:px-5 py-2 text-[10px] sm:text-xs font-semibold data-[state=active]:bg-background data-[state=active]:shadow-sm">General</TabsTrigger>
          <TabsTrigger value="security" className="rounded-full px-4 sm:px-5 py-2 text-[10px] sm:text-xs font-semibold data-[state=active]:bg-background data-[state=active]:shadow-sm">Security</TabsTrigger>
          <TabsTrigger value="infrastructure" className="rounded-full px-4 sm:px-5 py-2 text-[10px] sm:text-xs font-semibold data-[state=active]:bg-background data-[state=active]:shadow-sm">Infrastructure</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-6 animate-in fade-in-50 duration-500">
          <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4 flex items-start gap-4 shadow-sm">
            <div className="bg-primary text-primary-foreground p-2 rounded-lg shadow-sm">
              <Info className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-foreground">Profile Locked</h3>
              <p className="text-sm text-muted-foreground mt-1">Profile and security settings are read-only in this demo.</p>
            </div>
          </div>

          <SectionCard title="Profile" description="Personal information">
            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="displayName">Display Name</Label>
                <Input id="displayName" type="text" defaultValue="Raymond Gray Admin" className="max-w-md" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" defaultValue="admin@raymond-gray.org" disabled className="max-w-md bg-muted" />
              </div>
              <Button disabled={isLoading} className="mt-2">
                {isLoading ? <Loader2 className="mr-2 w-4 h-4 animate-spin" /> : <Save className="mr-2 w-4 h-4" />}
                Save Changes
              </Button>
            </form>
          </SectionCard>
        </TabsContent>

        <TabsContent value="security" className="space-y-6 animate-in fade-in-50 duration-500">
          <SectionCard title="Security" description="Password management">
            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="currentPassword">Current Password</Label>
                <Input id="currentPassword" type="password" placeholder="••••••••" className="max-w-md" />
              </div>
              <div className="grid grid-cols-2 gap-4 max-w-md">
                <div className="space-y-2">
                  <Label htmlFor="newPassword">New Password</Label>
                  <Input id="newPassword" type="password" placeholder="New Secret" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm Password</Label>
                  <Input id="confirmPassword" type="password" placeholder="Confirm Secret" />
                </div>
              </div>
              <Button disabled={isLoading} variant="destructive" className="mt-2">
                {isLoading ? <Loader2 className="mr-2 w-4 h-4 animate-spin" /> : <ShieldAlert className="mr-2 w-4 h-4" />}
                Update Password
              </Button>
            </form>
          </SectionCard>

          <PasskeySecurityCard />
          <TotpSecurityCard />
        </TabsContent>

        <TabsContent value="infrastructure" className="space-y-6 animate-in fade-in-50 duration-500">
          <SectionCard title="System Status" description="Real-time infrastructure health">
            <div className="grid grid-cols-2 gap-4">
              <StatusItem
                icon={<HardDrive className="w-4 h-4" />}
                label="Database"
                value={isStatusLoading ? "Syncing..." : systemStatus?.database.status ?? "Offline"}
                host={isStatusLoading ? "Neon PostgreSQL" : systemStatus?.database.host ?? "PostgreSQL"}
                isLoading={isStatusLoading}
              />
              <StatusItem
                icon={<Globe className="w-4 h-4" />}
                label="Service"
                value={isStatusLoading ? "Syncing..." : systemStatus?.service.status ?? "Offline"}
                host={isStatusLoading ? "Resend API" : systemStatus?.service.host ?? "API Service"}
                isLoading={isStatusLoading}
              />
              <StatusItem
                icon={<Cpu className="w-4 h-4" />}
                label="Engine"
                value={isStatusLoading ? "Production" : systemStatus?.engine.status ?? "Production"}
                host={isStatusLoading ? "Next.js 15.x" : systemStatus?.engine.host ?? "Next.js"}
                isLoading={isStatusLoading}
              />
              <StatusItem
                icon={<Zap className="w-4 h-4" />}
                label="Latency"
                value={isStatusLoading ? "Checking..." : systemStatus?.latency.status ?? "N/A"}
                host={isStatusLoading ? "Optimal" : systemStatus?.latency.host ?? "Checking..."}
                isLoading={isStatusLoading}
              />
            </div>
          </SectionCard>
        </TabsContent>
      </Tabs>

      <p className="text-center text-[10px] font-bold text-muted-foreground uppercase tracking-[0.3em] opacity-50 pt-8">
        Raymond Gray Platform v4.0.5
      </p>
    </div>
  );
}

function StatusItem({ icon, label, value, host, isLoading }: { icon: React.ReactNode; label: string; value: string; host: string; isLoading?: boolean }) {
  return (
    <div className="flex flex-col space-y-1.5 p-4 rounded-xl border border-border bg-muted/30">
      <div className="flex items-center gap-2 text-muted-foreground">
        {icon}
        <span className="text-xs font-semibold uppercase tracking-wider">{label}</span>
      </div>
      <div className={isLoading ? "animate-pulse" : ""}>
        <p className={`text-sm font-bold ${
          value === 'Connected' || value === 'Operational' || value === 'Optimal' || value === 'Production'
            ? 'text-primary'
            : value === 'Error' || value === 'Disconnected'
            ? 'text-destructive'
            : 'text-amber-500'
        }`}>{value}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{host}</p>
      </div>
    </div>
  );
}