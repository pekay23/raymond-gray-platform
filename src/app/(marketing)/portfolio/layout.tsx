import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Portfolio | Raymond Gray",
  description: "Browse Raymond Gray's project portfolio showcasing structural execution, interior finishing standards, and specialist craftsmanship across active and completed sites in Ghana.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
