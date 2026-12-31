"use client";

import { useEffect, useState } from "react";
import posthog from "posthog-js";
import Link from "next/link";

const CONSENT_KEY = "propertea_analytics_consent";

export function trackEvent(name: string, props?: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  if (localStorage.getItem(CONSENT_KEY) !== "granted") return;
  if (posthog.__loaded) {
    posthog.capture(name, props);
  }
}

export function PostHogProvider({ children }: { children: React.ReactNode }) {
  const [bannerVisible, setBannerVisible] = useState(false);

  useEffect(() => {
    const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
    const host =
      process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://eu.i.posthog.com";
    const stored = localStorage.getItem(CONSENT_KEY);

    if (!stored) {
      setBannerVisible(true);
    } else if (stored === "granted" && key && !posthog.__loaded) {
      posthog.init(key, {
        api_host: host,
        capture_pageview: true,
        persistence: "localStorage",
      });
    }
  }, []);

  function handleConsent(choice: "granted" | "denied") {
    localStorage.setItem(CONSENT_KEY, choice);
    setBannerVisible(false);
    const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
    const host =
      process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://eu.i.posthog.com";

    if (choice === "granted" && key && !posthog.__loaded) {
      posthog.init(key, {
        api_host: host,
        capture_pageview: true,
        persistence: "localStorage",
      });
    }
  }

  return (
    <>
      {children}
      {bannerVisible && (
        <div
          role="dialog"
          aria-label="Cookie preferences"
          className="fixed bottom-4 right-4 left-4 sm:left-auto sm:max-w-md z-50 bg-white border border-ink shadow-lg p-4 text-xs text-ink"
        >
          <p className="font-bold uppercase tracking-wider text-claret mb-1">
            Editorial Privacy &amp; Cookies
          </p>
          <p className="text-muted leading-relaxed">
            We use essential session cookies for member sign-in and optional
            PostHog analytics to measure readership by region. See our{" "}
            <Link href="/cookies" className="text-teal underline">
              Cookie Policy
            </Link>
            .
          </p>
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleConsent("granted")}
              className="bg-ink text-paper px-3 py-1.5 font-bold hover:bg-claret transition-colors"
            >
              Accept Analytics
            </button>
            <button
              type="button"
              onClick={() => handleConsent("denied")}
              className="border border-rule px-3 py-1.5 font-bold text-ink hover:border-ink transition-colors"
            >
              Essential Only
            </button>
          </div>
        </div>
      )}
    </>
  );
}
