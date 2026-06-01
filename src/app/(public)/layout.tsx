import { TopNav, Footer } from "@/components/public";

/** Revalidate all marketing pages every hour via ISR */
export const revalidate = 3600;

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen bg-rg-bg rg-public overflow-x-hidden">
      <TopNav />
      {children}
      <Footer />
    </div>
  );
}
