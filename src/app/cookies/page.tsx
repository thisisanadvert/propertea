import { Masthead } from "@/components/Masthead";
import { Footer } from "@/components/Footer";
import { BRAND } from "@/lib/brand";

export default function CookiesPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Masthead member={null} />
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-10">
        <article className="ft-card p-6 sm:p-10 space-y-4 text-sm text-muted leading-relaxed">
          <p className="text-xs font-bold uppercase tracking-widest text-claret">
            Legal &amp; Governance
          </p>
          <h1 className="font-display font-extrabold text-3xl text-ink">
            Cookie Policy
          </h1>
          <p>
            {BRAND.name} ({BRAND.domain}) uses strictly necessary authentication
            cookies to keep verified members signed in securely.
          </p>
          <p>
            With your consent via our cookie banner, we use PostHog analytics to
            measure aggregate readership by continent, desk, and job category so
            we can expand regional coverage. You may decline analytics cookies at
            any time with zero impact on site access.
          </p>
        </article>
      </main>
      <Footer />
    </div>
  );
}
