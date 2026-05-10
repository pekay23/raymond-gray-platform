import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Integrated Facility Management (IFM)",
  description: "We combine soft and hard services into a single, seamless solution. One partner, one contract, one point of accountability.",
  openGraph: {
    title: "Integrated Facility Management | Raymond Gray",
    description: "We combine soft and hard services into a single, seamless solution. One partner, one contract, one point of accountability.",
    url: "https://raymond-gray.netlify.app/services/ifm",
  }
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}