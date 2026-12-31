"use client";

import { useState } from "react";
import Link from "next/link";
import { Masthead } from "@/components/Masthead";
import { Footer } from "@/components/Footer";

export default function SignInPage() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setMessage(null);

    try {
      const res = await fetch("/api/auth/magic-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to process sign-in request.");
      } else {
        setMessage(data.message);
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
      <main className="flex-1 max-w-md w-full mx-auto px-4 py-14">
        <div className="ft-card border-t-4 border-t-ink p-7">
          <p className="text-xs font-bold uppercase tracking-widest text-claret">
            Verified Members
          </p>
          <h1 className="font-display font-bold text-3xl text-ink mt-1">
            Member Sign In
          </h1>
          <p className="mt-2 text-sm text-muted leading-relaxed">
            Enter your approved email address to receive a one-click passwordless
            sign-in link.
          </p>

          {message ? (
            <div className="mt-6 bg-paper-alt border border-ink p-4 text-sm text-ink">
              {message}
            </div>
          ) : (
            <form onSubmit={onSubmit} className="mt-6 space-y-4">
              {error && (
                <div className="bg-claret/10 border border-claret text-claret px-3 py-2 text-xs font-bold">
                  {error}
                </div>
              )}
              <div>
                <label htmlFor="email" className="ft-label">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="ft-input"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="ft-btn-primary w-full"
              >
                {submitting ? "Sending Sign-In Link..." : "Send Magic Link"}
              </button>
            </form>
          )}

          <div className="mt-6 pt-4 border-t border-rule text-xs text-muted flex justify-between">
            <span>Need an invitation?</span>
            <Link href="/" className="font-bold text-teal hover:underline">
              Request Access &rarr;
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
