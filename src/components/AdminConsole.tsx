"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CONTINENTS } from "@/lib/brand";

interface AdminProps {
  applications: Record<string, unknown>[];
  members: Record<string, unknown>[];
  jobs: Record<string, unknown>[];
  feeds: Record<string, unknown>[];
  inquiries: Record<string, unknown>[];
}

export function AdminConsole({
  applications,
  members,
  jobs,
  feeds,
  inquiries,
}: AdminProps) {
  const router = useRouter();
  const [tab, setTab] = useState<"apps" | "jobs" | "feeds" | "inquiries">("apps");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  async function runAction(
    type: string,
    id?: string,
    payload?: Record<string, string>
  ) {
    setBusy(true);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, id, payload }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice(data.error || "Action failed.");
      } else {
        setNotice("Saved.");
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  async function addFeed(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    await runAction("add_feed", undefined, {
      sourceName: String(fd.get("sourceName") || ""),
      feedUrl: String(fd.get("feedUrl") || ""),
      siteUrl: String(fd.get("siteUrl") || ""),
      continent: String(fd.get("continent") || CONTINENTS[0]),
      country: String(fd.get("country") || "Global"),
    });
    e.currentTarget.reset();
  }

  const pendingApps = applications.filter((a) => a.status === "pending_review");
  const pendingJobs = jobs.filter((j) => j.status === "pending_approval");
  const newInquiries = inquiries.filter((i) => i.status === "new");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink pb-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-claret">
            Internal Newsroom Console
          </p>
          <h1 className="font-display font-extrabold text-3xl text-ink mt-1">
            PROPERTEA Admin
          </h1>
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={() => runAction("run_pipeline")}
          className="ft-btn-primary"
        >
          {busy ? "Running..." : "Run RSS Ingestion & Clustering Now"}
        </button>
      </div>

      {notice && (
        <div className="bg-paper-alt border border-ink px-4 py-2 text-xs font-bold text-ink">
          {notice}
        </div>
      )}

      {/* Overview Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="ft-card p-4">
          <div className="text-xs text-muted uppercase font-bold">
            Approved Members
          </div>
          <div className="font-display font-extrabold text-3xl text-ink mt-1">
            {members.filter((m) => m.status === "approved").length}
          </div>
        </div>
        <div className="ft-card p-4">
          <div className="text-xs text-muted uppercase font-bold">
            Pending Review
          </div>
          <div className="font-display font-extrabold text-3xl text-claret mt-1">
            {pendingApps.length}
          </div>
        </div>
        <div className="ft-card p-4">
          <div className="text-xs text-muted uppercase font-bold">
            Pending Jobs
          </div>
          <div className="font-display font-extrabold text-3xl text-teal mt-1">
            {pendingJobs.length}
          </div>
        </div>
        <div className="ft-card p-4">
          <div className="text-xs text-muted uppercase font-bold">
            Active RSS Feeds
          </div>
          <div className="font-display font-extrabold text-3xl text-ink mt-1">
            {feeds.filter((f) => Boolean(f.active)).length}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-rule pb-3">
        {[
          { key: "apps", label: `Applications (${pendingApps.length})` },
          { key: "jobs", label: `Jobs Queue (${pendingJobs.length})` },
          { key: "feeds", label: `RSS Feeds (${feeds.length})` },
          { key: "inquiries", label: `Inquiries (${newInquiries.length})` },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key as typeof tab)}
            className={`px-3 py-1.5 text-xs font-bold uppercase tracking-wider border ${
              tab === t.key
                ? "bg-ink text-paper border-ink"
                : "bg-paper text-ink border-rule"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "apps" && (
        <div className="space-y-3">
          {applications.map((a) => (
            <div
              key={String(a.id)}
              className="ft-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="text-xs space-y-1">
                <div className="font-bold text-sm text-ink">
                  {String(a.full_name)} · {String(a.role_title)} at{" "}
                  {String(a.company)}
                </div>
                <div className="text-muted">
                  {String(a.email)} · {String(a.country)} ({String(a.continent)}) ·
                  Score: <strong>{String(a.verification_score)}/100</strong> ·{" "}
                  <a
                    href={String(a.linkedin_url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-teal underline"
                  >
                    LinkedIn
                  </a>
                </div>
                <div className="text-muted">{String(a.verification_rationale || "")}</div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[11px] font-bold uppercase px-2 py-1 bg-paper-alt">
                  {String(a.status)}
                </span>
                {a.status === "pending_review" && (
                  <>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => runAction("approve_application", String(a.id))}
                      className="bg-teal text-white text-xs font-bold px-3 py-1.5"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => runAction("reject_application", String(a.id))}
                      className="bg-claret text-white text-xs font-bold px-3 py-1.5"
                    >
                      Reject
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "jobs" && (
        <div className="space-y-3">
          {jobs.map((j) => (
            <div
              key={String(j.id)}
              className="ft-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="text-xs space-y-1">
                <div className="font-bold text-sm text-ink">
                  {String(j.title)} — {String(j.company_name)}
                </div>
                <div className="text-muted">
                  {String(j.city)}, {String(j.country)} ({String(j.continent)}) ·{" "}
                  {String(j.work_mode)}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase px-2 py-1 bg-paper-alt">
                  {String(j.status)}
                </span>
                {j.status === "pending_approval" && (
                  <>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => runAction("approve_job", String(j.id))}
                      className="bg-teal text-white text-xs font-bold px-3 py-1.5"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => runAction("reject_job", String(j.id))}
                      className="bg-claret text-white text-xs font-bold px-3 py-1.5"
                    >
                      Reject
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "feeds" && (
        <div className="space-y-5">
          <form
            onSubmit={addFeed}
            className="ft-card p-4 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end"
          >
            <div>
              <label className="ft-label">Source Name</label>
              <input name="sourceName" required className="ft-input text-xs" />
            </div>
            <div>
              <label className="ft-label">RSS / Atom URL</label>
              <input
                name="feedUrl"
                type="url"
                required
                className="ft-input text-xs"
              />
            </div>
            <div>
              <label className="ft-label">Continent</label>
              <select name="continent" className="ft-input text-xs">
                {CONTINENTS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="ft-label">Country</label>
              <input
                name="country"
                defaultValue="Global"
                className="ft-input text-xs"
              />
            </div>
            <button type="submit" disabled={busy} className="ft-btn-primary">
              Add Feed
            </button>
          </form>

          <div className="space-y-2">
            {feeds.map((f) => (
              <div
                key={String(f.id)}
                className="ft-card p-3 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div>
                  <span className="font-bold text-ink">{String(f.source_name)}</span>{" "}
                  <span className="text-muted">
                    ({String(f.continent)} · {String(f.country)})
                  </span>
                  <div className="text-[11px] text-muted">{String(f.feed_url)}</div>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => runAction("toggle_feed", String(f.id))}
                  className="border border-ink px-2.5 py-1 font-bold"
                >
                  {f.active ? "Active (Pause)" : "Paused (Resume)"}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "inquiries" && (
        <div className="space-y-3">
          {inquiries.map((inq) => (
            <div
              key={String(inq.id)}
              className="ft-card p-4 flex flex-col sm:flex-row justify-between gap-3 text-xs"
            >
              <div className="space-y-1">
                <div className="font-bold text-sm text-ink">
                  [{String(inq.form_type).toUpperCase()}] {String(inq.category)} —{" "}
                  {String(inq.name)} ({String(inq.email)})
                </div>
                <p className="text-muted">{String(inq.message)}</p>
              </div>
              {inq.status === "new" && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => runAction("resolve_inquiry", String(inq.id))}
                  className="border border-ink px-3 py-1.5 font-bold self-start"
                >
                  Mark Resolved
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
