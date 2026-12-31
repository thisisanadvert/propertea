import { Masthead } from "@/components/Masthead";
import { Footer } from "@/components/Footer";
import { BRAND } from "@/lib/brand";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Masthead member={null} />
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-10">
        <article className="ft-card p-6 sm:p-10 space-y-4 text-sm text-muted leading-relaxed">
          <p className="text-xs font-bold uppercase tracking-widest text-claret">
            Legal &amp; Governance
          </p>
          <h1 className="font-display font-extrabold text-3xl text-ink">
            Privacy Policy
          </h1>
          <p>
            {BRAND.name} ({BRAND.domain}) processes personal information submitted
            during membership applications, job postings, and editorial inquiries
            solely to verify residential property sector participation, deliver
            member access and emails, moderate community jobs, and understand
            regional readership demand.
          </p>
          <h2 className="font-display font-bold text-xl text-ink pt-2">
            Data We Collect
          </h2>
          <p>
            We collect your name, work email address, LinkedIn profile URL,
            country, organisation, and job title when you request an invitation.
            Approved member sessions are authenticated via Supabase Auth magic
            links, and transactional emails are delivered via Resend.
          </p>
          <h2 className="font-display font-bold text-xl text-ink pt-2">
            Your Rights (UK &amp; EU GDPR)
          </h2>
          <p>
            You may request access, correction, export, or deletion of your
            personal data at any time by contacting{" "}
            <a
              href={`mailto:${BRAND.contactEmail}`}
              className="text-teal font-bold underline"
            >
              {BRAND.contactEmail}
            </a>
            .
          </p>
        </article>
      </main>
      <Footer />
    </div>
  );
}
