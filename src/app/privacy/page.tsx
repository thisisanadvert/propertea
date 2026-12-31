import Link from "next/link";
import { Masthead } from "@/components/Masthead";
import { Footer } from "@/components/Footer";
import { BRAND } from "@/lib/brand";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Masthead member={null} />
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-10">
        <article className="ft-card p-6 sm:p-10 space-y-5 text-sm text-muted leading-relaxed">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-claret">
              Legal &amp; Governance
            </p>
            <h1 className="font-display font-extrabold text-3xl text-ink mt-1">
              Privacy Policy
            </h1>
            <p className="text-xs text-muted mt-1">
              Last updated: 31 December 2026
            </p>
          </div>

          <p>
            {BRAND.name} ({BRAND.domain}) is an invitation-only global trade
            publication and free community careers board for residential
            building, block, estate, strata, HOA, condominium, and community
            management professionals. This policy explains what personal data we
            collect, how we use it, which infrastructure providers process it,
            and how you can exercise your data protection rights.
          </p>

          <h2 className="font-display font-bold text-xl text-ink pt-2">
            1. Personal Data We Collect
          </h2>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong className="text-ink">Membership Verification Data:</strong>{" "}
              Your full name, work email address, LinkedIn profile URL (required
              for access), organisation, job title, country, and continent.
            </li>
            <li>
              <strong className="text-ink">Careers &amp; Editorial Submissions:</strong>{" "}
              Job listing details, news tips, RSS source suggestions, and
              messages submitted through our on-site forms.
            </li>
            <li>
              <strong className="text-ink">Optional Readership Analytics:</strong>{" "}
              If you opt in via our cookie banner, aggregated page views,
              regional desk visits, and feature usage.
            </li>
          </ul>

          <h2 className="font-display font-bold text-xl text-ink pt-2">
            2. Why We Process Your Data &amp; Lawful Basis
          </h2>
          <p>
            We process your application and profile details under legitimate
            interests and contract performance to verify participation in the
            residential property sector, prevent spam, authenticate approved
            members via passwordless sign-in links, moderate free community job
            postings, and send approved members their private LinkedIn community
            invitation. Optional analytics run solely on your explicit consent.
          </p>

          <h2 className="font-display font-bold text-xl text-ink pt-2">
            3. Infrastructure &amp; Sub-Processors
          </h2>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>
              <strong className="text-ink">Supabase (EU / London):</strong>{" "}
              Database storage, Row Level Security access controls, and
              passwordless authentication tokens.
            </li>
            <li>
              <strong className="text-ink">Attio:</strong> Membership review CRM
              where applications and LinkedIn profiles are reviewed and approved
              by our editorial team.
            </li>
            <li>
              <strong className="text-ink">Resend (EU):</strong> Transactional
              sign-in links, membership approval notifications, and moderation
              emails sent from login@propertea.today.
            </li>
            <li>
              <strong className="text-ink">PostHog (EU Cloud):</strong>{" "}
              Opt-in product and readership analytics hosted in the European
              Union (eu.i.posthog.com).
            </li>
            <li>
              <strong className="text-ink">Netlify:</strong> Web application
              hosting, edge delivery, and scheduled RSS news ingestion.
            </li>
          </ul>

          <h2 className="font-display font-bold text-xl text-ink pt-2">
            4. Data Retention
          </h2>
          <p>
            Approved member profiles are retained while your membership remains
            active. Rejected or withdrawn applications are removed upon request
            or during periodic housekeeping. Job listings automatically expire
            after 30 to 45 days.
          </p>

          <h2 className="font-display font-bold text-xl text-ink pt-2">
            5. Your Rights (UK &amp; EU GDPR)
          </h2>
          <p>
            You have the right to request access to, correction of, export of,
            or deletion of your personal data, and to withdraw analytics consent
            at any time. To submit a privacy or data deletion request, use our{" "}
            <Link href="/contact" className="text-teal font-bold underline">
              Contact page
            </Link>
            .
          </p>
        </article>
      </main>
      <Footer />
    </div>
  );
}
