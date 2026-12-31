"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CONTINENTS, TOPICS } from "@/lib/brand";
import { trackEvent } from "@/components/PostHogProvider";

export interface StoryItem {
  id: string;
  slug: string;
  headline: string;
  executive_summary: string;
  continent: string;
  topic_tags: string[];
  regional_terms: string[];
  source_count: number;
  is_lead_story: boolean;
  published_at: string;
}

export function EditionFeed({ stories }: { stories: StoryItem[] }) {
  const [continent, setContinent] = useState<string>("All");
  const [topic, setTopic] = useState<string>("All");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return stories.filter((s) => {
      if (continent !== "All" && s.continent !== continent) return false;
      if (topic !== "All" && !(s.topic_tags || []).includes(topic)) return false;
      if (
        q &&
        !s.headline.toLowerCase().includes(q) &&
        !s.executive_summary.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [stories, continent, topic, query]);

  const lead = filtered[0];
  const rest = filtered.slice(1);

  function selectContinent(c: string) {
    setContinent(c);
    trackEvent("edition_viewed", { continent: c, topic });
  }

  return (
    <div className="space-y-6">
      {/* Continental desk tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-rule pb-3">
        {["All", ...CONTINENTS].map((c) => {
          const active = continent === c;
          return (
            <button
              key={c}
              type="button"
              onClick={() => selectContinent(c)}
              className={`px-3 py-1.5 text-xs font-bold uppercase tracking-wider border transition-colors ${
                active
                  ? "bg-ink text-paper border-ink"
                  : "bg-paper text-ink border-rule hover:border-ink"
              }`}
            >
              {c === "All" ? "Global Lead" : c}
            </button>
          );
        })}
      </div>

      {/* Topic filter & search */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="ft-input sm:w-56 text-xs"
          >
            <option value="All">All Topics</option>
            {TOPICS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search headlines and briefs..."
          className="ft-input sm:w-72 text-xs"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="ft-card p-10 text-center text-sm text-muted">
          No briefs match the selected filters yet.
        </div>
      ) : (
        <>
          {/* Lead story */}
          {lead && (
            <article className="ft-card border-t-4 border-t-claret p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-bold uppercase tracking-wider text-claret">
                  {lead.continent}
                </span>
                <span className="text-muted">·</span>
                <span className="bg-teal/10 text-teal font-bold px-2 py-0.5">
                  {lead.source_count}{" "}
                  {lead.source_count === 1 ? "Source" : "Sources"}
                </span>
                <span className="text-muted">
                  {new Date(lead.published_at).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
              <h1 className="font-display font-extrabold text-2xl sm:text-4xl text-ink mt-3 leading-tight">
                <Link
                  href={`/story/${lead.slug}`}
                  className="hover:text-claret transition-colors"
                >
                  {lead.headline}
                </Link>
              </h1>
              <p className="mt-3 text-base text-muted leading-relaxed max-w-4xl">
                {lead.executive_summary}
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-rule">
                <div className="flex flex-wrap gap-1.5">
                  {(lead.topic_tags || []).map((t) => (
                    <span
                      key={t}
                      className="text-[11px] font-bold uppercase tracking-wider bg-paper-alt px-2 py-0.5 text-ink"
                    >
                      {t}
                    </span>
                  ))}
                </div>
                <Link
                  href={`/story/${lead.slug}`}
                  className="text-xs font-bold uppercase tracking-wider text-teal hover:underline"
                >
                  Read Multi-Source Brief &amp; Citations &rarr;
                </Link>
              </div>
            </article>
          )}

          {/* Broadsheet grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {rest.map((story) => (
              <article
                key={story.id}
                className="ft-card p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-bold uppercase tracking-wider text-claret">
                      {story.continent}
                    </span>
                    <span className="bg-teal/10 text-teal font-bold px-2 py-0.5">
                      {story.source_count}{" "}
                      {story.source_count === 1 ? "Source" : "Sources"}
                    </span>
                  </div>
                  <h2 className="font-display font-bold text-xl text-ink mt-2 leading-snug">
                    <Link
                      href={`/story/${story.slug}`}
                      className="hover:text-claret transition-colors"
                    >
                      {story.headline}
                    </Link>
                  </h2>
                  <p className="mt-2 text-xs text-muted leading-relaxed line-clamp-4">
                    {story.executive_summary}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-rule flex items-center justify-between text-[11px]">
                  <span className="text-muted">
                    {new Date(story.published_at).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                    })}
                  </span>
                  <Link
                    href={`/story/${story.slug}`}
                    className="font-bold text-teal hover:underline"
                  >
                    Read Brief &rarr;
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
