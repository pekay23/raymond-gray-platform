"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import type { DigitalIdCard } from "@/generated/prisma/client";
import { useUpload } from "@/hooks/useUpload";
import { IdCardFront, type IdCardData } from "./IdCardFront";
import { IdCardBack } from "./IdCardBack";
import { useIdCardExport } from "./useIdCardExport";
import { ThreeDCard } from "@/components/ui/3d-card";
import { FlipCard } from "@/components/ui/flip-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SectionCard } from "@/components/portal/SectionCard";
import {
  Download,
  Printer,
  FileImage,
  Upload,
  User,
  Loader2,
  X,
} from "lucide-react";
import { toast } from "sonner";

interface StaffUser {
  id: string;
  name: string;
  email: string;
  role: string;
  specialty?: string | null;
  image?: string | null;
  digitalCard?: DigitalIdCard | null;
}

const DEFAULT_DATA: IdCardData = {
  name: "Full Name",
  position: "POSITION TITLE",
  division: "Engineering & Construction Division",
  companyName: "Raymond Gray Ltd.",
  phone: "+233 (0)20 000 0000",
  email: "name@raymond-gray.org",
  website: "www.raymond-gray.org",
  address: "3rd Mukose Link, Accra",
  photoSrc: null,
};

// Preview scale (fits nicely in the panel)
const PREVIEW_SCALE = 1.6;

export function IdCardGenerator({ 
  editUserId, 
  onEditComplete 
}: { 
  editUserId?: string | null;
  onEditComplete?: () => void;
} = {}) {
  const [data, setData] = useState<IdCardData>(DEFAULT_DATA);
  const [users, setUsers] = useState<StaffUser[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [selectedUserId, setSelectedUserId] = useState<string>("manual");
  const [isExporting, setIsExporting] = useState(false);
  const [previewScale, setPreviewScale] = useState(PREVIEW_SCALE);

  useEffect(() => {
    const handleResize = () => {
      setPreviewScale(window.innerWidth < 640 ? 0.9 : PREVIEW_SCALE);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const frontRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { downloadPNG, downloadPDF, printCard } = useIdCardExport(
    frontRef,
    backRef,
    data
  );

  // Fetch users list
  useEffect(() => {
    fetch("/api/admin/users")
      .then((r) => r.json())
      .then((data) => {
        if (data && Array.isArray(data.users)) {
          setUsers(data.users);
        } else if (Array.isArray(data)) {
          setUsers(data);
        } else {
          setUsers([]);
        }
      })
      .catch(() => toast.error("Could not load staff list"))
      .finally(() => setLoadingUsers(false));
  }, []);

  // When user is selected from dropdown, populate fields
  const handleUserSelect = useCallback(
    (userId: string) => {
      setSelectedUserId(userId);
      if (userId === "manual") {
        setData(DEFAULT_DATA);
        return;
      }
      const user = users.find((u) => u.id === userId);
      if (!user) return;
      
      if (user.digitalCard) {
        // If the user already has a published card, load it
        setData({
          name: user.digitalCard.name,
          position: user.digitalCard.position,
          division: user.digitalCard.division,
          companyName: user.digitalCard.companyName,
          phone: user.digitalCard.phone,
          email: user.digitalCard.email,
          website: user.digitalCard.website,
          address: user.digitalCard.address,
          photoSrc: user.digitalCard.photoUrl || user.image || null,
          expiresAt: user.digitalCard.expiresAt ? new Date(user.digitalCard.expiresAt).toISOString().split('T')[0] : null,
          showExpiry: user.digitalCard.showExpiry,
        });
      } else {
        // Otherwise use the user profile as a starting point
        setData((prev) => ({
          ...DEFAULT_DATA,
          name: user.name ?? prev.name,
          email: user.email ?? prev.email,
          position: user.specialty ?? prev.position,
          photoSrc: user.image ?? null,
        }));
      }
    },
    [users]
  );

  useEffect(() => {
    if (editUserId && users.length > 0) {
      // Prefilling the editor from an external trigger (the "Edit" action) is an
      // intentional sync of form state to a changing prop, not a render cascade.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      handleUserSelect(editUserId);
      if (onEditComplete) onEditComplete();
    }
  }, [editUserId, users, handleUserSelect, onEditComplete]);

  const { upload: uploadPhoto, uploading: photoUploading } = useUpload("id-photos", "cards");

  // Handle photo upload — store in Supabase Storage and keep the public URL
  // (no more base64 in the DB).
  const handlePhotoUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const url = await uploadPhoto(file);
      if (url) setData((prev) => ({ ...prev, photoSrc: url }));
    },
    [uploadPhoto]
  );

  const clearPhoto = () => {
    setData((prev) => ({ ...prev, photoSrc: null }));
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const field = (
    key: keyof IdCardData,
    label: string,
    placeholder?: string
  ) => (
    <div className="space-y-1.5">
      <Label htmlFor={key} className="text-xs text-muted-foreground">
        {label}
      </Label>
      <Input
        id={key}
        value={data[key] as string}
        onChange={(e) =>
          setData((prev) => ({ ...prev, [key]: e.target.value }))
        }
        placeholder={placeholder ?? label}
        className="h-8 text-sm"
      />
    </div>
  );

  const handlePublish = async () => {
    if (!selectedUserId || selectedUserId === "manual") {
      toast.error("Please select a valid staff member to publish the ID card.");
      return;
    }

    setIsExporting(true);
    try {
      const res = await fetch("/api/admin/id-cards/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: selectedUserId,
          ...data,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to publish");
      }

      toast.success("Digital ID published successfully!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsExporting(false);
    }
  };

  const withLoading = async (fn: () => Promise<void>) => {
    setIsExporting(true);
    try {
      await fn();
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[380px_1fr]">
      {/* ── Left: Form ─────────────────────────────────────────── */}
      <div className="space-y-4">
        {/* Staff Selector */}
        <SectionCard title="Staff Member">
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">
                Select existing staff (or enter manually)
              </Label>
              <Select
                value={selectedUserId}
                onValueChange={handleUserSelect}
                disabled={loadingUsers}
              >
                <SelectTrigger className="h-8 text-sm">
                  <SelectValue
                    placeholder={
                      loadingUsers ? "Loading staff..." : "Select staff member"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="manual">
                    <span className="flex items-center gap-2">
                      <User className="size-3.5" />
                      Manual entry
                    </span>
                  </SelectItem>
                  {Array.isArray(users) && users.map((u) => (
                    <SelectItem key={u.id} value={u.id}>
                      <span className="flex items-center gap-2">
                        <span>{u.name}</span>
                        <span className="text-muted-foreground text-xs">
                          ({u.role})
                        </span>
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Photo */}
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">
                Passport Photo
              </Label>
              <div className="flex items-center gap-2">
                <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
                  {data.photoSrc ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={data.photoSrc}
                        alt="Preview"
                        className="h-full w-full object-cover"
                      />
                      <button
                        onClick={clearPhoto}
                        className="absolute right-0.5 top-0.5 rounded-full bg-black/60 p-0.5 text-white hover:bg-black/80"
                      >
                        <X className="size-2.5" />
                      </button>
                    </>
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <User className="size-5 text-muted-foreground/50" />
                    </div>
                  )}
                </div>
                <div className="flex flex-col gap-1.5">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 text-xs"
                    disabled={photoUploading}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {photoUploading ? (
                      <Loader2 className="mr-1.5 size-3 animate-spin" />
                    ) : (
                      <Upload className="mr-1.5 size-3" />
                    )}
                    {photoUploading ? "Uploading..." : "Upload Photo"}
                  </Button>
                  {data.photoSrc && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 text-xs text-muted-foreground"
                      onClick={clearPhoto}
                    >
                      Remove
                    </Button>
                  )}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handlePhotoUpload}
                />
              </div>
            </div>
          </div>
        </SectionCard>

        {/* Card Fields */}
        <SectionCard title="Card Details">
          <div className="space-y-3">
            {field("name", "Full Name", "e.g. Aseye Kwame Aflakpui")}
            {field("position", "Position / Title", "e.g. QUANTITY SURVEYOR")}
            {field(
              "division",
              "Division",
              "e.g. Engineering & Construction Division"
            )}
            {field("companyName", "Company Name", "e.g. Raymond Gray Ltd.")}
          </div>
        </SectionCard>

        {/* Contact Fields */}
        <SectionCard title="Contact Details">
          <div className="space-y-3">
            {field("phone", "Phone", "+233 (0)20 000 0000")}
            {field("email", "Email", "name@raymond-gray.org")}
            {field("website", "Website", "www.raymond-gray.org")}
            {field("address", "Address", "3rd Mukose Link, Accra")}
          </div>
        </SectionCard>

        {/* Validation Details */}
        <SectionCard title="Validation Details">
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="expiresAt" className="text-xs text-muted-foreground">
                Expiry Date (Optional)
              </Label>
              <Input
                id="expiresAt"
                type="date"
                value={data.expiresAt ? data.expiresAt.split('T')[0] : ""}
                onChange={(e) =>
                  setData((prev) => ({ ...prev, expiresAt: e.target.value ? new Date(e.target.value).toISOString() : null }))
                }
                className="h-8 text-sm"
              />
            </div>
            <div className="flex items-center space-x-2 pt-1">
              <input
                type="checkbox"
                id="showExpiry"
                checked={!!data.showExpiry}
                onChange={(e) =>
                  setData((prev) => ({ ...prev, showExpiry: e.target.checked }))
                }
                className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
              />
              <Label htmlFor="showExpiry" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                Show Expiry Date on Card
              </Label>
            </div>
          </div>
        </SectionCard>

      </div>

      {/* ── Right: Preview + Export ────────────────────────────── */}
      <div className="space-y-4">


        <div className="flex items-center justify-end">
          <span className="text-xs text-muted-foreground">
            CR80 · 86mm × 54mm · Print-quality export
          </span>
        </div>

        {/* Card preview */}
        <SectionCard title="Preview">
          <div className="flex flex-col items-center gap-6 py-4 id-card-export-wrapper">
            <p className="text-xs text-muted-foreground mb-2">Click the card to flip</p>
            {/* The preview elements — using FlipCard */}
            <ThreeDCard>
              <FlipCard
                front={<IdCardFront data={data} scale={previewScale} />}
                back={<IdCardBack scale={previewScale} />}
              />
            </ThreeDCard>

            {/* Hidden refs for both (needed for export even when not shown) */}
            {/* We keep both mounted but hidden via absolute positioning offscreen */}
          </div>
        </SectionCard>

        {/* Export actions */}
        <SectionCard title="Export & Print">
          <div className="flex flex-col sm:flex-row flex-wrap gap-2">
            <Button
              variant="default"
              size="sm"
              disabled={isExporting || selectedUserId === "manual"}
              className="w-full sm:w-auto"
              onClick={handlePublish}
            >
              {isExporting ? (
                <Loader2 className="mr-1.5 size-3.5 animate-spin" />
              ) : (
                <Upload className="mr-1.5 size-3.5" />
              )}
              Publish Digital ID
            </Button>
            <div className="w-full h-px bg-border sm:hidden my-2" />
            <Button
              variant="outline"
              size="sm"
              disabled={isExporting}
              className="w-full sm:w-auto"
              onClick={() => withLoading(() => downloadPNG("front"))}
            >
              {isExporting ? (
                <Loader2 className="mr-1.5 size-3.5 animate-spin" />
              ) : (
                <FileImage className="mr-1.5 size-3.5" />
              )}
              Front PNG
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={isExporting}
              className="w-full sm:w-auto"
              onClick={() => withLoading(() => downloadPNG("back"))}
            >
              {isExporting ? (
                <Loader2 className="mr-1.5 size-3.5 animate-spin" />
              ) : (
                <FileImage className="mr-1.5 size-3.5" />
              )}
              Back PNG
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={isExporting}
              className="w-full sm:w-auto"
              onClick={() => withLoading(downloadPDF)}
            >
              {isExporting ? (
                <Loader2 className="mr-1.5 size-3.5 animate-spin" />
              ) : (
                <Download className="mr-1.5 size-3.5" />
              )}
              Download PDF
            </Button>
            <Button
              size="sm"
              disabled={isExporting}
              onClick={() => withLoading(printCard)}
              className="w-full sm:w-auto sm:ml-auto"
            >
              {isExporting ? (
                <Loader2 className="mr-1.5 size-3.5 animate-spin" />
              ) : (
                <Printer className="mr-1.5 size-3.5" />
              )}
              Print Both Sides
            </Button>
          </div>
          <p className="mt-3 text-[11px] text-muted-foreground">
            PNG and PDF exports render at 3× resolution (300 DPI equivalent) for
            professional card printing. Send to any commercial card printer.
          </p>
        </SectionCard>

        {/* Hidden high-res render targets (both sides, always mounted) */}
        <div
          className="pointer-events-none id-card-export-wrapper"
          style={{ position: "fixed", top: "-99999px", left: "-99999px" }}
          aria-hidden
        >
          <IdCardFront ref={frontRef} data={data} scale={PREVIEW_SCALE} />
          <IdCardBack ref={backRef} scale={PREVIEW_SCALE} />
        </div>
      </div>
    </div>
  );
}
