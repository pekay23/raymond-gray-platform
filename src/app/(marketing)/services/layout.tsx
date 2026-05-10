import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Our Services",
  description: "Explore our comprehensive suite of soft and hard facility services, including technical engineering, IFM, cleaning, security, and vehicle repairs.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
