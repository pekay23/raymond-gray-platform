import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://raymond-gray.netlify.app";

  const staticRoutes = [
    "",
    "/about",
    "/contact",
    "/faqs",
    "/discovery",
    "/services",
    "/services/ifm",
    "/services/engineering",
    "/services/workplace",
    "/services/hospitality",
    "/services/vehicle-repairs",
    "/services/construction",
  ];

  return staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: route === "" ? 1 : route === "/services" ? 0.9 : 0.7,
  }));
}
