"use client";

import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { KeyRound, ShieldCheck, Loader2, Trash2, Info, ChevronDown, Smartphone } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface PasskeyCredential {
  id: string;
  name?: string;
  createdAt?: string;
}

export function PasskeySecurityCard() {
  const [credentials, setCredentials] = useState<PasskeyCredential[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const fetchedRef = useRef(false);

  useEffect(() => {
    // Only run this effect once on mount
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
    
    // Define an inner async function for data fetching
    const fetchCreds = async () => {
      const supported = typeof window !== "undefined" && typeof window.PublicKeyCredential !== "undefined";
      setIsSupported(supported);
      
      if (!supported) {
        setLoading(false);
        return;
      }
      
      if (fetchedRef.current) return;
      fetchedRef.current = true;

      try {
        const res = await fetch("/api/auth/passkey/credentials");
        if (res.ok) {
          const data = await res.json();
          setCredentials(data.credentials || []);
        }
      } catch {
        // Silently fail
      } finally {
        setLoading(false);
      }
    };

    fetchCreds();
  }, []);

  const refreshCredentials = async () => {
    try {
      const res = await fetch("/api/auth/passkey/credentials");
      if (res.ok) {
        const data = await res.json();
        setCredentials(data.credentials || []);
      }
    } catch {
      // Silently fail
    }
  };

  const handleAddPasskey = async (attachment?: 'platform' | 'cross-platform') => {
    setAdding(true);
    try {
      const optionsRes = await fetch("/api/auth/passkey/register-options", { 
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(attachment ? { attachment } : {}) 
      });
      if (!optionsRes.ok) {
        const err = await optionsRes.json().catch(() => ({}));
        throw new Error(err.error || "Failed to get registration options");
      }
      const { options } = await optionsRes.json();

      const { startRegistration } = await import("@simplewebauthn/browser");
      const attResp = await startRegistration({ optionsJSON: options });

      const verifyRes = await fetch("/api/auth/passkey/register-verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ credential: attResp }),
      });
      if (!verifyRes.ok) {
        const err = await verifyRes.json().catch(() => ({}));
        throw new Error(err.error || "Registration verification failed");
      }

      toast.success("Passkey added successfully");
      await refreshCredentials();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to add passkey";
      if (message.includes("timed out or was not allowed") || message.includes("NotAllowedError")) {
        toast.error("Passkey creation cancelled or timed out.");
      } else {
        toast.error(message);
      }
    } finally {
      setAdding(false);
    }
  };

  const handleDeletePasskey = async (credentialId: string) => {
    setDeleting(credentialId);
    try {
      const res = await fetch(`/api/auth/passkey/credentials/${credentialId}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to delete passkey");
      }
      toast.success("Passkey removed");
      setCredentials((prev) => prev.filter((c) => c.id !== credentialId));
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to delete passkey";
      toast.error(message);
    } finally {
      setDeleting(null);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <KeyRound className="w-4 h-4" />
          Passkey Authentication
        </CardTitle>
        <CardDescription>
          Log in with biometrics or a device PIN — faster and more secure than passwords.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!mounted || loading ? (
          <div className="flex items-center gap-2 py-4">
            <Loader2 className="w-4 h-4 text-muted-foreground animate-spin" />
            <span className="text-sm text-muted-foreground">Loading credentials...</span>
          </div>
        ) : !isSupported ? (
          <div className="py-4 px-3 rounded-lg bg-warning/10 border border-warning/20 flex items-start gap-3">
            <Info className="w-4 h-4 text-warning shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-foreground">Passkeys not supported</p>
              <p className="text-xs text-muted-foreground mt-1">
                Your browser or device does not support WebAuthn passkeys. Use a modern browser (Chrome 109+, Safari 16+, Edge 109+) on a device with a compatible security chip to enable this feature.
              </p>
            </div>
          </div>
        ) : credentials.length === 0 ? (
          <div className="py-4 text-center">
            <ShieldCheck className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">No passkeys registered yet.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {credentials.map((cred) => (
              <div
                key={cred.id}
                className="flex items-center justify-between gap-3 p-3 rounded-lg border border-border/50 bg-muted/20"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <KeyRound className="w-4 h-4 text-primary shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {cred.name || "Passkey"}
                    </p>
                    {cred.createdAt && (
                      <p className="text-[10px] text-muted-foreground">
                        Added {new Date(cred.createdAt).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Delete passkey"
                  className="h-8 w-8 text-muted-foreground hover:text-destructive"
                  onClick={() => handleDeletePasskey(cred.id)}
                  disabled={deleting === cred.id}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            ))}
          </div>
        )}

        {mounted && isSupported && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                className="w-full gap-2"
                disabled={adding}
              >
                <KeyRound className="w-4 h-4" />
                {adding ? "Adding Passkey..." : "Add Passkey"}
                <ChevronDown className="w-4 h-4 ml-auto opacity-50" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[320px]">
              <DropdownMenuItem onClick={() => handleAddPasskey('platform')} className="cursor-pointer">
                <div className="flex items-start gap-3 p-1">
                  <KeyRound className="w-4 h-4 mt-0.5 text-muted-foreground" />
                  <div className="flex flex-col gap-1">
                    <span className="font-medium">This Device</span>
                    <span className="text-xs text-muted-foreground leading-snug">Use Touch ID, Face ID, or Windows Hello on this device.</span>
                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAddPasskey('cross-platform')} className="cursor-pointer">
                <div className="flex items-start gap-3 p-1">
                  <Smartphone className="w-4 h-4 mt-0.5 text-muted-foreground" />
                  <div className="flex flex-col gap-1">
                    <span className="font-medium">Phone or Security Key</span>
                    <span className="text-xs text-muted-foreground leading-snug">Bypass Mac prompts. Scan a QR code with your phone or insert a key.</span>
                  </div>
                </div>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </CardContent>
    </Card>
  );
}