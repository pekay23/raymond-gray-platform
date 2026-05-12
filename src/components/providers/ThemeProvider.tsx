"use client";

import * as React from "react";
import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes";

// Community hotfix for React 19 / Next.js 15+ to silence false-positive script injection console warnings.
if (typeof window !== "undefined" && process.env.NODE_ENV === "development") {
  const originalError = console.error;
  console.error = (...args: unknown[]) => {
    if (typeof args[0] === "string" && args[0].includes("Encountered a script tag while rendering React component")) {
      return;
    }
    originalError.apply(console, args);
  };
}

// Shared helper: writes/updates <style id="site-theme"> with correct :root + .dark blocks
export function injectThemeStyle(
  lightVars: Record<string, string>,
  darkVars: Record<string, string>
) {
  let styleTag = document.getElementById("site-theme") as HTMLStyleElement | null;
  if (!styleTag) {
    styleTag = document.createElement("style");
    styleTag.id = "site-theme";
    document.head.appendChild(styleTag);
  }

  const toCSS = (vars: Record<string, string>) =>
    Object.entries(vars)
      .filter(([, v]) => typeof v === "string" && v.trim() !== "")
      .map(([k, v]) => `  ${k.startsWith("--") ? k : `--${k}`}: ${v};`)
      .join("\n");

  styleTag.innerHTML = `:root {\n${toCSS(lightVars)}\n}\n.dark {\n${toCSS(darkVars)}\n}`;
}

/**
 * Parse the oklch Lightness (L) value from a string like "oklch(0.18 0 0)".
 * Returns null if the format is unrecognized.
 */
function parseOklchLightness(value: string | undefined): number | null {
  if (!value) return null;
  const match = value.trim().match(/oklch\(\s*([\d.]+)/i);
  return match ? parseFloat(match[1]) : null;
}

/**
 * Detect if the light/dark datasets are swapped by checking that the
 * "light" background has a higher luminance than the "dark" background.
 * If they're inverted, return them corrected (swapped).
 */
function ensureCorrectOrder(
  light: Record<string, string>,
  dark: Record<string, string>
): { light: Record<string, string>; dark: Record<string, string>; wasSwapped: boolean } {
  const lightL = parseOklchLightness(light["--background"]);
  const darkL  = parseOklchLightness(dark["--background"]);

  // If both are parseable and light background is DARKER than dark background → swap
  if (lightL !== null && darkL !== null && lightL < darkL) {
    console.warn("[ThemeProvider] Light/dark palettes were swapped in DB — auto-correcting.");
    return { light: dark, dark: light, wasSwapped: true };
  }

  return { light, dark, wasSwapped: false };
}

// Inner component so it can use useTheme after NextThemesProvider is mounted
function ThemeApplicator() {
  const { resolvedTheme } = useTheme();

  React.useEffect(() => {
    const apply = async () => {
      try {
        const res = await fetch("/api/admin/settings/theme");
        if (!res.ok) return;
        const data = await res.json();

        const rawLight: Record<string, string> = data.light || {};
        const rawDark:  Record<string, string> = data.dark  || {};

        const { light, dark, wasSwapped } = ensureCorrectOrder(rawLight, rawDark);
        injectThemeStyle(light, dark);

        // Persist the fix back to DB so the Settings editor also shows correct data
        if (wasSwapped) {
          await fetch("/api/admin/settings/theme", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ light, dark }),
          }).catch(() => {}); // best-effort
        }
      } catch (err) {
        console.error("Failed to fetch/apply site-wide theme:", err);
      }
    };

    apply();
  }, [resolvedTheme]);

  return null;
}

export function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      {...props}
    >
      <ThemeApplicator />
      {children}
    </NextThemesProvider>
  );
}
