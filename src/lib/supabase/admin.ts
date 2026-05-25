import { createClient } from "@supabase/supabase-js";

/**
 * Service-role Supabase client — SERVER ONLY (bypasses RLS).
 * Used for admin operations like mirroring a profile's role into the auth
 * user's `app_metadata` (which the edge middleware reads for gating).
 * Never import this from client components.
 */
export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
);
