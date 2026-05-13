import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Emergency Repairs | Raymond Gray",
  description: "24/7 emergency repair dispatch for electrical failure, plumbing floods, and AC breakdowns. Fast-track fixes with transparent call-out pricing.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
