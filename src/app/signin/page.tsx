"use client";

import { authenticate, completeTwoFactorLogin, authenticatePasskey, signInWithSharedAuth } from "./actions";
import { useState, Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Loader2, AlertCircle, Eye, EyeOff, KeyRound, Smartphone } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { DisplayHeading, Reveal } from "@/components/public";
import { startAuthentication } from "@simplewebauthn/browser";

function SignInForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [requiresTwoFactor, setRequiresTwoFactor] = useState(false);
  const [totpCode, setTotpCode] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);

  const searchParams = useSearchParams();

  const callbackUrl = searchParams.get("callbackUrl");
  const registered = searchParams.get("registered");
  const authError = searchParams.get("error");

  useEffect(() => {
    if (registered) {
      toast.success("Account created! Please sign in.");
    }
  }, [registered]);

  const authErrorMessage = authError === "account_not_linked"
    ? "This central account is not linked to a Raymond Gray portal account yet. Sign in with your current portal credentials, then link the account."
    : authError === "shared_auth_unavailable"
      ? "Shared sign-in is temporarily unavailable. Use your current portal sign-in while this is resolved."
      : "";
  const visibleError = error || authErrorMessage;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    const result = await authenticate(email, password, callbackUrl);
    if (result?.requiresTwoFactor) {
      setRequiresTwoFactor(true);
    } else if (result?.error) {
      setError(result.error);
    }
    setIsLoading(false);
  };

  const handleTotpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (totpCode.length < 6) return;

    setIsVerifying(true);
    setError("");

    const result = await completeTwoFactorLogin(email, password, totpCode, callbackUrl);
    if (result?.error) {
      setError(result.error);
    }
    setIsVerifying(false);
  };

  const handlePasskeyLogin = async () => {
    setIsLoading(true);
    setError("");
    try {
      const optRes = await fetch("/api/auth/passkey/login-options", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email || undefined }),
      });
      if (!optRes.ok) throw new Error("Failed to get passkey options");
      const { options } = await optRes.json();

      const credential = await startAuthentication(options);

      const verRes = await fetch("/api/auth/passkey/login-verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ credential }),
      });

      if (!verRes.ok) throw new Error("Passkey verification failed");
      const data = await verRes.json().catch(() => ({} as { redirectTo?: string, passkeyToken?: string }));

      if (data.passkeyToken) {
        const result = await authenticatePasskey(data.passkeyToken);
        if (result?.error) throw new Error(result.error);
      }

      toast.success("Successfully logged in with Passkey");
      window.location.href = data.redirectTo || callbackUrl || "/client/dashboard";
    } catch (err: unknown) {
      console.error(err);
      const error = err instanceof Error ? err : new Error(String(err));
      if (error.name === 'NotAllowedError' || error.message?.includes('timed out or was not allowed')) {
        setError('Passkey prompt was cancelled or timed out. Please try again.');
      } else {
        setError(error.message || "Passkey login failed");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md">
      {visibleError && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-rg-destructive/5 text-rg-destructive p-4 mb-6 flex items-center gap-3 text-sm font-mono uppercase tracking-tight border border-rg-destructive/10"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          {visibleError}
        </motion.div>
      )}

      {requiresTwoFactor ? (
        <form onSubmit={handleTotpSubmit} className="flex flex-col gap-6 sm:gap-8">
          <div className="text-center space-y-2">
            <Smartphone className="w-10 h-10 mx-auto text-rg-accent" />
            <p className="text-sm font-medium text-rg-ink">Two-Factor Authentication</p>
            <p className="text-xs text-rg-ink-mute">
              Enter the 6-digit code from your authenticator app.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <label className="font-mono text-[10px] tracking-widest uppercase text-rg-ink-mute text-center">
              Authentication Code
            </label>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={6}
              value={totpCode}
              onChange={(e) => {
                setTotpCode(e.target.value.replace(/\D/g, "").slice(0, 6));
                setError("");
              }}
              className="w-full bg-transparent border-b border-rg-line py-3 focus:border-rg-accent outline-none transition-colors text-rg-ink text-center text-2xl tracking-[0.5em] font-mono"
              placeholder="000000"
              required
              disabled={isVerifying}
              autoFocus
            />
          </div>

          <button 
            type="submit" 
            disabled={isVerifying || totpCode.length < 6}
            className="rg-btn rg-btn-filled w-full justify-center h-[52px]"
          >
            {isVerifying ? <Loader2 className="animate-spin w-5 h-5" /> : "Verify Code"} <span>→</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setRequiresTwoFactor(false);
              setTotpCode("");
              setError("");
            }}
            className="text-center text-[10px] font-mono tracking-widest uppercase text-rg-ink-mute hover:text-rg-accent transition-colors"
          >
            ← Back to Sign In
          </button>
        </form>
      ) : (
        <div className="flex flex-col gap-4 sm:gap-8">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 sm:gap-8">
          <div className="flex flex-col gap-2">
            <label className="font-mono text-[10px] tracking-widest uppercase text-rg-ink-mute">Email Address</label>
            <div className="relative">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-transparent border-b border-rg-line py-2 focus:border-rg-accent outline-none transition-colors text-rg-ink"
                placeholder="name@company.com"
                required
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="font-mono text-[10px] tracking-widest uppercase text-rg-ink-mute">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-transparent border-b border-rg-line py-2 focus:border-rg-accent outline-none transition-colors text-rg-ink"
                placeholder="••••••••"
                required
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-0 top-3 text-rg-ink-mute hover:text-rg-accent transition-colors"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex justify-end">
            <Link 
              href="/auth/forgot-password" 
              className="font-mono text-[10px] tracking-widest uppercase text-rg-ink-mute hover:text-rg-accent transition-colors"
            >
              Forgot Password?
            </Link>
          </div>

          <button 
            type="submit" 
            disabled={isLoading}
            className="rg-btn rg-btn-filled w-full justify-center h-[48px]"
          >
            {isLoading ? <Loader2 className="animate-spin w-5 h-5" /> : "Sign In"} <span>→</span>
          </button>

        </form>

          <form action={signInWithSharedAuth}>
            <input type="hidden" name="callbackUrl" value={callbackUrl || ""} />
            <button
              type="submit"
              className="rg-btn w-full justify-center h-[48px] bg-rg-bg-2 border border-rg-line hover:border-rg-accent text-rg-ink transition-colors"
            >
              Continue with Raymond Gray Auth
            </button>
          </form>

          <div className="relative flex items-center justify-center">
            <div className="absolute border-t border-rg-line w-full"></div>
            <span className="bg-rg-bg px-4 text-rg-ink-mute font-mono text-[10px] uppercase tracking-widest relative z-10">Or</span>
          </div>

          <button 
            type="button" 
            onClick={handlePasskeyLogin}
            disabled={isLoading}
            className="rg-btn w-full justify-center h-[48px] bg-rg-bg-2 border border-rg-line hover:border-rg-accent text-rg-ink transition-colors"
          >
            <KeyRound className="w-5 h-5 mr-2" />
            Sign in with Passkey
          </button>
        </div>
      )}

      <div className="mt-6 pt-6 border-t border-rg-line flex flex-col gap-2 text-center">
        <p className="text-rg-ink-soft text-sm italic-font">
          Don&apos;t have an account?{' '}
          <Link href="/auth/signup" className="text-rg-ink font-bold hover:text-rg-accent transition-colors">
            Create one
          </Link>
        </p>
        <p className="text-xs text-rg-ink-mute">
          Existing portal account? <Link href="/auth/link" className="text-rg-ink font-medium hover:text-rg-accent">Link your Raymond Gray Auth account</Link>
        </p>
        <p className="text-[10px] font-mono tracking-widest uppercase text-rg-ink-mute">
          <Link href="/privacy" className="hover:text-rg-accent transition-colors">Privacy</Link>
          {" · "}
          <Link href="/terms" className="hover:text-rg-accent transition-colors">Terms</Link>
        </p>
      </div>
    </div>
  );
}

export default function SignIn() {
  return (
    <div className="min-h-screen flex bg-rg-bg-2 rg-public">
      
      {/* Left Side - Image/Brand */}
      <div className="hidden lg:flex w-[45%] relative bg-rg-bg overflow-hidden flex-col justify-between">
        <Reveal variant="img" className="absolute inset-0 z-0 h-full w-full">
          <Image 
            src="/images/heros/hero-signin.webp" 
            alt="Raymond Gray Office" 
            fill 
            sizes="45vw"
            className="object-cover object-top" 
            priority
          />
        </Reveal>
        
        {/* Dark Overlay for Text Readability */}
        <div className="absolute inset-0 bg-black/70 z-1" />
        
        <div className="relative z-10 p-8 lg:p-12">
          <div className="mb-10 lg:mb-16">
            <Link href="/" className="inline-block transition-opacity hover:opacity-80">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/logos/Raymondgraylogo169WhiteNoBG.png"
                alt="Raymond Gray Logo"
                className="object-contain"
                style={{
                  height: '72px',
                  width: 'auto',
                  padding: '4px 0',
                }}
              />
            </Link>
          </div>
          <Reveal>
            <DisplayHeading as="h1" size="lg" className="text-white mb-6 drop-shadow-md">
              Professional <em className="text-teal-300 ml-3">facility</em> management, governed.
            </DisplayHeading>
            <p className="text-white/90 text-lg leading-relaxed max-w-sm drop-shadow-md">
              Manage your properties, track requests, and monitor performance — all in one disciplined workspace.
            </p>
          </Reveal>
        </div>

        <div className="relative z-10 p-8 lg:p-12">
          <div className="flex items-center gap-4">
            {[
              { value: "FM", label: "Facilities Management" },
              { value: "3+", label: "Service Portals" },
              { value: "24/7", label: "Live Tracking" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="flex-1 rounded-xl border border-white/20 bg-black/40 p-3 text-center backdrop-blur-md"
              >
                <span className="block text-lg font-black text-white">{stat.value}</span>
                <span className="text-[9px] font-bold tracking-widest text-white/70 uppercase">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="relative flex min-h-screen flex-1 flex-col bg-rg-bg">
        
        {/* Top bar — back link and mobile logo */}
        <div className="absolute top-0 left-0 right-0 p-6 lg:p-8 z-10 flex items-center justify-between w-full">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center">
            <Link href="/" className="inline-block transition-opacity hover:opacity-80">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/logos/RaymondgraylogoNoBG.png"
                alt="Raymond Gray Logo"
                className="object-contain"
                style={{ height: '28px', width: 'auto' }}
              />
            </Link>
          </div>
          
          {/* Spacer for desktop alignment */}
          <div className="hidden lg:block"></div>

          <Link
            href="/"
            className="text-[10px] font-mono tracking-widest uppercase text-rg-ink-mute hover:text-rg-accent transition-colors"
          >
            ← Back to site
          </Link>
        </div>

        {/* Centered Content */}
        <div className="flex-1 flex flex-col justify-center items-center p-6 lg:p-12 w-full">
          <div className="w-full max-w-md">
            {/* Heading */}
            <div className="pb-8 lg:pb-12 text-center lg:text-left">
              <DisplayHeading as="h2" size="md" className="m-0">Welcome <em>back</em>.</DisplayHeading>
              <p className="text-rg-ink-mute text-base mt-3">Sign in to your portal account.</p>
            </div>

            {/* Form area */}
            <Reveal delay={100} variant="fade">
              <Suspense fallback={<div className="font-mono text-[10px] tracking-widest uppercase text-rg-ink-mute">Loading Portal...</div>}>
                <SignInForm />
              </Suspense>
            </Reveal>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 lg:p-6 text-center">
          <p className="text-[10px] tracking-widest text-rg-ink-mute uppercase font-mono">
            © {new Date().getFullYear()} Raymond Gray Integrated Facilities & Engineering. All rights reserved.
          </p>
        </div>
      </div>

    </div>
  );
}
