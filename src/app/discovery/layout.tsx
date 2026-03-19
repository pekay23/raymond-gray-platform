import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Discovery Reports",
  description: "View and manage comprehensive site discovery reports and building integrity audits.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
