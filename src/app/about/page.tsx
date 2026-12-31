import { getCurrentMember } from "@/lib/auth";
import { Masthead } from "@/components/Masthead";
import { Footer } from "@/components/Footer";
import { BRAND } from "@/lib/brand";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const member = await getCurrentMember();

  return (
    <div className="min-h-screen flex flex-col">
      <Masthead member={member} />
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div className="ft-card border-t-4 border-t-ink p-6 sm:p-10 space-y-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-claret">
              About {BRAND.name}
            </p>
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-ink mt-1">
              Editorial Standards &amp; Global Mission
            </h1>
          </div>

          <p className="text-base text-ink leading-relaxed">
            {BRAND.name} ({BRAND.domain}) is an independent, invitation-only
            international trade publication and free careers board dedicated to
            professionals who manage multi-unit residential buildings and shared
            communities across every continent.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-rule">
            <div>
              <h2 className="font-display font-bold text-xl text-ink">
                Multi-Source Attribution
              </h2>
              <p className="mt-2 text-sm text-muted leading-relaxed">
                Every briefing synthesizes reporting from regional trade outlets,
                regulators, and industry bodies, always citing and linking
                directly to the original publishers so readers can inspect every
                primary source.
              </p>
            </div>
            <div>
              <h2 className="font-display font-bold text-xl text-ink">
                Verified Membership
              </h2>
              <p className="mt-2 text-sm text-muted leading-relaxed">
                We verify every applicant via work email and LinkedIn profile to
                keep our newsroom, free jobs board, and private LinkedIn
                community focused on practitioners in block, estate, strata, HOA,
                condo, facilities, legal, and proptech roles.
              </p>
            </div>
            <div>
              <h2 className="font-display font-bold text-xl text-ink">
                Editorial Independence
              </h2>
              <p className="mt-2 text-sm text-muted leading-relaxed">
                News coverage and story clustering are strictly separated from
                sponsorships and advertising placements. Sponsored content is
                always clearly labelled.
              </p>
            </div>
            <div>
              <h2 className="font-display font-bold text-xl text-ink">
                Corrections Policy
              </h2>
              <p className="mt-2 text-sm text-muted leading-relaxed">
                To request a factual correction, source attribution update, or
                feed removal, email{" "}
                <a
                  href={`mailto:${BRAND.contactEmail}`}
                  className="text-teal font-bold underline"
                >
                  {BRAND.contactEmail}
                </a>
                .
              </p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
