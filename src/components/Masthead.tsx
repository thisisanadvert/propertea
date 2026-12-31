import Link from "next/link";
import { BRAND } from "@/lib/brand";
import type { MemberRecord } from "@/lib/auth";

export function Masthead({ member }: { member?: MemberRecord | null }) {
  const today = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <header className="bg-paper border-b border-rule">
      <div className="bg-claret h-1.5 w-full" />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-4 pb-3">
        {/* Top utility strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted border-b border-rule pb-2.5">
          <div className="flex items-center gap-3">
            <span className="font-bold uppercase tracking-wider text-ink">
              Global Edition
            </span>
            <span aria-hidden="true">·</span>
            <span>{today}</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/about" className="hover:text-ink transition-colors">
              Editorial Standards
            </Link>
            <Link href="/advertise" className="hover:text-ink transition-colors">
              Advertise
            </Link>
            <Link href="/submit-source" className="hover:text-ink transition-colors">
              Submit Tip / RSS
            </Link>
            <Link href="/contact" className="hover:text-ink transition-colors">
              Contact
            </Link>
            {member ? (
              <div className="flex items-center gap-3 pl-2 border-l border-rule">
                {member.access_role === "admin" && (
                  <Link
                    href="/admin"
                    className="font-bold text-claret hover:underline"
                  >
                    Admin
                  </Link>
                )}
                <form action="/api/auth/signout" method="post">
                  <button
                    type="submit"
                    className="font-bold text-ink hover:text-claret"
                  >
                    Sign Out
                  </button>
                </form>
              </div>
            ) : (
              <Link
                href="/sign-in"
                className="font-bold text-ink hover:text-claret pl-2 border-l border-rule"
              >
                Member Sign In
              </Link>
            )}
          </div>
        </div>

        {/* Centred FT-style Masthead */}
        <div className="py-5 text-center">
          <Link href={member ? "/edition" : "/"} className="inline-block group">
            <div className="font-display font-extrabold text-4xl sm:text-5xl tracking-[-0.03em] text-ink leading-none">
              {BRAND.name}
              <span className="text-claret">.TODAY</span>
            </div>
          </Link>
          <p className="mt-2 text-xs sm:text-sm text-muted max-w-2xl mx-auto">
            {BRAND.tagline}
          </p>
        </div>

        <div className="ft-double-rule" />

        {/* Member navigation bar */}
        {member && (
          <nav
            aria-label="Member navigation"
            className="flex flex-wrap items-center justify-between gap-3 pt-3 text-sm"
          >
            <div className="flex flex-wrap items-center gap-5 font-bold">
              <Link href="/edition" className="hover:text-claret transition-colors">
                Global Edition
              </Link>
              <Link href="/jobs" className="hover:text-claret transition-colors">
                Free Careers Board
              </Link>
              <Link
                href="/jobs/submit"
                className="text-teal hover:underline transition-colors"
              >
                + Post a Free Job
              </Link>
            </div>
            <div className="text-xs text-muted">
              Verified Member:{" "}
              <span className="font-bold text-ink">{member.full_name}</span> (
              {member.country})
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
