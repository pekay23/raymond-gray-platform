"use client";

import { useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Activity,
  Building,
  ClipboardList,
  FileText,
  HardDrive,
  LayoutGrid,
  Users,
} from "lucide-react";
import { PageHeader } from "@/components/portal/PageHeader";
import { Button } from "@/components/ui/button";
import AdminTasksPage from "@/app/(portal)/admin/tasks/page";
import MasterLedgerPage from "@/app/(portal)/admin/inquiries/page";
import AdminCompaniesPage from "@/app/(portal)/admin/companies/page";
import AdminEquipmentPage from "@/app/(portal)/admin/equipment/page";
import AdminUsersPage from "@/app/(portal)/admin/users/page";
import TechnicianMonitorPage from "@/app/(portal)/admin/technician-monitor/page";

const ENTRY_TABS = [
  {
    id: "requests",
    label: "Requests",
    description: "Client and public service intake",
    icon: FileText,
    Component: MasterLedgerPage,
  },
  {
    id: "work-orders",
    label: "Work Orders",
    description: "Internal dispatch and task control",
    icon: ClipboardList,
    Component: AdminTasksPage,
  },
  {
    id: "companies",
    label: "Companies",
    description: "Client organisations and sites",
    icon: Building,
    Component: AdminCompaniesPage,
  },
  {
    id: "assets",
    label: "Assets",
    description: "Equipment and facility register",
    icon: HardDrive,
    Component: AdminEquipmentPage,
  },
  {
    id: "people",
    label: "People",
    description: "Clients, technicians, and admins",
    icon: Users,
    Component: AdminUsersPage,
  },
  {
    id: "field",
    label: "Field Ops",
    description: "Live technicians and assignments",
    icon: Activity,
    Component: TechnicianMonitorPage,
  },
] as const;

type EntryTabId = (typeof ENTRY_TABS)[number]["id"];

export default function AdminEntriesPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const requestedTab = searchParams.get("tab") as EntryTabId | null;

  const activeTab = ENTRY_TABS.some((tab) => tab.id === requestedTab)
    ? requestedTab
    : ENTRY_TABS[0].id;

  const activeEntry = useMemo(
    () => ENTRY_TABS.find((tab) => tab.id === activeTab) ?? ENTRY_TABS[0],
    [activeTab],
  );
  const ActiveComponent = activeEntry.Component;

  const setTab = (tab: EntryTabId) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", tab);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  return (
    <div className="space-y-6 pb-12">
      <PageHeader
        title="Entries"
        subtitle="One place to view client requests, technician work, internal records, and service history."
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-bold text-muted-foreground">
          <LayoutGrid className="h-3.5 w-3.5" />
          Combined views
        </span>
      </PageHeader>

      <div className="rounded-2xl border border-border bg-card p-2 shadow-sm">
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-6">
          {ENTRY_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = tab.id === activeEntry.id;

            return (
              <Button
                key={tab.id}
                type="button"
                variant={isActive ? "default" : "ghost"}
                onClick={() => setTab(tab.id)}
                className="h-auto justify-start rounded-xl px-3 py-3 text-left"
                aria-pressed={isActive}
              >
                <span className="flex min-w-0 items-start gap-3">
                  <Icon className="mt-0.5 h-4 w-4 shrink-0" />
                  <span className="min-w-0">
                    <span className="block text-sm font-bold leading-tight">{tab.label}</span>
                    <span className={`mt-0.5 block text-[11px] leading-snug ${isActive ? "text-primary-foreground/75" : "text-muted-foreground"}`}>
                      {tab.description}
                    </span>
                  </span>
                </span>
              </Button>
            );
          })}
        </div>
      </div>

      <ActiveComponent />
    </div>
  );
}
