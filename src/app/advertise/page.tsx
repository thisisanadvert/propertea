"use client";

import { useState } from "react";
import { Masthead } from "@/components/Masthead";
import { Footer } from "@/components/Footer";
import { CONTINENTS } from "@/lib/brand";
import { trackEvent } from "@/components/PostHogProvider";

export default function AdvertisePage() {
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const fd = new FormData(e.currentTarget);
    const payload = {
      formType: "advertise",
      name: String(fd.get("name") || "").trim(),
      email: String(fd.get("email") || "").trim(),
      company: String(fd.get("company") || "").trim(),
      targetRegion: String(fd.get("targetRegion") || "Global").trim(),
      category: String(fd.get("category") || "Global Edition Sponsor"),
      message: String(fd.get("message") || "").trim(),
    };

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Unable to send inquiry.");
      else {
        trackEvent("advertise_inquiry_submitted", {
          targetRegion: payload.targetRegion,
          interestArea: payload.category,
        });
        setDone(data.message);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Masthead member={null} />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <section className="lg:col-span-7 space-y-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-claret">
                Commercial Partnerships &amp; Media Kit
              </p>
              <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-ink mt-1">
                Reach Verified Residential Building Leaders Worldwide
              </h1>
              <p className="mt-3 text-sm text-muted leading-relaxed">
                PROPERTEA connects verified managing agents, strata principals,
                HOA directors, facilities leaders, surveyors, and residential
                proptech buyers across six continents.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                {
                  title: "Global Edition Sponsor",
                  desc: "Exclusive top-of-edition banner and newsletter attribution across all six continental desks.",
                },
                {
                  title: "Continental Desk Sponsor",
                  desc: "Category ownership across UK & Europe, North America, Asia-Pacific, MEA, or Latin America.",
                },
                {
                  title: "Featured Career Listings",
                  desc: "Pinned executive roles highlighted at the top of our global careers board for 30 days.",
                },
                {
                  title: "Research & Roundtables",
                  desc: "Co-branded international benchmark reports and invitation-only leadership briefings.",
                },
              ].map((item) => (
                <div key={item.title} className="ft-card p-5">
                  <h2 className="font-display font-bold text-lg text-ink">
                    {item.title}
                  </h2>
                  <p className="mt-1.5 text-xs text-muted leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <aside className="lg:col-span-5 ft-card border-t-4 border-t-claret p-6">
            <h2 className="font-display font-bold text-2xl text-ink">
              Request the Media Kit
            </h2>
            <p className="mt-1 text-xs text-muted">
              Tell us your target regions and goals to receive our rate card and
              audience breakdown.
            </p>

            {done ? (
              <div className="mt-5 bg-paper-alt border border-ink p-4 text-sm text-ink">
                {done}
              </div>
            ) : (
              <form onSubmit={onSubmit} className="mt-5 space-y-4">
                {error && (
                  <div className="bg-claret/10 border border-claret text-claret px-3 py-2 text-xs font-bold">
                    {error}
                  </div>
                )}
                <div>
                  <label htmlFor="name" className="ft-label">
                    Full Name *
                  </label>
                  <input id="name" name="name" required className="ft-input" />
                </div>
                <div>
                  <label htmlFor="company" className="ft-label">
                    Company *
                  </label>
                  <input id="company" name="company" required className="ft-input" />
                </div>
                <div>
                  <label htmlFor="email" className="ft-label">
                    Work Email *
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    className="ft-input"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="targetRegion" className="ft-label">
                      Target Region
                    </label>
                    <select
                      id="targetRegion"
                      name="targetRegion"
                      className="ft-input text-xs"
                    >
                      <option value="Global">Global (All Continents)</option>
                      {CONTINENTS.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="category" className="ft-label">
                      Interest Area
                    </label>
                    <select
                      id="category"
                      name="category"
                      className="ft-input text-xs"
                    >
                      <option value="Global Edition Sponsor">
                        Global Edition Sponsor
                      </option>
                      <option value="Continental Desk Sponsor">
                        Continental Desk Sponsor
                      </option>
                      <option value="Featured Career Listings">
                        Featured Career Listings
                      </option>
                      <option value="Research & Roundtables">
                        Research &amp; Roundtables
                      </option>
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor="message" className="ft-label">
                    Campaign Objectives *
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    required
                    rows={3}
                    className="ft-input"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="ft-btn-primary w-full"
                >
                  {submitting ? "Sending..." : "Request Media Kit"}
                </button>
              </form>
            )}
          </aside>
        </div>
      </main>
      <Footer />
    </div>
  );
}
