import { Metadata } from "next";
import { TopNav, Footer } from "@/components/public";

/** Revalidate all marketing pages every hour via ISR */
export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Raymond Gray | Integrated Facilities Management",
  description: "Seamless soft and hard facility services for corporate, residential, and institutional clients in Ghana.",
};

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen bg-rg-bg rg-public">
      <TopNav />
      {children}
      <Footer />
    </div>
  );
}
