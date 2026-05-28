"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/portal/PageHeader";
import { SectionCard } from "@/components/portal/SectionCard";
import { Grid, Loader2, AlertCircle } from "lucide-react";
import type { Html5QrcodeScanner } from "html5-qrcode";

export default function ScanEquipmentPage() {
  const router = useRouter();
  const [error, setError] = useState<string>("");
  const [scanning, setScanning] = useState(true);

  useEffect(() => {
    // Dynamic import to avoid SSR issues with html5-qrcode
    let scanner: Html5QrcodeScanner | null = null;

    const startScanner = async () => {
      try {
        const { Html5QrcodeScanner } = await import("html5-qrcode");
        scanner = new Html5QrcodeScanner(
          "qr-reader",
          { fps: 10, qrbox: { width: 250, height: 250 }, aspectRatio: 1.0 },
          false
        );

        scanner.render(
          (decodedText: string) => {
            // Stop scanning once we get a result
            setScanning(false);
            if (scanner) {
              scanner.clear();
            }

            // Check if it's a valid equipment URL or ID
            // Expected URL: https://[domain]/portal/equipment/[id]
            try {
              if (decodedText.includes("/portal/equipment/")) {
                const url = new URL(decodedText);
                router.push(url.pathname);
              } else {
                // Treat it as a direct ID
                router.push(`/portal/equipment/${decodedText}`);
              }
            } catch (err) {
              // If not a valid URL but looks like an ID
              router.push(`/portal/equipment/${decodedText}`);
            }
          },
          (errorMessage: string) => {
            // Ignore normal scanning errors (e.g., QR not found in frame)
            // console.warn(errorMessage);
          }
        );
      } catch (err) {
        console.error("Failed to initialize scanner:", err);
        setError("Failed to access camera. Please ensure you have granted camera permissions.");
        setScanning(false);
      }
    };

    startScanner();

    return () => {
      if (scanner) {
        scanner.clear().catch(console.error);
      }
    };
  }, [router]);

  return (
    <div className="space-y-6 pb-12">
      <PageHeader
        title="Scan Asset Tag"
        subtitle="Point your camera at the equipment QR code to view its history and log service."
        backHref="/portal"
      />

      <SectionCard title="QR Scanner" icon={Grid}>
        {error ? (
          <div className="flex flex-col items-center justify-center space-y-4 rounded-xl border border-destructive/20 bg-destructive/5 p-8 text-center text-destructive">
            <AlertCircle className="h-10 w-10" />
            <p className="text-sm font-medium">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 rounded-lg bg-destructive px-4 py-2 text-sm font-bold text-destructive-foreground hover:bg-destructive/90"
            >
              Try Again
            </button>
          </div>
        ) : (
          <div className="mx-auto max-w-md overflow-hidden rounded-2xl border-2 border-primary/20 bg-black/5">
            <div id="qr-reader" className="w-full [&>div]:border-none [&_video]:object-cover" />
            {scanning && (
              <div className="flex items-center justify-center gap-2 p-4 text-sm font-medium text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" /> Scanning for QR code...
              </div>
            )}
          </div>
        )}
      </SectionCard>
    </div>
  );
}
