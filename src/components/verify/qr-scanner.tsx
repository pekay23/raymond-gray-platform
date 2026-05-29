"use client";

import { useCallback, useEffect, useState } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle, Search } from "lucide-react";
import { toast } from "sonner";

export function QrScanner() {
  const [scanResult, setScanResult] = useState<string | null>(null);
  const [manualCode, setManualCode] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState<"success" | "error" | null>(null);
  const [verifiedStaff, setVerifiedStaff] = useState<{ name: string; staffId: string; role: string; position: string } | null>(null);

  const handleVerification = useCallback(async (code: string) => {
    setIsVerifying(true);
    setVerificationStatus(null);
    try {
      let staffId = code;

      // If the scanned code is a full URL, extract the 'id' parameter
      try {
        const url = new URL(code);
        const urlId = url.searchParams.get("id");
        if (urlId) {
          staffId = urlId;
        }
      } catch {
        // It's not a valid URL, so assume it's just the ID string directly
      }

      const res = await fetch("/api/client/verify-staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ staffId })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.verified) {
          setVerifiedStaff(data.staff);
          setVerificationStatus("success");
          toast.success(`Verified: ${data.staff.name}`);
        } else {
          setVerificationStatus("error");
          toast.error("Verification failed.");
        }
      } else {
        const err = await res.json();
        setVerificationStatus("error");
        toast.error(err.error || "Invalid Staff Code.");
      }
    } catch {
      setVerificationStatus("error");
      toast.error("Verification failed.");
    } finally {
      setIsVerifying(false);
    }
  }, []);

  useEffect(() => {
    // We only mount the scanner if we haven't scanned yet
    if (scanResult) return;

    // Initialize the scanner
    const scanner = new Html5QrcodeScanner(
      "reader",
      { fps: 10, qrbox: { width: 250, height: 250 } },
      /* verbose= */ false
    );

    scanner.render(
      (decodedText) => {
        // Stop scanning when we get a result
        setScanResult(decodedText);
        scanner.clear();
        handleVerification(decodedText);
      },
      () => {
        // Ignore scan failures, they happen continuously until a code is found
      }
    );

    return () => {
      scanner.clear().catch(console.error);
    };
  }, [scanResult, handleVerification]);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCode.trim()) return;
    setScanResult(manualCode);
    handleVerification(manualCode.trim());
  };

  const resetScanner = () => {
    setScanResult(null);
    setManualCode("");
    setVerificationStatus(null);
    setVerifiedStaff(null);
  };

  return (
    <div className="w-full max-w-md mx-auto space-y-8">
      {/* Scanner Section */}
      {!scanResult ? (
        <div className="space-y-6">
          <div className="rounded-xl overflow-hidden border bg-black shadow-sm">
            <div id="reader" className="w-full"></div>
          </div>
          
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">
                Or enter manually
              </span>
            </div>
          </div>

          <form onSubmit={handleManualSubmit} className="flex gap-2">
            <Input 
              placeholder="Enter Staff ID..." 
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              className="flex-1"
            />
            <Button type="submit" disabled={!manualCode.trim() || isVerifying}>
              <Search className="size-4 mr-2" />
              Verify
            </Button>
          </form>
        </div>
      ) : (
        <div className="rounded-xl border bg-card p-8 text-center shadow-sm space-y-6">
          {isVerifying ? (
            <div className="flex flex-col items-center justify-center space-y-4 animate-pulse">
              <div className="size-16 rounded-full bg-muted flex items-center justify-center">
                <Search className="size-8 text-muted-foreground animate-spin" />
              </div>
              <h3 className="text-lg font-medium">Verifying Staff Identity...</h3>
            </div>
          ) : verificationStatus === "success" ? (
            <div className="flex flex-col items-center justify-center space-y-4">
              <div className="size-16 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 dark:bg-emerald-900/30">
                <CheckCircle2 className="size-8" />
              </div>
              <h3 className="text-xl font-semibold text-emerald-600">Verified Staff</h3>
              {verifiedStaff && (
                <div className="w-full rounded-lg border bg-muted/30 p-4 text-left space-y-1.5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold">{verifiedStaff.name}</span>
                    <span className="font-mono text-xs font-bold text-primary">{verifiedStaff.staffId}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{verifiedStaff.position} · {verifiedStaff.role}</p>
                </div>
              )}
              <p className="text-sm text-muted-foreground">
                This individual is an authorized staff member assigned to your site.
              </p>
              <Button onClick={resetScanner} variant="outline" className="mt-4">
                Scan Another Code
              </Button>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center space-y-4">
              <div className="size-16 rounded-full bg-destructive/10 flex items-center justify-center text-destructive">
                <XCircle className="size-8" />
              </div>
              <h3 className="text-xl font-semibold text-destructive">Verification Failed</h3>
              <p className="text-sm text-muted-foreground">
                We could not verify this code. Please check the ID or contact support.
              </p>
              <Button onClick={resetScanner} variant="outline" className="mt-4">
                Try Again
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
