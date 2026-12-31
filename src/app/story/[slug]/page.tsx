import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentMember } from "@/lib/auth";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { Masthead } from "@/components/Masthead";
import { Footer } from "@/components/Footer";

export const dynamic = "force-dynamic";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://propertea.today"
).replace(/\/$/, "");

async function getPublishedStory(slug: string) {
  const admin = createAdminSupabase();
  if (!admin) return null;

  const { data: story } = await admin
    .from("story_clusters")
    .select("*")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  return story;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const story = await getPublishedStory(slug);

  if (!story) {
    return {
      title: "Story Not Found | PROPERTEA",
      robots: { index: false, follow: false },
    };
  }

  const canonical = `${SITE_URL}/story/${story.slug}`;
  return {
    title: `${story.headline} | PROPERTEA`,
    description: story.executive_summary,
    alternates: { canonical },
    robots: { index: true, follow: true },
    openGraph: {
      title: story.headline,
      description: story.executive_summary,
      url: canonical,
      siteName: "PROPERTEA",
      type: "article",
      publishedTime: story.published_at,
    },
  };
}

export default async function StoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const member = await getCurrentMember();
  const { slug } = await params;
  const admin = createAdminSupabase();

  if (!admin) notFound();

  const story = await getPublishedStory(slug);
  if (!story) notFound();

  const sources = member
    ? (
        await admin
          .from("story_cluster_articles")
          .select("*")
          .eq("cluster_id", story.id)
          .order("published_at", { ascending: false })
      ).data
    : null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: story.headline,
    description: story.executive_summary,
    datePublished: story.published_at,
    dateModified: story.updated_at || story.published_at,
    articleSection: story.continent,
    isAccessibleForFree: false,
    publisher: {
      "@type": "Organization",
      name: "PROPERTEA",
      url: SITE_URL,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE_URL}/story/${story.slug}`,
    },
  };

  return (
    <div className="min-h-screen flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Masthead member={member} />
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8">
        <Link
          href={member ? "/edition" : "/"}
          className="text-xs font-bold uppercase tracking-wider text-teal hover:underline"
        >
          &larr; {member ? "Back to Global Edition" : "PROPERTEA.TODAY Home"}
        </Link>

        <article className="mt-5 ft-card border-t-4 border-t-claret p-6 sm:p-10">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-bold uppercase tracking-wider text-claret">
              {story.continent}
            </span>
            <span className="text-muted">·</span>
            <span className="bg-teal/10 text-teal font-bold px-2 py-0.5">
              {story.source_count}{" "}
              {story.source_count === 1 ? "Cited Source" : "Cited Sources"}
            </span>
            <span className="text-muted">
              {new Date(story.published_at).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>
          </div>

          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-ink mt-3 leading-tight">
            {story.headline}
          </h1>

          <p className="mt-5 text-base sm:text-lg text-ink leading-relaxed">
            {story.executive_summary}
          </p>

          {member ? (
            <>
              {Array.isArray(story.key_takeaways) &&
                story.key_takeaways.length > 0 && (
                  <section className="mt-8 bg-paper-alt border border-rule p-5">
                    <h2 className="text-xs font-bold uppercase tracking-widest text-ink">
                      Key Takeaways
                    </h2>
                    <ul className="mt-3 space-y-2 text-sm text-ink list-disc pl-5">
                      {story.key_takeaways.map((pt: string, i: number) => (
                        <li key={i}>{pt}</li>
                      ))}
                    </ul>
                  </section>
                )}

              {story.coverage_angles && (
                <section className="mt-6 border-l-4 border-teal pl-4 py-1">
                  <h2 className="text-xs font-bold uppercase tracking-widest text-teal">
                    Multi-Source Coverage Angles
                  </h2>
                  <p className="mt-1.5 text-sm text-muted leading-relaxed">
                    {story.coverage_angles}
                  </p>
                </section>
              )}

              <section className="mt-8 pt-6 border-t border-rule">
                <h2 className="text-xs font-bold uppercase tracking-widest text-ink mb-4">
                  Cited Sources &amp; Original Reporting
                </h2>
                {sources && sources.length > 0 ? (
                  <div className="space-y-3">
                    {sources.map((src) => (
                      <a
                        key={src.article_id}
                        href={src.article_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block bg-paper border border-rule hover:border-ink p-4 transition-colors"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-claret">
                            {src.source_name}
                          </span>
                          <span className="text-muted">
                            {src.source_region} ·{" "}
                            {new Date(src.published_at).toLocaleDateString(
                              "en-GB"
                            )}
                          </span>
                        </div>
                        <div className="mt-1 text-sm font-bold text-ink">
                          {src.original_title} &rarr;
                        </div>
                      </a>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-muted">
                    Editorial seed brief. Live RSS ingestion automatically links
                    every ingested publisher URL here.
                  </p>
                )}
              </section>
            </>
          ) : (
            <section className="mt-8 bg-paper-alt border border-rule border-t-2 border-t-claret p-6 sm:p-8">
              <p className="text-xs font-bold uppercase tracking-widest text-claret">
                Verified Members Only
              </p>
              <h2 className="font-display font-bold text-2xl text-ink mt-2">
                Unlock the full multi-source brief
              </h2>
              <p className="mt-2 text-sm text-muted leading-relaxed">
                Key takeaways, cross-publisher coverage angles, and all{" "}
                {story.source_count} cited source links are reserved for
                verified residential block, strata, HOA, and estate management
                professionals.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href="/request-access" className="ft-btn-primary">
                  Request Invitation
                </Link>
                <Link href="/sign-in" className="ft-btn-secondary">
                  Member Sign In
                </Link>
              </div>
            </section>
          )}
        </article>
      </main>
      <Footer />
    </div>
  );
}
