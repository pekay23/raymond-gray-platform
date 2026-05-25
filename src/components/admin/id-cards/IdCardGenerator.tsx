"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { IdCardFront, type IdCardData } from "./IdCardFront";
import { IdCardBack } from "./IdCardBack";
import { useIdCardExport } from "./useIdCardExport";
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

export function IdCardGenerator() {
  const [data, setData] = useState<IdCardData>(DEFAULT_DATA);
  const [activeSide, setActiveSide] = useState<"front" | "back">("front");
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
      .then((list: StaffUser[]) => {
        setUsers(list);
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
      setData((prev) => ({
        ...prev,
        name: user.name ?? prev.name,
        email: user.email ?? prev.email,
        position: user.specialty ?? prev.position,
        photoSrc: user.image ?? null,
      }));
    },
    [users]
  );

  // Handle photo upload
  const handlePhotoUpload = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (!file.type.startsWith("image/")) {
        toast.error("Please select an image file");
        return;
      }
      const reader = new FileReader();
      reader.onload = (ev) => {
        const result = ev.target?.result;
        if (typeof result === "string") {
          setData((prev) => ({ ...prev, photoSrc: result }));
        }
      };
      reader.readAsDataURL(file);
    },
    []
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
                  {users.map((u) => (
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
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="mr-1.5 size-3" />
                    Upload Photo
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
      </div>

      {/* ── Right: Preview + Export ────────────────────────────── */}
      <div className="space-y-4">
        {/* 
          This style block prevents html2canvas from crashing on oklch/lab colors 
          that get applied globally via the tailwind * selector (border-color, outline-color).
          Since the ID cards use their own explicit styling, we force global defaults to transparent.
        */}
        <style dangerouslySetInnerHTML={{ __html: `
          .id-card-export-wrapper * {
            border-color: transparent !important;
            outline-color: transparent !important;
          }
        `}} />

        {/* Preview toggle */}
        <div className="flex items-center gap-2">
          <Button
            variant={activeSide === "front" ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveSide("front")}
            className="h-8 text-xs"
          >
            Front
          </Button>
          <Button
            variant={activeSide === "back" ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveSide("back")}
            className="h-8 text-xs"
          >
            Back
          </Button>
          <span className="ml-auto text-xs text-muted-foreground">
            CR80 · 86mm × 54mm · Print-quality export
          </span>
        </div>

        {/* Card preview */}
        <SectionCard title="Preview">
          <div className="flex flex-col items-center gap-6 py-4 id-card-export-wrapper">
            {/* The preview elements — visible one at a time */}
            <div
              className="transition-all duration-300"
              style={{ display: activeSide === "front" ? "block" : "none" }}
            >
              <IdCardFront data={data} scale={previewScale} />
            </div>
            <div
              className="transition-all duration-300"
              style={{ display: activeSide === "back" ? "block" : "none" }}
            >
              <IdCardBack scale={previewScale} />
            </div>

            {/* Hidden refs for both (needed for export even when not shown) */}
            {/* We keep both mounted but hidden via absolute positioning offscreen */}
          </div>
        </SectionCard>

        {/* Export actions */}
        <SectionCard title="Export & Print">
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={isExporting}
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
              className="ml-auto"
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
