import { requireMember } from "@/lib/auth";
import { Masthead } from "@/components/Masthead";
import { Footer } from "@/components/Footer";
import { JobSubmitForm } from "@/components/JobSubmitForm";

export const dynamic = "force-dynamic";

export default async function SubmitJobPage() {
  const member = await requireMember();

  return (
    <div className="min-h-screen flex flex-col">
      <Masthead member={member} />
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-8">
        <div className="ft-card border-t-4 border-t-claret p-6 sm:p-8">
          <p className="text-xs font-bold uppercase tracking-widest text-claret">
            Free Community Careers Board
          </p>
          <h1 className="font-display font-extrabold text-3xl text-ink mt-1">
            Submit a Job Listing
          </h1>
          <p className="mt-2 text-sm text-muted">
            Verified PROPERTEA members can post residential building, block,
            estate, strata, HOA, and proptech roles for free. All listings are
            reviewed by our editorial team before going live for 30 days.
          </p>
          <div className="mt-6">
            <JobSubmitForm />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
