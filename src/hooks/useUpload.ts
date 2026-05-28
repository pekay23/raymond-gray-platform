"use client";

import { useState } from "react";
import { toast } from "sonner";
import { uploadToBucket, storagePath, type StorageBucket } from "@/lib/supabase/storage";

/**
 * Uploads a file to a Supabase Storage bucket and returns its public URL.
 * Surfaces failures as a toast (e.g. bucket missing / not configured) and
 * tracks an `uploading` flag for button/spinner state.
 */
export function useUpload(bucket: StorageBucket, prefix: string) {
  const [uploading, setUploading] = useState(false);

  const upload = async (file: File): Promise<string | null> => {
    if (!file.type.startsWith("image/") && bucket !== "equipment-docs") {
      toast.error("Please select an image file");
      return null;
    }
    setUploading(true);
    const { url, error } = await uploadToBucket(bucket, storagePath(prefix, file), file);
    setUploading(false);
    if (error || !url) {
      toast.error(error ?? "Upload failed");
      return null;
    }
    return url;
  };

  return { upload, uploading };
}
