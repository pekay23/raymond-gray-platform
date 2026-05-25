import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  FileText,
  CheckSquare,
  PlusCircle,
  Home,
  Car,
  Compass,
  Wrench,
  Shield,
  Coffee,
  ClipboardCheck,
  Zap,
  Flame,
  Bell,
  BarChart3,
  HardHat,
  Briefcase,
  Snowflake,
  Building,
  ClipboardList,
  Calendar,
  Tag,
  FileImage,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
}

export interface NavSection {
  label?: string;
  items: NavItem[];
}

export interface QuickAction {
  href: string;
  label: string;
  icon: LucideIcon;
}

export interface PortalConfig {
  portalName: string;
  portalSlug: string;
  accentColor: string;
  portalImage: string;
  portalKicker: string;
  portalTagline: string;
  portalIndex: string;
  dashboardPath: string;
  allowedRoles: string[];
  navSections: NavSection[];
  quickAction?: QuickAction;
  websiteLink: NavItem;
  settingsPath: string;
}

export const adminConfig: PortalConfig = {
  portalName: "Admin Hub",
  portalSlug: "admin",
  accentColor: "oklch(0.44 0.048 256)",
  portalImage: "/images/heros/hero-engineering.webp",
  portalKicker: "Management Hub",
  portalTagline: "Manage everyday facilities and technical maintenance.",
  portalIndex: "01",
  dashboardPath: "/admin/dashboard",
  allowedRoles: ["ADMIN"],
  navSections: [
    {
      label: "Overview",
      items: [
        { href: "/admin/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
      ],
    },
    {
      label: "Operations",
      items: [
        { href: "/admin/entries", label: "Entries", icon: ClipboardList },
        { href: "/admin/reports", label: "Reports", icon: BarChart3 },
      ],
    },
    {
      label: "Service Areas",
      items: [
        { href: "/admin/service-areas/engineering", label: "M&E Engineering", icon: Wrench },
        { href: "/admin/service-areas/bms", label: "BMS & HVAC", icon: Snowflake },
        { href: "/admin/service-areas/energy", label: "Energy & Power", icon: Zap },
        { href: "/admin/service-areas/safety", label: "Fire & Safety", icon: Flame },
        { href: "/admin/service-areas/workplace", label: "Workplace", icon: Briefcase },
        { href: "/admin/service-areas/hospitality", label: "Hospitality", icon: Coffee },
        { href: "/admin/service-areas/security", label: "Security", icon: Shield },
      ],
    },
    {
      label: "Tools",
      items: [
        { href: "/admin/updates", label: "Public Broadcasts", icon: Bell },
        { href: "/admin/discovery", label: "Site Audits", icon: Compass },
        { href: "/admin/shifts", label: "Shift Rota", icon: Calendar },
        { href: "/admin/skills", label: "Skill Categories", icon: Tag },
        { href: "/admin/id-cards", label: "ID Cards", icon: FileImage },
      ],
    },
  ],
  websiteLink: { href: "/", label: "Corporate Website", icon: Home, exact: true },
  settingsPath: "/admin/settings",
};

export const clientConfig: PortalConfig = {
  portalName: "Client Desk",
  portalSlug: "client",
  accentColor: "oklch(0.48 0.092 160)",
  portalImage: "/images/exploreifm.webp",
  portalKicker: "Account Overview",
  portalTagline: "View your requests and maintenance schedule.",
  portalIndex: "02",
  dashboardPath: "/client/dashboard",
  allowedRoles: ["CLIENT", "ADMIN"],
  quickAction: {
    href: "/services",
    label: "New Request",
    icon: PlusCircle,
  },
  navSections: [
    {
      label: "Client Portal",
      items: [
        { href: "/client/dashboard", label: "My Dashboard", icon: LayoutDashboard, exact: true },
        { href: "/client/requests", label: "My Requests", icon: FileText },
        { href: "/client/facilities", label: "My Facilities", icon: Building },
        { href: "/client/reports", label: "Service Reports", icon: BarChart3 },
        { href: "/client/billing", label: "Billing", icon: ClipboardCheck },
      ],
    },
  ],
  websiteLink: { href: "/", label: "Public Portal", icon: Home, exact: true },
  settingsPath: "/client/profile",
};

export const technicianConfig: PortalConfig = {
  portalName: "Tech Field",
  portalSlug: "technician",
  accentColor: "oklch(0.56 0.128 45)",
  portalImage: "/images/exploreifm.webp",
  portalKicker: "Work Planner",
  portalTagline: "View and update your daily maintenance tasks.",
  portalIndex: "03",
  dashboardPath: "/technician/dashboard",
  allowedRoles: ["TECHNICIAN"],
  navSections: [
    {
      label: "Field Work",
      items: [
        { href: "/technician/dashboard", label: "Dashboard", icon: LayoutDashboard, exact: true },
        { href: "/technician/jobs", label: "Work Orders", icon: CheckSquare },
        { href: "/technician/vehicle-jobs", label: "Vehicle Jobs", icon: Car },
        { href: "/technician/hse", label: "Safety", icon: HardHat },
        { href: "/technician/discovery", label: "Discovery History", icon: FileText },
      ],
    },
  ],
  websiteLink: { href: "/", label: "Public Portal", icon: Home, exact: true },
  settingsPath: "/technician/profile",
};

export const portalConfigs = {
  admin: adminConfig,
  client: clientConfig,
  technician: technicianConfig,
} as const;

export type PortalType = keyof typeof portalConfigs;
