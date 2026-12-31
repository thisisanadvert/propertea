import { requireAdmin } from "@/lib/auth";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { Masthead } from "@/components/Masthead";
import { Footer } from "@/components/Footer";
import { AdminConsole } from "@/components/AdminConsole";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const member = await requireAdmin();
  const admin = createAdminSupabase();

  if (!admin) {
    return (
      <div className="min-h-screen flex flex-col">
        <Masthead member={member} />
        <main className="flex-1 max-w-4xl mx-auto px-4 py-12 text-sm text-muted">
          Supabase service role credentials are not configured.
        </main>
        <Footer />
      </div>
    );
  }

  const [appsRes, membersRes, jobsRes, feedsRes, inquiriesRes] =
    await Promise.all([
      admin
        .from("member_applications")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50),
      admin
        .from("members")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100),
      admin
        .from("jobs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50),
      admin
        .from("rss_feeds")
        .select("*")
        .order("continent", { ascending: true }),
      admin
        .from("inquiries")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50),
    ]);

  return (
    <div className="min-h-screen flex flex-col">
      <Masthead member={member} />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
        <AdminConsole
          applications={appsRes.data || []}
          members={membersRes.data || []}
          jobs={jobsRes.data || []}
          feeds={feedsRes.data || []}
          inquiries={inquiriesRes.data || []}
        />
      </main>
      <Footer />
    </div>
  );
}
