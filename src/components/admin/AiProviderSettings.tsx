"use client";

import { useEffect, useState } from "react";
import { Save, Loader2, Sparkles, CheckCircle2, XCircle, KeyRound } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { SectionCard } from "@/components/portal/SectionCard";

type Provider = "gemini" | "openrouter" | "openai";

const UNCHANGED = "__UNCHANGED__";

const PROVIDER_META: Record<Provider, { label: string; keyHint: string; getKeyUrl: string }> = {
  gemini: {
    label: "Google Gemini",
    keyHint: "Free tier available — recommended.",
    getKeyUrl: "https://aistudio.google.com/app/apikey",
  },
  openrouter: {
    label: "OpenRouter",
    keyHint: "One key, 200+ models (Gemini, Claude, GPT, Llama).",
    getKeyUrl: "https://openrouter.ai/keys",
  },
  openai: {
    label: "OpenAI",
    keyHint: "GPT models.",
    getKeyUrl: "https://platform.openai.com/api-keys",
  },
};

const ORDER: Provider[] = ["gemini", "openrouter", "openai"];

// Curated model presets per provider (users can still enter a custom model).
const MODEL_PRESETS: Record<Provider, { value: string; label: string }[]> = {
  gemini: [
    { value: "gemini-2.0-flash", label: "Gemini 2.0 Flash (fast, free tier)" },
    { value: "gemini-2.0-flash-lite", label: "Gemini 2.0 Flash-Lite (cheapest)" },
    { value: "gemini-2.5-flash", label: "Gemini 2.5 Flash (newer, balanced)" },
    { value: "gemini-2.5-pro", label: "Gemini 2.5 Pro (most capable)" },
    { value: "gemini-1.5-pro", label: "Gemini 1.5 Pro (legacy)" },
  ],
  openrouter: [
    { value: "google/gemini-2.0-flash-exp:free", label: "Gemini 2.0 Flash (free)" },
    { value: "google/gemini-2.5-flash", label: "Gemini 2.5 Flash" },
    { value: "google/gemini-2.5-pro", label: "Gemini 2.5 Pro" },
    { value: "anthropic/claude-3.5-sonnet", label: "Claude 3.5 Sonnet" },
    { value: "openai/gpt-4o-mini", label: "GPT-4o mini" },
    { value: "meta-llama/llama-3.3-70b-instruct:free", label: "Llama 3.3 70B (free)" },
  ],
  openai: [
    { value: "gpt-4o-mini", label: "GPT-4o mini (cheap)" },
    { value: "gpt-4o", label: "GPT-4o" },
    { value: "gpt-4.1-mini", label: "GPT-4.1 mini" },
    { value: "gpt-4.1", label: "GPT-4.1" },
  ],
};

const CUSTOM = "__custom__";

interface ProviderState {
  model: string;
  hasKey: boolean;
  keyMask: string;
  envFallback: boolean;
  /** new key typed by the user; UNCHANGED means keep stored value */
  keyInput: string;
}

interface ApiResponse {
  provider: Provider;
  fallbackProvider: Provider;
  gemini: Omit<ProviderState, "keyInput">;
  openrouter: Omit<ProviderState, "keyInput">;
  openai: Omit<ProviderState, "keyInput">;
  active: { provider: Provider; model: string } | null;
}

const selectClass =
  "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

export function AiProviderSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [provider, setProvider] = useState<Provider>("gemini");
  const [fallbackProvider, setFallbackProvider] = useState<Provider>("openrouter");
  const [active, setActive] = useState<{ provider: Provider; model: string } | null>(null);
  const [providers, setProviders] = useState<Record<Provider, ProviderState>>({
    gemini: { model: "", hasKey: false, keyMask: "", envFallback: false, keyInput: UNCHANGED },
    openrouter: { model: "", hasKey: false, keyMask: "", envFallback: false, keyInput: UNCHANGED },
    openai: { model: "", hasKey: false, keyMask: "", envFallback: false, keyInput: UNCHANGED },
  });

  const hydrate = (d: ApiResponse) => {
    setProvider(d.provider);
    setFallbackProvider(d.fallbackProvider);
    setActive(d.active);
    setProviders({
      gemini: { ...d.gemini, keyInput: UNCHANGED },
      openrouter: { ...d.openrouter, keyInput: UNCHANGED },
      openai: { ...d.openai, keyInput: UNCHANGED },
    });
  };

  useEffect(() => {
    fetch("/api/admin/settings/ai")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: ApiResponse) => hydrate(d))
      .catch(() => toast.error("Failed to load AI settings"))
      .finally(() => setLoading(false));
  }, []);

  const setKeyInput = (p: Provider, value: string) =>
    setProviders((prev) => ({ ...prev, [p]: { ...prev[p], keyInput: value } }));
  const setModel = (p: Provider, value: string) =>
    setProviders((prev) => ({ ...prev, [p]: { ...prev[p], model: value } }));

  const save = async () => {
    setSaving(true);
    try {
      const body = {
        provider,
        fallbackProvider,
        gemini: providers.gemini.keyInput,
        openrouter: providers.openrouter.keyInput,
        openai: providers.openai.keyInput,
        geminiModel: providers.gemini.model,
        openrouterModel: providers.openrouter.model,
        openaiModel: providers.openai.model,
      };
      const res = await fetch("/api/admin/settings/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setActive(data.active);
      // refresh masks / hasKey
      const refreshed = await fetch("/api/admin/settings/ai").then((r) => r.json());
      hydrate(refreshed);
      toast.success("AI settings saved.");
    } catch {
      toast.error("Failed to save AI settings.");
    } finally {
      setSaving(false);
    }
  };

  const test = async () => {
    setTesting(true);
    try {
      const res = await fetch("/api/admin/settings/ai/test", { method: "POST" });
      const data = await res.json();
      if (data.ok) {
        toast.success(`AI responded via ${PROVIDER_META[data.provider as Provider]?.label || data.provider}.`);
      } else {
        toast.error(data.message || "No provider responded.");
      }
    } catch {
      toast.error("Test failed.");
    } finally {
      setTesting(false);
    }
  };

  if (loading) {
    return (
      <SectionCard title="AI Providers" description="Manage AI keys and model selection">
        <div className="flex items-center gap-2 text-muted-foreground py-6">
          <Loader2 className="w-4 h-4 animate-spin" /> Loading AI configuration…
        </div>
      </SectionCard>
    );
  }

  return (
    <SectionCard
      title="AI Providers"
      description="Choose your AI provider and manage API keys. Keys are encrypted at rest and override any set via environment variables."
    >
      <div className="space-y-6">
        {/* Active status banner */}
        <div className={`flex items-start gap-3 rounded-xl border p-4 ${active ? "border-primary/30 bg-primary/5" : "border-amber-500/30 bg-amber-500/5"}`}>
          <div className={`p-2 rounded-lg shrink-0 ${active ? "bg-primary/10" : "bg-amber-500/10"}`}>
            <Sparkles className={`w-5 h-5 ${active ? "text-primary" : "text-amber-500"}`} />
          </div>
          <div className="min-w-0">
            <h4 className="text-sm font-bold">
              {active ? "AI is active" : "No AI provider configured"}
            </h4>
            <p className="text-xs text-muted-foreground mt-0.5">
              {active
                ? `Currently using ${PROVIDER_META[active.provider]?.label || active.provider} · ${active.model}`
                : "Add an API key below to enable AI classification and the estate report."}
            </p>
          </div>
        </div>

        {/* Provider order */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="ai-primary">Primary Provider</Label>
            <select id="ai-primary" className={selectClass} value={provider} onChange={(e) => setProvider(e.target.value as Provider)}>
              {ORDER.map((p) => (
                <option key={p} value={p}>{PROVIDER_META[p].label}</option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="ai-fallback">Fallback Provider</Label>
            <select id="ai-fallback" className={selectClass} value={fallbackProvider} onChange={(e) => setFallbackProvider(e.target.value as Provider)}>
              {ORDER.map((p) => (
                <option key={p} value={p}>{PROVIDER_META[p].label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Per-provider key + model */}
        <div className="space-y-4">
          {ORDER.map((p) => {
            const st = providers[p];
            const meta = PROVIDER_META[p];
            const editing = st.keyInput !== UNCHANGED;
            return (
              <div key={p} className="rounded-xl border border-border bg-card p-4">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2">
                    <KeyRound className="w-4 h-4 text-muted-foreground" />
                    <h4 className="font-bold text-sm">{meta.label}</h4>
                    {st.hasKey ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-primary">
                        <CheckCircle2 className="w-3 h-3" /> Key set
                      </span>
                    ) : st.envFallback ? (
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-500">Using env var</span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                        <XCircle className="w-3 h-3" /> No key
                      </span>
                    )}
                  </div>
                  <a href={meta.getKeyUrl} target="_blank" rel="noopener noreferrer" className="text-[11px] font-semibold text-primary hover:underline shrink-0">
                    Get a key →
                  </a>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor={`${p}-key`} className="text-xs">API Key</Label>
                    <Input
                      id={`${p}-key`}
                      type="password"
                      autoComplete="off"
                      placeholder={st.hasKey ? `Saved (${st.keyMask}) — type to replace` : "Paste API key"}
                      value={editing ? st.keyInput : ""}
                      onChange={(e) => setKeyInput(p, e.target.value)}
                    />
                    {st.hasKey && (
                      <button
                        type="button"
                        onClick={() => setKeyInput(p, editing ? UNCHANGED : "")}
                        className="text-[11px] text-muted-foreground hover:text-destructive"
                      >
                        {editing ? "Keep existing key" : "Clear stored key"}
                      </button>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor={`${p}-model`} className="text-xs">Model</Label>
                    {(() => {
                      const presets = MODEL_PRESETS[p];
                      const isPreset = presets.some((m) => m.value === st.model);
                      return (
                        <>
                          <select
                            id={`${p}-model`}
                            className={selectClass}
                            value={isPreset ? st.model : CUSTOM}
                            onChange={(e) => setModel(p, e.target.value === CUSTOM ? "" : e.target.value)}
                          >
                            {presets.map((m) => (
                              <option key={m.value} value={m.value}>{m.label}</option>
                            ))}
                            <option value={CUSTOM}>Custom…</option>
                          </select>
                          {!isPreset && (
                            <Input
                              aria-label={`${meta.label} custom model id`}
                              value={st.model}
                              onChange={(e) => setModel(p, e.target.value)}
                              placeholder="custom model id"
                            />
                          )}
                        </>
                      );
                    })()}
                  </div>
                </div>
                <p className="text-[11px] text-muted-foreground mt-2">{meta.keyHint}</p>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <Button onClick={save} disabled={saving} className="gap-2">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save AI Settings
          </Button>
          <Button onClick={test} disabled={testing} variant="outline" className="gap-2">
            {testing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            Test Connection
          </Button>
        </div>
      </div>
    </SectionCard>
  );
}
