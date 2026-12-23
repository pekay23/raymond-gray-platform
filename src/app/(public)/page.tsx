export const dynamic = "force-dynamic"; // Preserve the verified Cloudflare production marketing route rendering mode.
import type { Metadata } from "next";
import { MainAdvertisement } from "@/components/public/MainAdvertisement";
import { WhatsAppCTA } from "@/components/public";

export const metadata: Metadata = {
  title: { absolute: "Raymond Gray | Vehicle Repairs, Engineering & Technical Services" },
  description: "Vehicle repairs and maintenance, engineering services and technical support in Ghana. Find the right service and discuss your requirements with Raymond Gray.",
  openGraph: {
    title: "Raymond Gray | Vehicle Repairs, Engineering & Technical Services",
    description: "Vehicle repairs, engineering and technical services in Ghana.",
    url: "https://www.raymond-gray.org/",
    images: ["/images/heros/automotive.webp"],
  },
  twitter: { card: "summary_large_image", title: "Raymond Gray | Vehicle Repairs, Engineering & Technical Services", description: "Vehicle repairs, engineering and technical services in Ghana.", images: ["/images/heros/automotive.webp"] },
};

export default function Home() {
  return <main><MainAdvertisement /><WhatsAppCTA /></main>;
}
