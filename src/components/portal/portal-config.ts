import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Users,
  MessageSquare,
  FileText,
  CheckSquare,
  PlusCircle,
  Home,
  Car,
  Settings,
  User,
  Compass,
  Activity,
  Wrench,
  Shield,
  Coffee,
  ClipboardCheck,
  Zap,
  Flame,
  Bell,
  BarChart3,
  HardHat,
  Grid,
  Droplets,
  Briefcase,
  Snowflake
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
      label: "Dashboard",
      items: [
        { href: "/admin/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
        { href: "/admin/technician-monitor", label: "Live Tracker", icon: Activity },
        { href: "/admin/inquiries", label: "Support Requests", icon: MessageSquare },
        { href: "/admin/updates", label: "Public Broadcasts", icon: Bell },
      ],
    },
    {
      label: "Technical Services",
      items: [
        { href: "/admin/domains/engineering", label: "M&E Engineering", icon: Wrench },
        { href: "/admin/domains/bms", label: "BMS & HVAC", icon: Snowflake },
        { href: "/admin/domains/energy", label: "Energy & Power", icon: Zap },
        { href: "/admin/domains/safety", label: "Fire & Safety", icon: Flame },
      ],
    },
    {
      label: "Facilities & Help",
      items: [
        { href: "/admin/domains/workplace", label: "Workplace", icon: Briefcase },
        { href: "/admin/domains/hospitality", label: "Hospitality", icon: Coffee },
        { href: "/admin/domains/security", label: "Security", icon: Shield },
      ],
    },
    {
      label: "Fleet & Inventory",
      items: [
        { href: "/admin/vehicle-bookings", label: "Vehicles", icon: Car },
        { href: "/admin/inventory", label: "Supplies", icon: Grid },
        { href: "/admin/discovery", label: "Audits", icon: Compass },
      ],
    },
    {
      label: "System Control",
      items: [
        { href: "/admin/users", label: "Users", icon: Users },
        { href: "/admin/reports", label: "Reports", icon: BarChart3 },
        { href: "/admin/settings", label: "Settings", icon: Settings },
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
      label: "Workspace",
      items: [
        { href: "/client/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
        { href: "/client/requests", label: "Request History", icon: FileText },
        { href: "/client/facilities", label: "My Facilities", icon: Grid },
      ],
    },
    {
      label: "Accounting",
      items: [
        { href: "/client/reports", label: "Reports", icon: BarChart3 },
        { href: "/client/billing", label: "Invoices", icon: ClipboardCheck },
        { href: "/client/profile", label: "My Profile", icon: User },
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
      label: "Tasks",
      items: [
        { href: "/technician/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
        { href: "/technician/jobs", label: "Building Jobs", icon: CheckSquare },
        { href: "/technician/vehicle-jobs", label: "Car Jobs", icon: Car },
      ],
    },
    {
      label: "Paperwork",
      items: [
        { href: "/technician/hse", label: "Safety Form", icon: HardHat },
        { href: "/technician/discovery", label: "Reports", icon: FileText },
        { href: "/technician/profile", label: "Profile", icon: User },
      ],
    },
  ],
  websiteLink: { href: "/", label: "Main System", icon: Home, exact: true },
  settingsPath: "/technician/profile",
};
export const portalConfigs = {
  admin: adminConfig,
  client: clientConfig,
  technician: technicianConfig,
} as const;

export type PortalType = keyof typeof portalConfigs;
