import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Engineering Services",
  description: "Expert engineering solutions including HVAC, electrical, BMS, and fleet maintenance. Proactive maintenance to prevent downtime.",
  openGraph: {
    title: "Engineering Services | Raymond Gray",
    description: "Expert engineering solutions including HVAC, electrical, BMS, and fleet maintenance. Proactive maintenance to prevent downtime.",
    url: "https://raymond-gray.netlify.app/services/engineering",
  }
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}