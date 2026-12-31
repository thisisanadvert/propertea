import Link from "next/link";
import { BRAND } from "@/lib/brand";

export function Footer() {
  return (
    <footer className="mt-auto border-t-2 border-ink bg-paper-alt/60 text-sm text-muted">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.svg"
              alt={BRAND.name}
              className="w-9 h-9 block shrink-0"
            />
            <div className="font-display font-extrabold text-2xl tracking-[-0.03em] text-ink">
              {BRAND.name}
              <span className="text-claret">.TODAY</span>
            </div>
          </div>
          <p className="mt-3 text-xs leading-relaxed max-w-md">
            {BRAND.tagline} Independent, invitation-only global editorial briefs
            and community careers across six continents.
          </p>
          <p className="mt-3 text-xs">
            Editorial desk:{" "}
            <a
              href={`mailto:${BRAND.contactEmail}`}
              className="text-teal font-bold hover:underline"
            >
              {BRAND.contactEmail}
            </a>
          </p>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-ink mb-3">
            Publication
          </h3>
          <ul className="space-y-2 text-xs">
            <li>
              <Link href="/about" className="hover:text-ink">
                About &amp; Editorial Standards
              </Link>
            </li>
            <li>
              <Link href="/advertise" className="hover:text-ink">
                Advertise &amp; Media Kit
              </Link>
            </li>
            <li>
              <Link href="/submit-source" className="hover:text-ink">
                Submit a News Tip or RSS Source
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-ink">
                Contact Us
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-ink mb-3">
            Governance &amp; Legal
          </h3>
          <ul className="space-y-2 text-xs">
            <li>
              <Link href="/privacy" className="hover:text-ink">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-ink">
                Terms of Use
              </Link>
            </li>
            <li>
              <Link href="/cookies" className="hover:text-ink">
                Cookie Policy
              </Link>
            </li>
            <li>
              <Link href="/sign-in" className="hover:text-ink">
                Member Sign In
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-rule py-4 text-center text-xs text-muted">
        &copy; {new Date().getFullYear()} {BRAND.name} ({BRAND.domain}). All
        rights reserved.
      </div>
    </footer>
  );
}
