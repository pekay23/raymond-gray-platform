"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { ShieldCheck, Loader2, Smartphone, CheckCircle2, XCircle } from "lucide-react";
import Image from "next/image";

export function TotpSecurityCard() {
  const [loading, setLoading] = useState(true);
  const [settingUp, setSettingUp] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [token, setToken] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [disabling, setDisabling] = useState(false);
  const [error, setError] = useState("");
  const [showSetup, setShowSetup] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const fetchStatus = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/auth/totp/setup");
        if (!cancelled && res.ok) {
          const data = await res.json();
          if (!cancelled && data.enabled) {
            setEnabled(true);
            setShowSetup(false);
          }
        }
      } catch {
        // silently fail
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchStatus();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleStartSetup = async () => {
    setSettingUp(true);
    setError("");
    try {
      const res = await fetch("/api/auth/totp/setup");
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to start setup");
      }
      const data = await res.json();
      if (data.enabled) {
        setEnabled(true);
        setShowSetup(false);
        toast.success("Two-factor authentication is already enabled");
        return;
      }
      setQrCode(data.qrCode);
      setSecret(data.secret);
      setShowSetup(true);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to start setup";
      toast.error(message);
    } finally {
      setSettingUp(false);
    }
  };

  const handleVerify = async () => {
    if (!token || token.length < 6) {
      setError("Please enter a 6-digit code");
      return;
    }
    setVerifying(true);
    setError("");
    try {
      const res = await fetch("/api/auth/totp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: token.trim() }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Verification failed");
      }
      setEnabled(true);
      setShowSetup(false);
      setToken("");
      toast.success("Two-factor authentication enabled successfully");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Invalid code";
      setError(message);
    } finally {
      setVerifying(false);
    }
  };

  const handleDisable = async () => {
    const code = window.prompt(
      "Disabling two-factor authentication makes your account less secure.\n\nEnter your current 6-digit authenticator code to confirm:"
    );
    if (!code) return;

    setDisabling(true);
    try {
      const res = await fetch("/api/auth/totp/disable", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: code.replace(/\D/g, "").slice(0, 6) }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to disable");
      }
      setEnabled(false);
      setQrCode(null);
      setSecret(null);
      setShowSetup(false);
      toast.success("Two-factor authentication disabled");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to disable";
      toast.error(message);
    } finally {
      setDisabling(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Smartphone className="w-4 h-4" />
          Two-Factor Authentication (TOTP)
        </CardTitle>
        <CardDescription>
          Add an extra layer of security by requiring a one-time code from your authenticator app when signing in.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {loading ? (
          <div className="flex items-center gap-2 py-4">
            <Loader2 className="w-4 h-4 text-muted-foreground animate-spin" />
            <span className="text-sm text-muted-foreground">Loading...</span>
          </div>
        ) : enabled && !showSetup ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-4 rounded-lg bg-success/10 border border-success/20">
              <CheckCircle2 className="w-5 h-5 text-success shrink-0" />
              <div>
                <p className="text-sm font-semibold text-success">Two-factor authentication is enabled</p>
                <p className="text-xs text-success/70 mt-1">
                  You will be prompted for a code from your authenticator app when signing in.
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              className="w-full gap-2 text-destructive border-destructive/30 hover:bg-destructive/10"
              onClick={handleDisable}
              disabled={disabling}
            >
              {disabling ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <XCircle className="w-4 h-4" />
              )}
              {disabling ? "Disabling..." : "Disable Two-Factor Auth"}
            </Button>
          </div>
        ) : showSetup ? (
          <div className="space-y-6">
            <div className="text-center space-y-4">
              <div className="inline-block p-4 bg-white rounded-lg border border-border">
                {qrCode && (
                  <Image
                    src={qrCode}
                    alt="QR Code for authenticator app"
                    width={192}
                    height={192}
                    className="mx-auto"
                  />
                )}
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium">Scan this QR code with your authenticator app</p>
                <p className="text-xs text-muted-foreground">
                  Use Google Authenticator, Authy, Microsoft Authenticator, or any TOTP-compatible app.
                </p>
              </div>
              {secret && (
                <div className="p-3 rounded-lg bg-muted/30 border border-border/50">
                  <p className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1">
                    Or enter this key manually
                  </p>
                  <code className="text-xs font-mono bg-background px-2 py-1 rounded border border-border select-all">
                    {secret}
                  </code>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Verify the code</label>
              <div className="flex gap-2">
                <Input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  placeholder="000000"
                  value={token}
                  onChange={(e) => {
                    setToken(e.target.value.replace(/\D/g, "").slice(0, 6));
                    setError("");
                  }}
                  className="font-mono text-center text-lg tracking-widest"
                  disabled={verifying}
                />
                <Button
                  onClick={handleVerify}
                  disabled={verifying || token.length < 6}
                  className="gap-2"
                >
                  {verifying ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4" />
                  )}
                  {verifying ? "Verifying..." : "Verify"}
                </Button>
              </div>
              {error && (
                <p className="text-xs text-destructive">{error}</p>
              )}
              <p className="text-[10px] text-muted-foreground">
                After scanning the QR code, enter the 6-digit code shown in your authenticator app.
              </p>
            </div>

            <Button
              variant="ghost"
              size="sm"
              className="w-full text-muted-foreground"
              onClick={() => {
                setShowSetup(false);
                setToken("");
                setError("");
              }}
            >
              Cancel
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="py-4 text-center">
              <ShieldCheck className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">Two-factor authentication is not enabled.</p>
            </div>
            <Button
              variant="outline"
              className="w-full gap-2"
              onClick={handleStartSetup}
              disabled={settingUp}
            >
              <Smartphone className="w-4 h-4" />
              {settingUp ? "Setting up..." : "Set Up Two-Factor Auth"}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}