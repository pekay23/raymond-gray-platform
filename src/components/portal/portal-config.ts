import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Users,
  MessageSquare,
  Settings,
  FileText,
  User,
  CheckSquare,
  PlusCircle,
  Home,
  Car,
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
        { href: "/admin/users", label: "Users", icon: Users },
        { href: "/admin/inquiries", label: "Inquiries", icon: MessageSquare },
        { href: "/admin/vehicle-bookings", label: "Vehicle Bookings", icon: Car },
        { href: "/discovery", label: "Reports", icon: FileText },
      ],
    },
    {
      label: "Settings",
      items: [
        { href: "/admin/settings", label: "Config", icon: Settings, exact: true },
      ],
    },
  ],
  websiteLink: { href: "/", label: "Website", icon: Home, exact: true },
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
        { href: "/client/profile", label: "Profile", icon: User, exact: true },
      ],
    },
  ],
  websiteLink: { href: "/", label: "Website", icon: Home, exact: true },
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
        { href: "/discovery", label: "History", icon: FileText },
        { href: "/technician/jobs", label: "Jobs", icon: CheckSquare },
      ],
    },
  ],
  websiteLink: { href: "/", label: "Website", icon: Home, exact: true },
};
