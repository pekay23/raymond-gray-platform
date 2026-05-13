import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Building Audits | Raymond Gray",
  description: "Comprehensive field-verified building audits to establish the baseline for safe, efficient, and commercially predictable facility governance.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
