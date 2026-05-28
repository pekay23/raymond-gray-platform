import { cache } from "react";
import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { prisma } from "@/lib/prisma";
import type { Role } from "@/lib/types";
import type { User as SupabaseUser } from "@supabase/supabase-js";

export interface AppSession {
  user: {
    id: string; // app User.id (cuid)
    displayId: string | null; // e.g. RGUS-00001
    authId: string; // Supabase auth.users.id
    email: string | null;
    name: string | null;
    image: string | null;
    role: Role;
    status: string;
    emailVerified: Date | null;
    isSystemAccount: boolean;
    staffDepartment?: string | null;
    originalAdminId?: string;
  };
}

const PROFILE_SELECT = {
  id: true,
  displayId: true,
  authId: true,
  email: true,
  name: true,
  image: true,
  role: true,
  status: true,
  emailVerified: true,
  isSystemAccount: true,
  staffDepartment: true,
} as const;

type Profile = {
  id: string;
  displayId: string | null;
  authId: string | null;
  email: string | null;
  name: string | null;
  image: string | null;
  role: Role;
  status: string;
  emailVerified: Date | null;
  isSystemAccount: boolean;
  staffDepartment: string | null;
};

/** Mirror the profile's role/status into the auth user's app_metadata (read by the edge middleware). Best-effort. */
async function mirrorClaims(authId: string, role: Role, status: string) {
  try {
    await supabaseAdmin.auth.admin.updateUserById(authId, { app_metadata: { role, status } });
  } catch {
    // non-fatal — sign-in still works; claims refresh on next provisioning
  }
}

/**
 * Find the app profile for a Supabase auth user, provisioning/linking as needed:
 * - existing & linked → return it
 * - existing by email but unlinked (migrated user, or signing in via a new
 *   provider like Google) → set authId and mirror claims
 * - brand-new identity (first Google/OAuth sign-in) → create a CLIENT profile
 */
async function resolveProfile(user: SupabaseUser): Promise<Profile | null> {
  const existing = await prisma.user.findFirst({
    where: { OR: [{ authId: user.id }, { email: user.email ?? "__no_email__" }] },
    select: PROFILE_SELECT,
  });

  if (existing?.authId) return existing;

  if (existing && !existing.authId) {
    const linked = await prisma.user.update({
      where: { id: existing.id },
      data: { authId: user.id },
      select: PROFILE_SELECT,
    });
    await mirrorClaims(user.id, linked.role, linked.status);
    return linked;
  }

  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  try {
    const created = await prisma.user.create({
      data: {
        authId: user.id,
        email: user.email ?? null,
        name: (meta.full_name as string) ?? (meta.name as string) ?? null,
        image: (meta.avatar_url as string) ?? (meta.picture as string) ?? null,
        role: "CLIENT",
        status: "APPROVED",
        emailVerified: user.email_confirmed_at ? new Date(user.email_confirmed_at) : null,
      },
      select: PROFILE_SELECT,
    });
    await mirrorClaims(user.id, created.role, created.status);
    return created;
  } catch {
    // Likely a race (parallel first requests) — re-read the now-existing row.
    return prisma.user.findFirst({ where: { authId: user.id }, select: PROFILE_SELECT });
  }
}

/**
 * Server-side session, backed by Supabase Auth. Returns a NextAuth-shaped
 * session (`{ user: { id, role, ... } }`) so existing consumers keep working.
 * Wrapped in React `cache()` to dedupe within one request.
 */
export const auth = cache(async (): Promise<AppSession | null> => {
  const supabase = createClient(await cookies());
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    console.log("[AUTH DEBUG] No user returned from supabase.auth.getUser()");
    return null;
  }

  const profile = await resolveProfile(user).catch((e) => {
    console.error("[AUTH DEBUG] resolveProfile threw an error:", e);
    return null;
  });
  if (!profile) {
    console.log("[AUTH DEBUG] resolveProfile returned null for user:", user.email);
    return null;
  }

  let finalProfile = profile;

  // Impersonation logic for SUPER_ADMIN
  if (profile.role === "SUPER_ADMIN") {
    const impersonateId = (await cookies()).get("impersonate_id")?.value;
    if (impersonateId) {
      const targetProfile = await prisma.user.findUnique({
        where: { id: impersonateId },
        select: PROFILE_SELECT,
      });
      if (targetProfile) {
        finalProfile = targetProfile;
      }
    }
  }

  return {
    user: {
      id: finalProfile.id,
      displayId: finalProfile.displayId,
      authId: finalProfile.authId ?? user.id,
      email: finalProfile.email,
      name: finalProfile.name,
      image: finalProfile.image,
      role: finalProfile.role,
      status: finalProfile.status,
      emailVerified: finalProfile.emailVerified,
      isSystemAccount: finalProfile.isSystemAccount,
      staffDepartment: finalProfile.staffDepartment,
      // Pass along the original admin's ID if impersonating
      ...(finalProfile.id !== profile.id ? { originalAdminId: profile.id } : {}),
    },
  };
});
