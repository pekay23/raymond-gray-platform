/**
 * Component exports
 * 
 * This is the main barrel export for all components.
 * Import components from specific subdirectories when possible for better tree-shaking.
 * 
 * @example
 * // Preferred - specific imports
 * import { Breadcrumbs } from "@/components/layout";
 * import { PortalShell } from "@/components/portal";
 * 
 * // Alternative - from main index
 * import { Breadcrumbs, PortalShell } from "@/components";
 */

// Layout components
export * from "./layout";

// Portal components
export * from "./portal";

// Admin components
export * from "./admin";

// Client components
export * from "./client";

// Technician components
export * from "./technician";

// Re-export shared components for convenience
export { ConfirmModal } from "./ConfirmModal";
export { default as VantaBackground } from "./VantaBackground";
