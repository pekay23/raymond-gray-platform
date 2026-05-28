"use client";

import Image from "next/image";
import { useState } from "react";
import { Loader2, Upload } from "lucide-react";
import { toast } from "sonner";
import { useUpload } from "@/hooks/useUpload";

interface AvatarUploadProps {
  userId: string;
  initialImage?: string | null;
  initials: string;
}

/** Round avatar that uploads to the `avatars` bucket and persists the URL. */
export function AvatarUpload({ userId, initialImage, initials }: AvatarUploadProps) {
  const [image, setImage] = useState<string | null>(initialImage ?? null);
  const { upload, uploading } = useUpload("avatars", userId);

  const onChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await upload(file);
    if (!url) return;
    const res = await fetch("/api/user/avatar", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ image: url }),
    });
    if (res.ok) {
      setImage(url);
      toast.success("Profile photo updated");
    } else {
      toast.error("Failed to save photo");
    }
  };

  return (
    <label
      className="group relative h-16 w-16 shrink-0 cursor-pointer overflow-hidden rounded-full border border-border bg-primary/10"
      aria-label="Upload profile photo"
    >
      <input type="file" accept="image/*" className="hidden" disabled={uploading} onChange={onChange} />
      {image ? (
        <Image src={image} alt="Profile" width={64} height={64} className="h-full w-full object-cover" />
      ) : (
        <span className="flex h-full w-full items-center justify-center text-xl font-bold text-primary">{initials}</span>
      )}
      <span className="absolute inset-0 flex items-center justify-center bg-foreground/50 text-background opacity-0 transition-opacity group-hover:opacity-100">
        {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
      </span>
    </label>
  );
}
