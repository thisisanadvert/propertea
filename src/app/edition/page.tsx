import { requireMember } from "@/lib/auth";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { Masthead } from "@/components/Masthead";
import { Footer } from "@/components/Footer";
import { EditionFeed, type StoryItem } from "@/components/EditionFeed";

export const dynamic = "force-dynamic";

const HOMEPAGE_WINDOW_DAYS = 7;
const MIN_HOMEPAGE_STORIES = 6;

export default async function EditionPage() {
  const member = await requireMember();
  const admin = createAdminSupabase();

  let stories: StoryItem[] = [];
  if (admin) {
    const cutoffIso = new Date(
      Date.now() - HOMEPAGE_WINDOW_DAYS * 24 * 60 * 60 * 1000
    ).toISOString();

    const { data: recentData } = await admin
      .from("story_clusters")
      .select("*")
      .eq("status", "published")
      .gte("published_at", cutoffIso)
      .order("is_lead_story", { ascending: false })
      .order("published_at", { ascending: false })
      .limit(24);

    if (recentData && recentData.length >= MIN_HOMEPAGE_STORIES) {
      stories = recentData as StoryItem[];
    } else {
      const { data: fallbackData } = await admin
        .from("story_clusters")
        .select("*")
        .eq("status", "published")
        .order("is_lead_story", { ascending: false })
        .order("published_at", { ascending: false })
        .limit(12);
      stories = (fallbackData || []) as StoryItem[];
    }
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
