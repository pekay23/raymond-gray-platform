import type { Metadata } from "next";
import { TopNav, Footer } from "@/components/ifm-archive";
import "@/components/ifm-archive/legacy-public.css";

export const metadata: Metadata = {
  title: "IFM marketing archive",
  description: "Archived Raymond Gray integrated facility management marketing website.",
  robots: { index: false, follow: true },
};

export default function IFMArchiveLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="rg-ifm-archive">
      <div className="relative min-h-screen bg-rg-bg rg-public overflow-x-hidden">
        <TopNav />
        {children}
        <Footer />
      </div>
    </div>
  );
}
