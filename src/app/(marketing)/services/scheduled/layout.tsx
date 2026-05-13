import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Scheduled Maintenance | Raymond Gray",
  description: "Book non-urgent repairs and routine maintenance 3-5 days ahead at predictable rates. Structured care for your property with professional execution.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
