"use client";

import { useState } from "react";
import { Masthead } from "@/components/Masthead";
import { Footer } from "@/components/Footer";
import { BRAND } from "@/lib/brand";

export default function ContactPage() {
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const fd = new FormData(e.currentTarget);
    const payload = {
      formType: "contact",
      name: String(fd.get("name") || "").trim(),
      email: String(fd.get("email") || "").trim(),
      company: String(fd.get("company") || "").trim(),
      category: String(fd.get("category") || "Editorial"),
      message: String(fd.get("message") || "").trim(),
    };

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Unable to send message.");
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
            Contact {BRAND.name}
          </p>
          <h1 className="font-display font-extrabold text-3xl text-ink mt-1">
            Contact the Newsroom
          </h1>
          <p className="mt-2 text-sm text-muted">
            Direct email:{" "}
            <a
              href={`mailto:${BRAND.contactEmail}`}
              className="text-teal font-bold underline"
            >
              {BRAND.contactEmail}
            </a>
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
                  <label htmlFor="name" className="ft-label">
                    Full Name *
                  </label>
                  <input id="name" name="name" required className="ft-input" />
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
                  <label htmlFor="company" className="ft-label">
                    Organisation
                  </label>
                  <input id="company" name="company" className="ft-input" />
                </div>
                <div>
                  <label htmlFor="category" className="ft-label">
                    Inquiry Type *
                  </label>
                  <select id="category" name="category" className="ft-input">
                    <option value="Editorial">Editorial</option>
                    <option value="Membership">Membership</option>
                    <option value="Advertising">Advertising</option>
                    <option value="Partnerships">Partnerships</option>
                    <option value="General">General</option>
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="message" className="ft-label">
                  Message *
                </label>
                <textarea
                  id="message"
                  name="message"
                  required
                  rows={4}
                  className="ft-input"
                />
              </div>
              <button type="submit" disabled={submitting} className="ft-btn-primary">
                {submitting ? "Sending..." : "Send Message"}
              </button>
            </form>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
