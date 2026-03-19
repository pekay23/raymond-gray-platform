/**
 * Portal components
 * 
 * Contains components specific to the authenticated portal experience:
 * - PortalShell: Main layout shell with sidebar
 * - PortalHeader: Top header for portal pages
 * - PortalSidebar: Navigation sidebar
 * - PortalNavItem: Navigation item component
 * - MobileSheet: Mobile navigation drawer
 * - UserMenu: User dropdown menu
 * - portal-config: Portal configuration types
 * 
 * @example
 * import { PortalShell } from "@/components/portal";
 */

export { PortalShell } from "./PortalShell";
export { PortalHeader } from "./PortalHeader";
export { PortalSidebar } from "./PortalSidebar";
export { PortalNavItem } from "./PortalNavItem";
export { MobileSheet } from "./MobileSheet";
export { UserMenu } from "./UserMenu";
export type { PortalConfig, NavItem, NavSection, QuickAction } from "./portal-config";
