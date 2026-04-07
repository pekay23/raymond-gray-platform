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
  accentColor: "var(--color-accent-admin)",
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
  accentColor: "var(--color-accent-client)",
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
  accentColor: "var(--color-accent-tech)",
  dashboardPath: "/technician/dashboard",
  allowedRoles: ["TECHNICIAN"],
  navSections: [
    {
      items: [
        { href: "/technician/dashboard", label: "Dashboard", icon: LayoutDashboard, exact: true },
        { href: "/technician/jobs", label: "Jobs", icon: CheckSquare },
        { href: "/technician/discovery", label: "History", icon: FileText },
      ],
    },
  ],
  websiteLink: { href: "/", label: "Website", icon: Home, exact: true },
  settingsPath: "/technician/profile",
};
