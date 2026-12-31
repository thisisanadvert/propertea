"use client";

import { useState } from "react";
import { COUNTRIES, continentForCountry } from "@/lib/brand";
import { trackEvent } from "@/components/PostHogProvider";

export function InviteForm() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    status: string;
    message: string;
  } | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const form = new FormData(e.currentTarget);
    const payload = {
      fullName: String(form.get("fullName") || "").trim(),
      email: String(form.get("email") || "").trim(),
      linkedinUrl: String(form.get("linkedinUrl") || "").trim(),
      country: String(form.get("country") || "").trim(),
      company: String(form.get("company") || "").trim(),
      roleTitle: String(form.get("roleTitle") || "").trim(),
    };

    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit invitation request.");
      } else {
        trackEvent("invite_requested", {
          country: payload.country,
          continent: continentForCountry(payload.country),
          role: payload.roleTitle,
          company: payload.company,
        });
        setResult({ status: data.status, message: data.message });
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return (
      <div className="bg-paper-alt border border-ink p-6">
        <p className="text-xs font-bold uppercase tracking-wider text-teal">
          {result.status === "auto_approved"
            ? "Invitation Approved"
            : "Under Editorial Review"}
        </p>
        <h3 className="font-display font-bold text-2xl text-ink mt-1">
          {result.status === "auto_approved"
            ? "Welcome to PROPERTEA"
            : "Request Received"}
        </h3>
        <p className="mt-2 text-sm text-ink leading-relaxed">{result.message}</p>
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

      <div>
        <label htmlFor="fullName" className="ft-label">
          Full Name *
        </label>
        <input
          id="fullName"
          name="fullName"
          required
          placeholder="Alex Morgan"
          className="ft-input"
        />
      </div>

      <div>
        <label htmlFor="email" className="ft-label">
          Work Email Address *
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          placeholder="alex@company.com"
          className="ft-input"
        />
      </div>

      <div>
        <label htmlFor="linkedinUrl" className="ft-label">
          LinkedIn Profile URL *
        </label>
        <input
          id="linkedinUrl"
          name="linkedinUrl"
          type="url"
          required
          placeholder="https://www.linkedin.com/in/your-profile"
          className="ft-input"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="country" className="ft-label">
            Country *
          </label>
          <select id="country" name="country" required className="ft-input">
            <option value="">Select country</option>
            {COUNTRIES.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="company" className="ft-label">
            Company / Organisation *
          </label>
          <input
            id="company"
            name="company"
            required
            placeholder="Harbourstone Residential"
            className="ft-input"
          />
        </div>
      </div>

      <div>
        <label htmlFor="roleTitle" className="ft-label">
          Role / Title *
        </label>
        <input
          id="roleTitle"
          name="roleTitle"
          required
          placeholder="Senior Block / Strata / HOA Manager"
          className="ft-input"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="ft-btn-primary w-full"
      >
        {submitting ? "Verifying Sector Credentials..." : "Request an Invitation"}
      </button>

      <p className="text-[11px] text-muted leading-relaxed">
        Access is restricted to verified professionals in residential building,
        block, estate, strata, HOA, condo, facilities, property law, or proptech.
        Approved members also receive an invitation to our private LinkedIn
        community.
      </p>
    </form>
  );
}
