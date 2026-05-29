/**
 * Multi-property scoping (plan decision #5).
 *
 * Admin/STAFF estate-ops views can be scoped to a single property (a Facility)
 * or show "All properties". The selection is persisted in the `rg_property`
 * cookie by the PropertySelector client component and read here on the server.
 */
import { cookies } from "next/headers";

export const PROPERTY_COOKIE = "rg_property";
export const ALL_PROPERTIES = "all";

/** Read the selected property id from the cookie (server components / route handlers). */
export async function getSelectedPropertyId(): Promise<string | null> {
  const store = await cookies();
  const value = store.get(PROPERTY_COOKIE)?.value;
  if (!value || value === ALL_PROPERTIES) return null;
  return value;
}

/** Read the property id from a request's query (?propertyId=) falling back to the cookie. */
export function propertyIdFromRequest(req: Request): string | null {
  const value = new URL(req.url).searchParams.get("propertyId");
  if (!value || value === ALL_PROPERTIES) return null;
  return value;
}

/** Prisma `where` fragment scoping by facility; empty object when "all". */
export function propertyWhere(propertyId: string | null): { facilityId?: string } {
  return propertyId ? { facilityId: propertyId } : {};
}
