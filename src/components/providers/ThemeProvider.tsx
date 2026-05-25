"use client";

import * as React from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";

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

/**
 * Portal theme provider — two modes only: light + dark (class strategy).
 * Brand tokens live in globals.css under `.rg-portal` / `.dark .rg-portal`;
 * there is no runtime palette injection (the multi-preset customizer was retired).
 */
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
      {children}
    </NextThemesProvider>
  );
}
