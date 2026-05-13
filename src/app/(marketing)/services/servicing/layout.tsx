import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Equipment Servicing | Raymond Gray",
  description: "Professional preventive servicing for generators, AC units, water pumps, and critical plant equipment. Protect longevity with scheduled care.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
