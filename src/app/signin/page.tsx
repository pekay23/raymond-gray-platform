"use client";

import { authenticate } from "./actions";
import { useState, Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Loader2, AlertCircle, ArrowLeft, Eye, EyeOff, KeyRound } from "lucide-react";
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

  const searchParams = useSearchParams();

  const callbackUrl = searchParams.get("callbackUrl");
  const registered = searchParams.get("registered");

  useEffect(() => {
    if (registered) {
      toast.success("Account created! Please sign in.");
    }
  }, [registered]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    const result = await authenticate(email, password, callbackUrl);
    if (result?.error) {
      setError(result.error);
    }
    setIsLoading(false);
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

      toast.success("Successfully logged in with Passkey");
      window.location.href = callbackUrl || "/portal/dashboard";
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
    <div className="w-full max-w-md bg-white p-10 md:p-12 shadow-soft border border-rg-line relative z-10">
      <div className="mb-10 flex flex-col gap-6">
        <Image 
          src="/images/logos/RaymondgraylogoNoBG.png" 
          alt="Raymond Gray Logo" 
          width={180} 
          height={40} 
          className="object-contain"
        />
        <DisplayHeading as="h2" size="md" className="m-0">Welcome <em>back</em>.</DisplayHeading>
      </div>

      {error && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-rg-destructive/5 text-rg-destructive p-4 mb-8 flex items-center gap-3 text-sm font-mono uppercase tracking-tight border border-rg-destructive/10"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </motion.div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-8">
        <div className="flex flex-col gap-2">
          <label className="font-mono text-[10px] tracking-widest uppercase text-rg-ink-mute">Email Address</label>
          <div className="relative">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-transparent border-b border-rg-line py-3 focus:border-rg-accent outline-none transition-colors text-rg-ink"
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
              className="w-full bg-transparent border-b border-rg-line py-3 focus:border-rg-accent outline-none transition-colors text-rg-ink"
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
          className="rg-btn rg-btn-filled w-full justify-center h-[60px]"
        >
          {isLoading ? <Loader2 className="animate-spin w-5 h-5" /> : "Sign In"} <span>→</span>
        </button>
        <div className="relative flex items-center justify-center my-2">
          <div className="absolute border-t border-rg-line w-full"></div>
          <span className="bg-white px-4 text-rg-ink-mute font-mono text-[10px] uppercase tracking-widest relative z-10">Or</span>
        </div>

        <button 
          type="button" 
          onClick={handlePasskeyLogin}
          disabled={isLoading}
          className="rg-btn w-full justify-center h-[60px] bg-rg-bg-2 border border-rg-line hover:border-rg-accent text-rg-ink transition-colors"
        >
          <KeyRound className="w-5 h-5 mr-2" />
          Sign in with Passkey
        </button>
      </form>

      <div className="mt-10 pt-10 border-t border-rg-line flex flex-col gap-4 text-center">
        <p className="text-rg-ink-soft text-sm italic-font">
          Don&apos;t have an account?{' '}
          <Link href="/auth/signup" className="text-rg-ink font-bold hover:text-rg-accent transition-colors">
            Create one
          </Link>
        </p>
        <Link href="/" className="inline-flex items-center justify-center gap-2 text-[10px] font-mono tracking-widest uppercase text-rg-ink-mute hover:text-rg-accent transition-colors">
          <ArrowLeft className="w-3 h-3" /> Back to Home
        </Link>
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
      <div className="hidden lg:flex w-1/2 relative bg-rg-invert-bg overflow-hidden items-center justify-center">
        <Reveal variant="img" className="absolute inset-0 z-0">
          <Image 
            src="/images/heros/hero-signin.webp" 
            alt="Raymond Gray Office" 
            fill 
            sizes="50vw"
            className="object-cover" 
            priority
          />
        </Reveal>
        
        {/* Added Dark Overlay for Contrast Legibility */}
        <div className="absolute inset-0 bg-slate-900/50 z-1" />
        
        <div className="relative z-10 text-white p-20 max-w-2xl">
          <Reveal>
            <DisplayHeading as="h1" size="lg" className="text-white mb-8">
              Professional <em>facility</em> management, governed.
            </DisplayHeading>
            <p className="text-white/70 text-xl leading-relaxed max-w-md">
              Manage your properties, track requests, and monitor performance — all in one disciplined workspace.
            </p>
          </Reveal>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 bg-rg-bg lg:bg-rg-bg-2">
        <Reveal delay={300} variant="fade">
          <Suspense fallback={<div className="font-mono text-[10px] tracking-widest uppercase text-rg-ink-mute">Loading Portal...</div>}>
            <SignInForm />
          </Suspense>
        </Reveal>
      </div>

    </div>
  );
}
