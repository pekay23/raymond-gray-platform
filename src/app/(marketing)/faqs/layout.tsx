import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "FAQs | Raymond Gray",
  description: "Find answers to frequently asked questions about Raymond Gray's services, booking process, pricing, safety standards, and support options.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
