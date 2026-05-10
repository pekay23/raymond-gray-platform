"use client";

import { SessionProvider } from "next-auth/react";

/**
 * Root-level providers for the application.
 * 
 * Navigation and footer are handled by each route group's own layout:
 * - (marketing)/layout.tsx → TopNav + Footer (public components)
 * - (portal)/layout.tsx → PortalSidebar (portal components)
 * 
 * ThemeProvider is NOT included here to ensure themes only apply to
 * portal pages (/admin, /client, /technician). ThemeProvider is instead
 * included in PortalShell which wraps authenticated portal routes.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <div id="main-content" className="relative">
        {children}
      </div>
    </SessionProvider>
  );
}
