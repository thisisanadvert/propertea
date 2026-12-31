import { Masthead } from "@/components/Masthead";
import { Footer } from "@/components/Footer";
import { BRAND } from "@/lib/brand";

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Masthead member={null} />
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-10">
        <article className="ft-card p-6 sm:p-10 space-y-4 text-sm text-muted leading-relaxed">
          <p className="text-xs font-bold uppercase tracking-widest text-claret">
            Legal &amp; Governance
          </p>
          <h1 className="font-display font-extrabold text-3xl text-ink">
            Terms of Use
          </h1>
          <p>
            Access to {BRAND.name} ({BRAND.domain}) is granted on an
            invitation-only basis to verified professionals working in or
            supporting the residential building, estate, strata, HOA, condo, and
            community management sector.
          </p>
          <p>
            News summaries are provided for general industry intelligence only
            and do not constitute legal, financial, or surveying advice. All
            original reporting remains the intellectual property of the linked
            and cited third-party publishers.
          </p>
          <p>
            Members posting to the free careers board confirm that listings
            represent genuine roles. {BRAND.name} reserves the right to decline,
            edit, or remove listings or revoke membership for misuse.
          </p>
        </article>
      </main>
      <Footer />
    </div>
  );
}
