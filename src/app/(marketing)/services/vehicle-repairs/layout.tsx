import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Vehicle Repairs & Servicing",
  description: "Professional vehicle maintenance packages (A1-B2), diagnostics, and emergency repairs. Book online and track your job.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
