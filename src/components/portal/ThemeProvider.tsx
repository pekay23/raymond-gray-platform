"use client";

import { useEffect } from "react";
import { DEFAULT_THEME } from "@/lib/theme-defaults";

const CACHE_KEY = "rg-portal-theme";

function applyTheme(theme: Record<string, string>) {
  const root = document.documentElement;
  for (const [cssVar, value] of Object.entries(theme)) {
    root.style.setProperty(cssVar, value);
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Phase 1: Instant paint from localStorage cache
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) {
        applyTheme(JSON.parse(cached));
      }
    } catch {
      // Ignore parse errors
    }

    // Phase 2: Fetch authoritative theme from API
    fetch("/api/admin/settings/theme")
      .then((res) => res.json())
      .then((data: Record<string, string>) => {
        const merged = { ...DEFAULT_THEME, ...data };
        applyTheme(merged);
        localStorage.setItem(CACHE_KEY, JSON.stringify(merged));
      })
      .catch(() => {
        applyTheme(DEFAULT_THEME);
      });
  }, []);

  return <>{children}</>;
}
