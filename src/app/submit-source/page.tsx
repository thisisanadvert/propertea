"use client";

import { useState } from "react";
import { Masthead } from "@/components/Masthead";
import { Footer } from "@/components/Footer";
import { CONTINENTS } from "@/lib/brand";

export default function SubmitSourcePage() {
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const fd = new FormData(e.currentTarget);
    const payload = {
      submitterName: String(fd.get("submitterName") || "").trim(),
      email: String(fd.get("email") || "").trim(),
      publicationName: String(fd.get("publicationName") || "").trim(),
      url: String(fd.get("url") || "").trim(),
      continent: String(fd.get("continent") || CONTINENTS[0]),
      notes: String(fd.get("notes") || "").trim(),
    };

    try {
      const res = await fetch("/api/sources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Unable to submit.");
      else setDone(data.message);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Masthead member={null} />
      <main className="flex-1 max-w-2xl w-full mx-auto px-4 sm:px-6 py-10">
        <div className="ft-card border-t-4 border-t-ink p-6 sm:p-8">
          <p className="text-xs font-bold uppercase tracking-widest text-claret">
            Editorial Desk
          </p>
          <h1 className="font-display font-extrabold text-3xl text-ink mt-1">
            Submit a News Tip or RSS Source
          </h1>
          <p className="mt-2 text-sm text-muted">
            Suggest a regional residential property publication, regulator RSS
            feed, tribunal bulletin, or breaking industry story for our six
            continental desks.
          </p>

          {done ? (
            <div className="mt-6 bg-paper-alt border border-ink p-4 text-sm text-ink">
              {done}
            </div>
          ) : (
            <form onSubmit={onSubmit} className="mt-6 space-y-4">
              {error && (
                <div className="bg-claret/10 border border-claret text-claret px-3 py-2 text-xs font-bold">
                  {error}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="submitterName" className="ft-label">
                    Your Name *
                  </label>
                  <input
                    id="submitterName"
                    name="submitterName"
                    required
                    className="ft-input"
                  />
                </div>
                <div>
                  <label htmlFor="email" className="ft-label">
                    Email *
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    className="ft-input"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="publicationName" className="ft-label">
                    Publication / Source Name *
                  </label>
                  <input
                    id="publicationName"
                    name="publicationName"
                    required
                    className="ft-input"
                  />
                </div>
                <div>
                  <label htmlFor="continent" className="ft-label">
                    Continental Desk *
                  </label>
                  <select id="continent" name="continent" className="ft-input">
                    {CONTINENTS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="url" className="ft-label">
                  Website or RSS Feed URL *
                </label>
                <input
                  id="url"
                  name="url"
                  type="url"
                  required
                  placeholder="https://example.com/feed"
                  className="ft-input"
                />
              </div>
              <div>
                <label htmlFor="notes" className="ft-label">
                  Editorial Notes (Optional)
                </label>
                <textarea id="notes" name="notes" rows={3} className="ft-input" />
              </div>
              <button type="submit" disabled={submitting} className="ft-btn-primary">
                {submitting ? "Submitting..." : "Send to Editorial Desk"}
              </button>
            </form>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
