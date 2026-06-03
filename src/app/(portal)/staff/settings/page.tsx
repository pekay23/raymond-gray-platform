"use client";

import { HardHat, Info } from "lucide-react";
import { PageHeader } from "@/components/portal/PageHeader";
import { SectionCard } from "@/components/portal/SectionCard";
import { PushNotificationCard } from "@/components/portal/PushNotificationCard";

export default function StaffSettingsPage() {
  return (
    <div className="space-y-6 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <PageHeader
        title="Settings"
        subtitle="Manage your account and preferences."
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary">
          <HardHat className="h-3.5 w-3.5" />
          Staff
        </span>
      </PageHeader>

      <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4 flex items-start gap-4 shadow-sm">
        <div className="bg-primary text-primary-foreground p-2 rounded-lg shadow-sm">
          <Info className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-foreground">Settings Locked</h3>
          <p className="text-sm text-muted-foreground mt-1">Staff settings will be available when the staff portal is fully launched.</p>
        </div>
      </div>

      <SectionCard title="Profile" description="Personal information — read only">
        <div className="text-sm text-muted-foreground">
          Profile management for staff will be enabled in a future update.
        </div>
      </SectionCard>

      <PushNotificationCard />

      <p className="text-center text-[10px] font-bold text-muted-foreground uppercase tracking-[0.3em] opacity-50 pt-8">
        Raymond Gray Platform — Staff Settings
      </p>
    </div>
  );
}
