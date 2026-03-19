"use client";

import { SessionProvider } from "next-auth/react";
import { usePathname } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

/**
 * Root-level providers for the application.
 * 
 * Note: ThemeProvider is NOT included here to ensure themes only apply to
 * portal pages (/admin, /client, /technician). ThemeProvider is instead
 * included in PortalShell which wraps authenticated portal routes.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // Hide Navbar/Footer on dashboard routes
  const isDashboard = pathname?.startsWith("/admin") || 
                      pathname?.startsWith("/technician") || 
                      pathname?.startsWith("/client");

  return (
    <SessionProvider>
      {!isDashboard && <Navbar />}
      
      {/* If it's a dashboard, the sidebar layout handles the structure */}
      <div id="main-content" className={isDashboard ? "" : "min-h-screen"}>
        {children}
      </div>

      {!isDashboard && <Footer />}
    </SessionProvider>
  );
}
