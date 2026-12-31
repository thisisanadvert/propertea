"use client";

import { useState } from "react";
import { CONTINENTS, ROLE_CATEGORIES, WORK_MODES } from "@/lib/brand";
import { trackEvent } from "@/components/PostHogProvider";

export function JobSubmitForm() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const fd = new FormData(e.currentTarget);
    const payload = {
      title: String(fd.get("title") || "").trim(),
      companyName: String(fd.get("companyName") || "").trim(),
      city: String(fd.get("city") || "").trim(),
      country: String(fd.get("country") || "").trim(),
      continent: String(fd.get("continent") || "").trim(),
      roleCategory: String(fd.get("roleCategory") || "").trim(),
      workMode: String(fd.get("workMode") || "Hybrid"),
      salaryRange: String(fd.get("salaryRange") || "").trim(),
      overview: String(fd.get("overview") || "").trim(),
      responsibilities: String(fd.get("responsibilities") || "").trim(),
      requirements: String(fd.get("requirements") || "").trim(),
      applyUrlOrEmail: String(fd.get("applyUrlOrEmail") || "").trim(),
    };

    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit job.");
      } else {
        trackEvent("job_submitted", {
          continent: payload.continent,
          roleCategory: payload.roleCategory,
        });
        setDone(data.message);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="bg-paper-alt border border-ink p-5 text-sm text-ink">
        <p className="font-bold text-teal uppercase text-xs tracking-wider mb-1">
          Submitted for Approval
        </p>
        {done}
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {error && (
        <div className="bg-claret/10 border border-claret text-claret px-3 py-2 text-xs font-bold">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="title" className="ft-label">
            Job Title *
          </label>
          <input
            id="title"
            name="title"
            required
            placeholder="Senior Strata / Block Manager"
            className="ft-input"
          />
        </div>
        <div>
          <label htmlFor="companyName" className="ft-label">
            Company Name *
          </label>
          <input
            id="companyName"
            name="companyName"
            required
            placeholder="Harbourstone Residential"
            className="ft-input"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label htmlFor="city" className="ft-label">
            City *
          </label>
          <input id="city" name="city" required placeholder="London" className="ft-input" />
        </div>
        <div>
          <label htmlFor="country" className="ft-label">
            Country *
          </label>
          <input
            id="country"
            name="country"
            required
            placeholder="United Kingdom"
            className="ft-input"
          />
        </div>
        <div>
          <label htmlFor="continent" className="ft-label">
            Continent *
          </label>
          <select id="continent" name="continent" required className="ft-input">
            {CONTINENTS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label htmlFor="roleCategory" className="ft-label">
            Role Category *
          </label>
          <select
            id="roleCategory"
            name="roleCategory"
            required
            className="ft-input"
          >
            {ROLE_CATEGORIES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="workMode" className="ft-label">
            Work Mode *
          </label>
          <select id="workMode" name="workMode" required className="ft-input">
            {WORK_MODES.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="salaryRange" className="ft-label">
            Salary Range (Optional)
          </label>
          <input
            id="salaryRange"
            name="salaryRange"
            placeholder="£55,000 - £65,000"
            className="ft-input"
          />
        </div>
      </div>

      <div>
        <label htmlFor="overview" className="ft-label">
          Role Overview *
        </label>
        <textarea
          id="overview"
          name="overview"
          required
          rows={3}
          placeholder="Summarize the portfolio, team, and key focus of this role..."
          className="ft-input"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="responsibilities" className="ft-label">
            Key Responsibilities
          </label>
          <textarea
            id="responsibilities"
            name="responsibilities"
            rows={3}
            className="ft-input"
          />
        </div>
        <div>
          <label htmlFor="requirements" className="ft-label">
            Requirements &amp; Qualifications
          </label>
          <textarea
            id="requirements"
            name="requirements"
            rows={3}
            className="ft-input"
          />
        </div>
      </div>

      <div>
        <label htmlFor="applyUrlOrEmail" className="ft-label">
          Application URL or Email *
        </label>
        <input
          id="applyUrlOrEmail"
          name="applyUrlOrEmail"
          required
          placeholder="https://company.com/careers/role or careers@company.com"
          className="ft-input"
        />
      </div>

      <button type="submit" disabled={submitting} className="ft-btn-primary">
        {submitting ? "Submitting..." : "Submit Free Job for Approval"}
      </button>
    </form>
  );
}
