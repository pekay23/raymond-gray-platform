import { ThemeProvider } from "@/components/providers/ThemeProvider";

export default function PortalDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div suppressHydrationWarning className="contents">
      <ThemeProvider>
        {children}
      </ThemeProvider>
    </div>
  );
}
