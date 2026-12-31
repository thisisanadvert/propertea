import type { MetadataRoute } from "next";
import { createAdminSupabase } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://propertea.today"
).replace(/\/$/, "");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: "daily", priority: 1.0 },
    { url: `${SITE_URL}/about`, changeFrequency: "monthly", priority: 0.7 },
    {
      url: `${SITE_URL}/editorial-standards`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/advertise`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    { url: `${SITE_URL}/contact`, changeFrequency: "monthly", priority: 0.5 },
    {
      url: `${SITE_URL}/request-access`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    { url: `${SITE_URL}/privacy`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/terms`, changeFrequency: "yearly", priority: 0.3 },
  ];

  const admin = createAdminSupabase();
  if (!admin) return staticRoutes;

  const { data: stories } = await admin
    .from("story_clusters")
    .select("slug, published_at, updated_at")
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .limit(5000);

  const storyRoutes: MetadataRoute.Sitemap = (stories || []).map((story) => ({
    url: `${SITE_URL}/story/${story.slug}`,
    lastModified: new Date(story.updated_at || story.published_at),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticRoutes, ...storyRoutes];
}
