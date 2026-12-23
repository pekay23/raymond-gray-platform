import type { Metadata } from "next";
import { MainAdvertisement } from "@/components/public/MainAdvertisement";

export const metadata: Metadata = {
  title: "Services | Raymond Gray",
  description: "Explore Raymond Gray vehicle repairs, engineering and technical services in Ghana, and find the right support for your requirement.",
};

export default function ServicesPage() {
  return <main><MainAdvertisement catalog /></main>;
}
