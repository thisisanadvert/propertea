import { requireMember } from "@/lib/auth";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { Masthead } from "@/components/Masthead";
import { Footer } from "@/components/Footer";
import { EditionFeed, type StoryItem } from "@/components/EditionFeed";

export const dynamic = "force-dynamic";

export default async function EditionPage() {
  const member = await requireMember();
  const admin = createAdminSupabase();

  let stories: StoryItem[] = [];
  if (admin) {
    const { data } = await admin
      .from("story_clusters")
      .select("*")
      .eq("status", "published")
      .order("is_lead_story", { ascending: false })
      .order("published_at", { ascending: false })
      .limit(60);
    stories = (data || []) as StoryItem[];
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Masthead member={member} />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
        <EditionFeed stories={stories} />
      </main>
      <Footer />
    </div>
  );
}
