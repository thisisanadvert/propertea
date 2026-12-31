import Parser from "rss-parser";
import { createAdminSupabase } from "@/lib/supabase/admin";

const USER_AGENT =
  "Mozilla/5.0 (compatible; PROPERTEA-Newsroom-Bot/1.0; +https://propertea.today)";

const parser = new Parser({
  timeout: 12000,
  headers: {
    "User-Agent": USER_AGENT,
  },
});

interface ParsedFeedItem {
  url: string;
  title: string;
  excerpt: string;
  author: string | null;
  publishedAt: string;
}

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

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&ndash;/g, "-")
    .replace(/&mdash;/g, "-")
    .replace(/\s+/g, " ")
    .trim();
}

function titleFromUrl(url: string): string {
  try {
    const u = new URL(url);
    const slugParam = u.searchParams.get("slug");
    const lastSeg =
      slugParam ||
      u.pathname
        .split("/")
        .filter(Boolean)
        .pop() ||
      "Industry Update";
    const words = lastSeg
      .replace(/\.(html|php|htm)$/i, "")
      .split(/[-_]+/)
      .filter(Boolean);
    return words
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ")
      .slice(0, 140);
  } catch {
    return "Industry Update";
  }
}

async function fetchPageMeta(
  url: string
): Promise<{ title?: string; excerpt?: string }> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    const res = await fetch(url, {
      headers: { "User-Agent": USER_AGENT },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return {};
    const html = (await res.text()).slice(0, 30000);
    const titleMatch =
      html.match(
        /<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i
      ) || html.match(/<title[^>]*>([^<]+)<\/title>/i);
    const descMatch =
      html.match(
        /<meta[^>]+(?:property=["']og:description["']|name=["']description["'])[^>]+content=["']([^"']+)["']/i
      );
    return {
      title: titleMatch ? decodeHtmlEntities(titleMatch[1]) : undefined,
      excerpt: descMatch
        ? decodeHtmlEntities(descMatch[1]).slice(0, 480)
        : undefined,
    };
  } catch {
    return {};
  }
}

async function fetchSitemapItems(
  sitemapUrl: string
): Promise<ParsedFeedItem[]> {
  const res = await fetch(sitemapUrl, {
    headers: { "User-Agent": USER_AGENT },
  });
  if (!res.ok) throw new Error(`Status code ${res.status}`);
  const xml = await res.text();

  // Follow first child sitemap if this is a sitemap index
  if (xml.includes("<sitemapindex")) {
    const childMatch = xml.match(/<loc>([^<]+)<\/loc>/i);
    if (childMatch) {
      return fetchSitemapItems(childMatch[1].trim());
    }
    return [];
  }

  const entries: Array<{ loc: string; lastmod?: string }> = [];
  const urlBlocks = xml.match(/<url>[\s\S]*?<\/url>/gi) || [];
  for (const block of urlBlocks) {
    const loc = (block.match(/<loc>([^<]+)<\/loc>/i) || [])[1]?.trim();
    const lastmod = (block.match(/<lastmod>([^<]+)<\/lastmod>/i) || [])[1]?.trim();
    if (!loc) continue;
    if (
      /\/(article|articles|news|news-opinion|blog|insights|weekly|post)\//i.test(
        loc
      )
    ) {
      entries.push({ loc, lastmod });
    }
  }

  entries.sort((a, b) => {
    const da = a.lastmod ? Date.parse(a.lastmod) : 0;
    const db = b.lastmod ? Date.parse(b.lastmod) : 0;
    return db - da;
  });

  const top = entries.slice(0, 6);
  const items: ParsedFeedItem[] = [];
  for (const entry of top) {
    const meta = await fetchPageMeta(entry.loc);
    items.push({
      url: normalizeUrl(entry.loc),
      title: meta.title || titleFromUrl(entry.loc),
      excerpt: meta.excerpt || "",
      author: null,
      publishedAt: entry.lastmod
        ? new Date(entry.lastmod).toISOString()
        : new Date().toISOString(),
    });
  }
  return items;
}

async function fetchHtmlBlogItems(pageUrl: string): Promise<ParsedFeedItem[]> {
  const res = await fetch(pageUrl, {
    headers: { "User-Agent": USER_AGENT },
  });
  if (!res.ok) throw new Error(`Status code ${res.status}`);
  const html = await res.text();
  const base = new URL(pageUrl);

  const seen = new Set<string>();
  const items: ParsedFeedItem[] = [];
  const linkRe = /<a[^>]+href=["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let match: RegExpExecArray | null;

  while ((match = linkRe.exec(html)) && items.length < 8) {
    const href = match[1].trim();
    const text = decodeHtmlEntities(match[2].replace(/<[^>]+>/g, " "));
    if (text.length < 20 || text.length > 180) continue;
    if (!/(post\.php\?slug=|\/article\/|\/news-opinion\/|\/blog\/|\/weekly\/)/i.test(href)) {
      continue;
    }
    let absolute: string;
    try {
      absolute = normalizeUrl(new URL(href, base).toString());
    } catch {
      continue;
    }
    if (seen.has(absolute)) continue;
    seen.add(absolute);

    items.push({
      url: absolute,
      title: text.slice(0, 140),
      excerpt: "",
      author: null,
      publishedAt: new Date().toISOString(),
    });
  }
  return items;
}

async function fetchFeedItems(feedUrl: string): Promise<ParsedFeedItem[]> {
  if (/sitemap.*\.xml/i.test(feedUrl)) {
    return fetchSitemapItems(feedUrl);
  }

  const res = await fetch(feedUrl, {
    headers: { "User-Agent": USER_AGENT },
  });
  if (!res.ok) throw new Error(`Status code ${res.status}`);
  const body = await res.text();

  if (body.includes("<rss") || body.includes("<feed") || body.includes("<channel")) {
    const sanitized = body.replace(
      /&(?!(amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/g,
      "&amp;"
    );
    const parsed = await parser.parseString(sanitized);
    return (parsed.items || [])
      .slice(0, 15)
      .filter((item) => Boolean(item.link && item.title))
      .map((item) => ({
        url: normalizeUrl(item.link!),
        title: item.title!.trim(),
        excerpt: (item.contentSnippet || item.summary || "")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 500),
        author: item.creator || item.author || null,
        publishedAt: item.isoDate
          ? new Date(item.isoDate).toISOString()
          : new Date().toISOString(),
      }));
  }

  return fetchHtmlBlogItems(feedUrl);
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
      const items = await fetchFeedItems(feed.feed_url);

      for (const item of items) {
        const { error } = await admin.from("raw_articles").upsert(
          {
            feed_id: feed.id,
            canonical_url: item.url,
            title: item.title,
            excerpt: item.excerpt,
            author: item.author,
            published_at: item.publishedAt,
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
