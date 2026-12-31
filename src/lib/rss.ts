import Parser from "rss-parser";
import { createAdminSupabase } from "@/lib/supabase/admin";

const parser = new Parser({
  timeout: 12000,
  headers: {
    "User-Agent": "PROPERTEA-Newsroom-Bot/1.0 (+https://propertea.today)",
  },
});

function normalizeUrl(raw: string): string {
  try {
    const u = new URL(raw.trim());
    const remove = [
      "utm_source",
      "utm_medium",
      "utm_campaign",
      "utm_term",
      "utm_content",
      "fbclid",
      "gclid",
    ];
    remove.forEach((k) => u.searchParams.delete(k));
    return u.toString();
  } catch {
    return raw.trim();
  }
}

function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 70) +
    "-" +
    Math.random().toString(36).slice(2, 6)
  );
}

export async function runRssIngestion(): Promise<{
  feedsChecked: number;
  articlesInserted: number;
  errors: string[];
}> {
  const admin = createAdminSupabase();
  if (!admin) {
    throw new Error("Supabase admin credentials are not configured.");
  }

  const startedAt = new Date().toISOString();
  const { data: feeds } = await admin
    .from("rss_feeds")
    .select("*")
    .eq("active", true);

  let articlesInserted = 0;
  const errors: string[] = [];

  for (const feed of feeds || []) {
    try {
      const parsed = await parser.parseURL(feed.feed_url);
      const items = (parsed.items || []).slice(0, 15);

      for (const item of items) {
        if (!item.link || !item.title) continue;
        const canonical = normalizeUrl(item.link);
        const publishedAt = item.isoDate
          ? new Date(item.isoDate).toISOString()
          : new Date().toISOString();

        const excerpt = (item.contentSnippet || item.summary || "")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 500);

        const { error } = await admin.from("raw_articles").upsert(
          {
            feed_id: feed.id,
            canonical_url: canonical,
            title: item.title.trim(),
            excerpt,
            author: item.creator || item.author || null,
            published_at: publishedAt,
            continent: feed.continent,
          },
          { onConflict: "canonical_url", ignoreDuplicates: true }
        );
        if (!error) articlesInserted += 1;
      }

      await admin
        .from("rss_feeds")
        .update({ last_fetched_at: new Date().toISOString(), last_error: null })
        .eq("id", feed.id);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unknown RSS fetch error";
      errors.push(`${feed.source_name}: ${msg}`);
      await admin
        .from("rss_feeds")
        .update({ last_fetched_at: new Date().toISOString(), last_error: msg })
        .eq("id", feed.id);
    }
  }

  await admin.from("cron_runs").insert({
    job_type: "ingest",
    status: errors.length > 0 && articlesInserted === 0 ? "error" : "success",
    items_processed: articlesInserted,
    error_log: errors.length ? errors.join("\n") : null,
    started_at: startedAt,
    finished_at: new Date().toISOString(),
  });

  return {
    feedsChecked: (feeds || []).length,
    articlesInserted,
    errors,
  };
}

function tokenSet(title: string): Set<string> {
  const stop = new Set([
    "the",
    "and",
    "for",
    "with",
    "from",
    "that",
    "this",
    "into",
    "over",
    "amid",
    "new",
    "says",
    "after",
    "more",
  ]);
  return new Set(
    title
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, "")
      .split(/\s+/)
      .filter((w) => w.length >= 4 && !stop.has(w))
  );
}

function similarity(a: Set<string>, b: Set<string>): number {
  if (!a.size || !b.size) return 0;
  let shared = 0;
  a.forEach((w) => {
    if (b.has(w)) shared += 1;
  });
  return shared / Math.min(a.size, b.size);
}

export async function runStoryClustering(): Promise<{ clustersCreated: number }> {
  const admin = createAdminSupabase();
  if (!admin) {
    throw new Error("Supabase admin credentials are not configured.");
  }

  const startedAt = new Date().toISOString();
  const cutoff = new Date(Date.now() - 72 * 3600 * 1000).toISOString();

  const { data: raw } = await admin
    .from("raw_articles")
    .select("*, rss_feeds(source_name, country)")
    .eq("clustered", false)
    .gte("published_at", cutoff)
    .order("published_at", { ascending: false })
    .limit(60);

  if (!raw || raw.length === 0) {
    await admin.from("cron_runs").insert({
      job_type: "cluster",
      status: "success",
      items_processed: 0,
      started_at: startedAt,
      finished_at: new Date().toISOString(),
    });
    return { clustersCreated: 0 };
  }

  type RawItem = (typeof raw)[number];
  const groups: RawItem[][] = [];

  for (const article of raw) {
    const tokens = tokenSet(article.title);
    let placed = false;
    for (const group of groups) {
      if (similarity(tokens, tokenSet(group[0].title)) >= 0.4) {
        group.push(article);
        placed = true;
        break;
      }
    }
    if (!placed) groups.push([article]);
  }

  let clustersCreated = 0;

  for (const group of groups.slice(0, 20)) {
    const lead = group[0];
    const sources = group.map((g) => {
      const feedMeta = g.rss_feeds as { source_name?: string; country?: string } | null;
      return {
        article_id: g.id,
        source_name: feedMeta?.source_name || "Industry Source",
        source_region: feedMeta?.country || g.continent,
        original_title: g.title,
        article_url: g.canonical_url,
        published_at: g.published_at,
      };
    });

    const summary =
      lead.excerpt && lead.excerpt.length > 40
        ? lead.excerpt
        : `Reported across ${sources.length} industry ${sources.length === 1 ? "source" : "sources"} covering ${lead.continent} residential building and community management developments.`;

    const { data: cluster } = await admin
      .from("story_clusters")
      .insert({
        slug: slugify(lead.title),
        headline: lead.title,
        executive_summary: summary,
        key_takeaways: [
          `Primary coverage from ${sources[0].source_name} (${sources[0].source_region}).`,
          sources.length > 1
            ? `Corroborated across ${sources.length} independent regional outlets.`
            : `Single-source trade briefing curated for the ${lead.continent} desk.`,
          `Direct outbound links to all cited publishers are included below.`,
        ],
        coverage_angles:
          sources.length > 1
            ? `Covered across ${sources.map((s) => s.source_name).join(", ")}, offering complementary regional perspectives on operational impact.`
            : null,
        continent: lead.continent,
        country_tags: Array.from(new Set(sources.map((s) => s.source_region))),
        topic_tags: ["Market Moves"],
        regional_terms: ["Residential"],
        source_count: sources.length,
        published_at: lead.published_at,
      })
      .select("id")
      .single();

    if (cluster) {
      await admin.from("story_cluster_articles").insert(
        sources.map((s) => ({
          cluster_id: cluster.id,
          ...s,
        }))
      );
      await admin
        .from("raw_articles")
        .update({ clustered: true })
        .in(
          "id",
          group.map((g) => g.id)
        );
      clustersCreated += 1;
    }
  }

  await admin.from("cron_runs").insert({
    job_type: "cluster",
    status: "success",
    items_processed: clustersCreated,
    started_at: startedAt,
    finished_at: new Date().toISOString(),
  });

  return { clustersCreated };
}
