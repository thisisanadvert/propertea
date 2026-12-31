import Link from "next/link";
import { redirect } from "next/navigation";
import { Masthead } from "@/components/Masthead";
import { Footer } from "@/components/Footer";
import { InviteForm } from "@/components/InviteForm";
import { CONTINENTS } from "@/lib/brand";
import { getCurrentMember } from "@/lib/auth";
import { createAdminSupabase } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

async function getDeskCounts() {
  const fallback = {
    stories: 6,
    sources: 18,
    jobs: 6,
  };
  const admin = createAdminSupabase();
  if (!admin) return fallback;

  try {
    const [storiesRes, feedsRes, jobsRes] = await Promise.all([
      admin
        .from("story_clusters")
        .select("id", { count: "exact", head: true })
        .eq("status", "published"),
      admin
        .from("rss_feeds")
        .select("id", { count: "exact", head: true })
        .eq("active", true),
      admin
        .from("jobs")
        .select("id", { count: "exact", head: true })
        .eq("status", "live"),
    ]);

    return {
      stories: storiesRes.count ?? fallback.stories,
      sources: feedsRes.count ?? fallback.sources,
      jobs: jobsRes.count ?? fallback.jobs,
    };
  } catch {
    return fallback;
  }
}

export default async function HomePage() {
  const member = await getCurrentMember();
  if (member) {
    redirect("/edition");
  }

  const counts = await getDeskCounts();

  return (
    <div className="min-h-screen flex flex-col">
      <Masthead member={null} />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left 7 columns: Editorial Manifesto & Locked Preview Strip */}
          <section className="lg:col-span-7 space-y-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-claret">
                Invitation-Only Global Publication
              </p>
              <h1 className="font-display font-extrabold text-3xl sm:text-5xl tracking-[-0.02em] text-ink mt-2 leading-[1.08]">
                Worldwide intelligence and careers for residential building
                management.
              </h1>
              <p className="mt-4 text-base text-muted leading-relaxed">
                Whether your market calls it block management, estate
                management, strata, HOA, condominium, or community association
                management, PROPERTEA brings every continent&apos;s regulatory,
                financial, and operational news into one neutral, multi-source
                daily briefing, paired with a free global jobs board.
              </p>
            </div>

            {/* Locked Inside the Edition Preview Strip */}
            <div className="bg-paper-alt border border-rule border-t-2 border-t-ink p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-rule">
                <h2 className="text-xs font-bold uppercase tracking-widest text-ink">
                  Inside Today&apos;s Locked Edition
                </h2>
                <span className="text-xs font-bold text-teal">
                  Members Only · Verified Professionals
                </span>
              </div>

              <div className="grid grid-cols-3 gap-4 py-4 border-b border-rule text-center">
                <div>
                  <div className="font-display font-extrabold text-2xl sm:text-3xl text-ink">
                    6
                  </div>
                  <div className="text-[11px] uppercase tracking-wider text-muted mt-0.5">
                    Continental Desks
                  </div>
                </div>
                <div className="border-x border-rule">
                  <div className="font-display font-extrabold text-2xl sm:text-3xl text-ink">
                    {counts.sources}+
                  </div>
                  <div className="text-[11px] uppercase tracking-wider text-muted mt-0.5">
                    Global RSS Feeds
                  </div>
                </div>
                <div>
                  <div className="font-display font-extrabold text-2xl sm:text-3xl text-ink">
                    {counts.jobs}
                  </div>
                  <div className="text-[11px] uppercase tracking-wider text-muted mt-0.5">
                    Free Global Roles
                  </div>
                </div>
              </div>

              <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {CONTINENTS.map((desk) => (
                  <div
                    key={desk}
                    className="flex items-center justify-between bg-paper px-3 py-2 border border-rule"
                  >
                    <span className="font-bold text-ink">{desk}</span>
                    <span className="text-[11px] text-muted uppercase tracking-wider">
                      Locked
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Three pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2 border-t border-rule">
              <div>
                <h3 className="font-display font-bold text-lg text-ink">
                  Multi-Source Briefs
                </h3>
                <p className="mt-1.5 text-xs text-muted leading-relaxed">
                  Ground News-style executive summaries citing and linking every
                  original regional outlet side by side.
                </p>
              </div>
              <div>
                <h3 className="font-display font-bold text-lg text-ink">
                  Free Global Jobs
                </h3>
                <p className="mt-1.5 text-xs text-muted leading-relaxed">
                  Any verified member can post residential, strata, HOA, or
                  block management roles at no cost after editorial approval.
                </p>
              </div>
              <div>
                <h3 className="font-display font-bold text-lg text-ink">
                  LinkedIn Community
                </h3>
                <p className="mt-1.5 text-xs text-muted leading-relaxed">
                  Approved members receive direct access to our private global
                  LinkedIn group for peer discussion.
                </p>
              </div>
            </div>
          </section>

          {/* Right 5 columns: Strict Invite-Only Form */}
          <aside className="lg:col-span-5 ft-card border-t-4 border-t-claret p-6 sm:p-7">
            <div className="pb-4 mb-5 border-b border-rule flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-claret">
                  Membership Verification
                </p>
                <h2 className="font-display font-bold text-2xl text-ink mt-0.5">
                  Request an Invitation
                </h2>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo.svg"
                alt="PROPERTEA mark"
                className="w-11 h-11 block shrink-0"
              />
            </div>

            <InviteForm />

            <div className="mt-5 pt-4 border-t border-rule text-xs text-muted flex items-center justify-between">
              <span>Already verified?</span>
              <Link
                href="/sign-in"
                className="font-bold text-teal hover:underline"
              >
                Member Sign In &rarr;
              </Link>
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}
