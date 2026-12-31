import Link from "next/link";
import { requireMember } from "@/lib/auth";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { Masthead } from "@/components/Masthead";
import { Footer } from "@/components/Footer";
import { JobsBoard, type JobItem } from "@/components/JobsBoard";

export const dynamic = "force-dynamic";

export default async function JobsPage() {
  const member = await requireMember();
  const admin = createAdminSupabase();

  let jobs: JobItem[] = [];
  if (admin) {
    const { data } = await admin
      .from("jobs")
      .select("*")
      .eq("status", "live")
      .order("approved_at", { ascending: false });
    jobs = (data || []) as JobItem[];
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Masthead member={member} />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-ink">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-claret">
              Free Community Careers
            </p>
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-ink mt-1">
              Global Residential Property Jobs
            </h1>
          </div>
          <Link href="/jobs/submit" className="ft-btn-primary">
            Post a Free Job
          </Link>
        </div>

        <div className="mt-6">
          <JobsBoard jobs={jobs} />
        </div>
      </main>
      <Footer />
    </div>
  );
}
