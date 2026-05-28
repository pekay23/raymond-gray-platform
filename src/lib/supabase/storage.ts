"use client";

import { createClient } from "@/utils/supabase/client";

export type StorageBucket =
  | "avatars"
  | "company-logos"
  | "equipment-docs"
  | "job-photos"
  | "id-photos";

/** Build a collision-safe object path: `<prefix>/<uuid>.<ext>`. */
export function storagePath(prefix: string, file: File): string {
  const ext = file.name.includes(".") ? file.name.split(".").pop() : "bin";
  const id = (globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`);
  return `${prefix.replace(/\/+$/, "")}/${id}.${ext}`;
}

/**
 * Upload a file to a Supabase Storage bucket and return its public URL.
 * Buckets must exist (created in the Supabase dashboard) with appropriate
 * RLS policies. Returns `{ url, error }` — callers surface the error in UI.
 */
export async function uploadToBucket(
  bucket: StorageBucket,
  path: string,
  file: File,
  opts?: { upsert?: boolean }
): Promise<{ url: string | null; error: string | null }> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return { url: null, error: "Storage is not configured." };
  }
  try {
    const supabase = createClient();
    const { error } = await supabase.storage.from(bucket).upload(path, file, {
      upsert: opts?.upsert ?? true,
      cacheControl: "3600",
    });
    if (error) return { url: null, error: error.message };
    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return { url: data.publicUrl, error: null };
  } catch (e) {
    return { url: null, error: e instanceof Error ? e.message : "Upload failed" };
  }
}
