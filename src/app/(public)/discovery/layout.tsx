import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Discovery | Raymond Gray",
  description: "Begin a structured conversation about your property, requirements, and timeline with Raymond Gray's senior team.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
