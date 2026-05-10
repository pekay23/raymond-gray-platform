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
  portalName: "Admin",
  portalSlug: "admin",
  accentColor: "oklch(0.44 0.048 256)",
  portalImage: "/images/heros/hero-engineering.webp",
  portalKicker: "Control room",
  portalTagline: "One SLA, one helpdesk, one monthly report.",
  portalIndex: "01",
  dashboardPath: "/admin/dashboard",
  allowedRoles: ["ADMIN"],
  navSections: [
    {
      items: [
        { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard, exact: true },
        { href: "/admin/technician-monitor", label: "Tech Monitor", icon: Activity },
        { href: "/admin/users", label: "Users", icon: Users },
        { href: "/admin/inquiries", label: "Inquiries", icon: MessageSquare },
        { href: "/admin/vehicle-bookings", label: "Vehicle Bookings", icon: Car },
        { href: "/admin/discovery", label: "Discovery", icon: Compass },
        { href: "/admin/settings", label: "Settings", icon: Settings },
      ],
    },
  ],
  websiteLink: { href: "/", label: "Website", icon: Home, exact: true },
  settingsPath: "/admin/settings",
};

export const clientConfig: PortalConfig = {
  portalName: "Client",
  portalSlug: "client",
  accentColor: "oklch(0.48 0.092 160)",
  portalImage: "/images/exploreifm.webp",
  portalKicker: "Service desk",
  portalTagline: "Track every request from assessment to resolution.",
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
      items: [
        { href: "/client/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
        { href: "/client/requests", label: "Requests", icon: FileText },
        { href: "/client/profile", label: "Profile", icon: User },
      ],
    },
  ],
  websiteLink: { href: "/", label: "Website", icon: Home, exact: true },
  settingsPath: "/client/profile",
};

export const technicianConfig: PortalConfig = {
  portalName: "Technician",
  portalSlug: "technician",
  accentColor: "oklch(0.56 0.128 45)",
  portalImage: "/images/hardhat.webp",
  portalKicker: "Field operations",
  portalTagline: "Assigned work, site evidence, and close-out discipline.",
  portalIndex: "03",
  dashboardPath: "/technician/dashboard",
  allowedRoles: ["TECHNICIAN"],
  navSections: [
    {
      items: [
        { href: "/technician/dashboard", label: "Dashboard", icon: LayoutDashboard, exact: true },
        { href: "/technician/jobs", label: "Jobs", icon: CheckSquare },
        { href: "/technician/vehicle-jobs", label: "Vehicle Jobs", icon: Car },
        { href: "/technician/discovery", label: "History", icon: FileText },
        { href: "/technician/profile", label: "Profile", icon: User },
      ],
    },
  ],
  websiteLink: { href: "/", label: "Website", icon: Home, exact: true },
  settingsPath: "/technician/profile",
};
