"use client";

import { useMemo, useState } from "react";
import { CONTINENTS, ROLE_CATEGORIES, WORK_MODES } from "@/lib/brand";
import { trackEvent } from "@/components/PostHogProvider";

export interface JobItem {
  id: string;
  title: string;
  company_name: string;
  city: string;
  country: string;
  continent: string;
  role_category: string;
  work_mode: string;
  salary_range: string | null;
  overview: string;
  apply_url_or_email: string;
  approved_at: string | null;
}

export function JobsBoard({ jobs }: { jobs: JobItem[] }) {
  const [continent, setContinent] = useState("All");
  const [category, setCategory] = useState("All");
  const [workMode, setWorkMode] = useState("All");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return jobs.filter((j) => {
      if (continent !== "All" && j.continent !== continent) return false;
      if (category !== "All" && j.role_category !== category) return false;
      if (workMode !== "All" && j.work_mode !== workMode) return false;
      if (
        q &&
        !j.title.toLowerCase().includes(q) &&
        !j.company_name.toLowerCase().includes(q) &&
        !j.city.toLowerCase().includes(q) &&
        !j.country.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [jobs, continent, category, workMode, query]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-paper-alt border border-rule p-4">
        <select
          aria-label="Continent"
          value={continent}
          onChange={(e) => setContinent(e.target.value)}
          className="ft-input text-xs"
        >
          <option value="All">All Continents</option>
          {CONTINENTS.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          aria-label="Role Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="ft-input text-xs"
        >
          <option value="All">All Role Categories</option>
          {ROLE_CATEGORIES.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>

        <select
          aria-label="Work Mode"
          value={workMode}
          onChange={(e) => setWorkMode(e.target.value)}
          className="ft-input text-xs"
        >
          <option value="All">All Work Modes</option>
          {WORK_MODES.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>

        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search title, company, city..."
          className="ft-input text-xs"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="ft-card p-10 text-center text-sm text-muted">
          No active roles match your filters.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((job) => {
            const href = job.apply_url_or_email.includes("@") &&
              !job.apply_url_or_email.startsWith("mailto:") &&
              !job.apply_url_or_email.startsWith("http")
              ? `mailto:${job.apply_url_or_email}`
              : job.apply_url_or_email;

            return (
              <article
                key={job.id}
                className="ft-card p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="font-bold uppercase tracking-wider text-claret">
                      {job.continent}
                    </span>
                    <span className="text-muted">·</span>
                    <span className="bg-paper-alt px-2 py-0.5 font-bold text-ink">
                      {job.role_category}
                    </span>
                    <span className="bg-teal/10 text-teal px-2 py-0.5 font-bold">
                      {job.work_mode}
                    </span>
                  </div>
                  <h2 className="font-display font-bold text-xl text-ink">
                    {job.title}
                  </h2>
                  <p className="text-sm font-bold text-ink">
                    {job.company_name}{" "}
                    <span className="font-normal text-muted">
                      · {job.city}, {job.country}
                      {job.salary_range ? ` · ${job.salary_range}` : ""}
                    </span>
                  </p>
                  <p className="text-xs text-muted leading-relaxed max-w-3xl">
                    {job.overview}
                  </p>
                </div>

                <div className="shrink-0">
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackEvent("job_apply_clicked", {
                        jobId: job.id,
                        continent: job.continent,
                        roleCategory: job.role_category,
                      })
                    }
                    className="ft-btn-secondary w-full md:w-auto"
                  >
                    Apply Directly &nearr;
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
