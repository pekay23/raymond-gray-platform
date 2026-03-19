/**
 * Server-side code exports
 * 
 * This module provides access to:
 * - Data layer (repositories)
 * - Service layer (business logic)
 * 
 * @example
 * import { inquiryService } from "@/server";
 * 
 * const result = await inquiryService.getInquiriesForAdmin();
 */
export * from "./data";
export * from "./services";
