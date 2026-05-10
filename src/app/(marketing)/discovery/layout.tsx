import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pre-Mobilisation Discovery",
  description: "Begin a structured conversation about your property, requirements, and timeline.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
