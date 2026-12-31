import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  FileText,
  CheckSquare,
  PlusCircle,
  Home,
  Compass,
  Wrench,
  Shield,
  Coffee,
  ClipboardCheck,
  Bell,
  BarChart3,
  HardHat,
  Car,
  Building,
  Calendar,
  Tag,
  FileImage,
  Users,
  User,
  MessageSquare,
  MessageCircle,
  Compass as CompassIcon,
} from "lucide-react";
import { staffCapabilities, type Capability } from "@/lib/staff-access";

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
  allowedRoles: ["ADMIN", "SUPER_ADMIN"],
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
        { href: "/admin/messages", label: "Messages", icon: MessageSquare },
        { href: "/admin/users", label: "Users", icon: Users },
        { href: "/admin/reports", label: "Reports", icon: BarChart3 },
      ],
    },
    {
      // Each subdomain sends its submissions to a dedicated table + endpoint
      // and surfaces here as its own isolated section.
      // See docs/SUBDOMAIN_INTAKE_STANDARD.md.
      label: "Subdomain Intake",
      items: [
        { href: "https://vmms.raymond-gray.org/?audience=staff", label: "Vehicle Operations", icon: Car },
        { href: "/admin/support-requests", label: "Support Requests", icon: MessageCircle },
        { href: "/admin/universal-requests", label: "Universal Requests", icon: FileText },
      ],
    },
    {
      label: "Estate Operations",
      items: [
        { href: "/admin/estate-dashboard", label: "Estate Dashboard", icon: LayoutDashboard },
        { href: "/admin/complaints", label: "Complaints Register", icon: MessageSquare },
        { href: "/admin/work-orders", label: "Work Orders", icon: ClipboardCheck },
        { href: "/admin/pm-schedule", label: "PM Schedule", icon: Calendar },
        { href: "/admin/dispatch", label: "Dispatch", icon: Compass },
        { href: "/admin/ai-report", label: "AI Report", icon: FileText },
      ],
    },
    {
      label: "Service Areas",
      items: [
        { href: "/admin/service-areas/engineering", label: "Engineering & Technical", icon: Wrench },
        { href: "/admin/service-areas/facilities", label: "Facilities & Workplace", icon: Coffee },
        { href: "/admin/service-areas/security", label: "Security & Safety", icon: Shield },
      ],
    },
    {
      label: "Verification",
      items: [
        { href: "/admin/id-card", label: "My Digital ID", icon: User, exact: true },
        { href: "/admin/id-cards", label: "ID Generator", icon: FileImage },
      ],
    },
    {
      label: "Tools",
      items: [
        { href: "/admin/updates", label: "Public Broadcasts", icon: Bell },
        { href: "/admin/discovery", label: "Site Audits", icon: Compass },
        { href: "/admin/shifts", label: "Shift Schedule", icon: Calendar },
        { href: "/admin/skills", label: "Skill Categories", icon: Tag },
      ],
    },
  ],
  websiteLink: { href: "/", label: "Homepage", icon: Home, exact: true },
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
    href: "/client/log-complaint",
    label: "Log Complaint",
    icon: PlusCircle,
  },
  navSections: [
    {
      label: "Client Portal",
      items: [
        { href: "/client/dashboard", label: "My Dashboard", icon: LayoutDashboard, exact: true },
        { href: "/client/messages", label: "Messages", icon: MessageSquare },
        { href: "/client/complaints", label: "My Complaints", icon: MessageSquare },
        { href: "/client/verify-staff", label: "Verify Staff", icon: Shield },
        { href: "/client/pm-schedule", label: "PM Schedule", icon: Calendar },
        { href: "/client/requests", label: "My Requests", icon: FileText },
        { href: "/client/facilities", label: "My Facilities", icon: Building },
        { href: "/client/reports", label: "Service Reports", icon: BarChart3 },
        { href: "/client/billing", label: "Billing", icon: ClipboardCheck },
      ],
    },
  ],
  websiteLink: { href: "/", label: "Homepage", icon: Home, exact: true },
  settingsPath: "/client/settings",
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
        { href: "/technician/messages", label: "Messages", icon: MessageSquare },
        { href: "/technician/jobs", label: "Work Orders", icon: CheckSquare },
        { href: "https://vmms.raymond-gray.org/?audience=staff", label: "Vehicle Jobs", icon: Car },
        { href: "/technician/pm", label: "PM Tasks", icon: Calendar },
        { href: "/technician/hse", label: "Safety Form", icon: HardHat },
        { href: "/technician/discovery", label: "Discovery Form", icon: FileText },
      ],
    },
    {
      label: "Verification",
      items: [
        { href: "/technician/id-card", label: "Digital ID", icon: User, exact: true },
      ],
    },
  ],
  websiteLink: { href: "/", label: "Homepage", icon: Home, exact: true },
  settingsPath: "/technician/settings",
};

export const staffConfig: PortalConfig = {
  portalName: "Staff Portal",
  portalSlug: "staff",
  accentColor: "oklch(0.52 0.08 200)",
  portalImage: "/images/exploreifm.webp",
  portalKicker: "Back Office",
  portalTagline: "Internal operations and support tools.",
  portalIndex: "04",
  dashboardPath: "/staff/dashboard",
  allowedRoles: ["STAFF", "ADMIN", "SUPER_ADMIN"],
  navSections: [
    {
      label: "Staff Portal",
      items: [
        { href: "/staff/dashboard", label: "Dashboard", icon: LayoutDashboard, exact: true },
        { href: "/staff/messages", label: "Messages", icon: MessageSquare },
        { href: "/staff/directory", label: "Directory", icon: Users },
      ],
    },
    {
      label: "Verification",
      items: [
        { href: "/staff/id-card", label: "My Digital ID", icon: User, exact: true },
      ],
    },
  ],
  websiteLink: { href: "/", label: "Homepage", icon: Home, exact: true },
  settingsPath: "/staff/settings",
};

export const portalConfigs = {
  admin: adminConfig,
  client: clientConfig,
  technician: technicianConfig,
  staff: staffConfig,
} as const;

export type PortalType = keyof typeof portalConfigs;

// Staff estate-ops nav items, each gated by a capability (plan decision #1).
// They link to /staff/* wrappers so middleware (which gates /admin to admins) allows them.
const STAFF_CAPABILITY_ITEMS: { capability: Capability; section: string; item: NavItem }[] = [
  { capability: "estate", section: "Estate Operations", item: { href: "/staff/estate-dashboard", label: "Estate Dashboard", icon: LayoutDashboard } },
  { capability: "estate", section: "Estate Operations", item: { href: "/staff/complaints", label: "Complaints", icon: MessageSquare } },
  { capability: "work-orders", section: "Estate Operations", item: { href: "/staff/work-orders", label: "Work Orders", icon: ClipboardCheck } },
  { capability: "pm", section: "Estate Operations", item: { href: "/staff/pm-schedule", label: "PM Schedule", icon: Calendar } },
  { capability: "dispatch", section: "Estate Operations", item: { href: "/staff/dispatch", label: "Dispatch", icon: CompassIcon } },
  { capability: "assets", section: "Estate Operations", item: { href: "/staff/equipment", label: "Asset Register", icon: Building } },
  { capability: "reports", section: "Insights", item: { href: "/staff/ai-report", label: "AI Report", icon: FileText } },
  { capability: "people", section: "People", item: { href: "/staff/hr/users", label: "Users & HR", icon: Users } },
];

export function getPortalConfig(portalType: PortalType, staffDepartment?: string | null): PortalConfig {
  const baseConfig = portalConfigs[portalType];

  if (portalType === "staff") {
    const slug = staffDepartment ? staffDepartment.toLowerCase().replace(/\s+/g, '-') : null;
    const depPath = slug ? `/staff/${slug}/dashboard` : baseConfig.dashboardPath;
    const caps = staffCapabilities(staffDepartment);

    // Base sections (dashboard points to the department dashboard when present)
    const baseSections = baseConfig.navSections.map((section) => {
      if (section.label === "Staff Portal") {
        return {
          ...section,
          items: section.items.map((item) => (item.label === "Dashboard" ? { ...item, href: depPath } : item)),
        };
      }
      return section;
    });

    // Build capability-gated sections, preserving declaration order.
    const grouped = new Map<string, NavItem[]>();
    for (const { capability, section, item } of STAFF_CAPABILITY_ITEMS) {
      if (!caps.has(capability)) continue;
      if (!grouped.has(section)) grouped.set(section, []);
      grouped.get(section)!.push(item);
    }
    const capSections: NavSection[] = [...grouped.entries()].map(([label, items]) => ({ label, items }));

    // Insert capability sections before the trailing "Verification" section.
    const verification = baseSections.filter((s) => s.label === "Verification");
    const rest = baseSections.filter((s) => s.label !== "Verification");

    return { ...baseConfig, dashboardPath: depPath, navSections: [...rest, ...capSections, ...verification] };
  }

  return baseConfig;
}
