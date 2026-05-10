import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://raymond-gray.netlify.app";

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin/", "/client/", "/technician/", "/api/", "/signin"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
