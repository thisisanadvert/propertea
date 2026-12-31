import type { MetadataRoute } from "next";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://propertea.today"
).replace(/\/$/, "");

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/story/", "/about", "/editorial-standards", "/advertise", "/contact", "/request-access", "/privacy", "/terms"],
        disallow: ["/admin", "/api/", "/auth/", "/edition", "/jobs"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
