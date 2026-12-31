import { NextResponse } from "next/server";
import { getCurrentMember } from "@/lib/auth";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { sendJobApprovedEmail, sendWelcomeEmail } from "@/lib/email";
import { runRssIngestion, runStoryClustering } from "@/lib/rss";
import { BRAND } from "@/lib/brand";
import { updateAttioMemberStatus } from "@/lib/attio";

export async function POST(request: Request) {
  const member = await getCurrentMember();
  if (!member || member.access_role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const admin = createAdminSupabase();
  if (!admin) {
    return NextResponse.json(
      { error: "Supabase not configured" },
      { status: 503 }
    );
  }

  const body = await request.json();
  const { type, id, payload } = body as {
    type: string;
    id?: string;
    payload?: Record<string, string>;
  };

  try {
    if (type === "approve_application" && id) {
      const { data: app } = await admin
        .from("member_applications")
        .select("*")
        .eq("id", id)
        .single();
      if (app) {
        await admin
          .from("member_applications")
          .update({
            status: "approved",
            reviewed_by: member.id,
            reviewed_at: new Date().toISOString(),
          })
          .eq("id", id);

        await admin.from("members").upsert(
          {
            full_name: app.full_name,
            email: app.email,
            linkedin_url: app.linkedin_url,
            country: app.country,
            continent: app.continent,
            company: app.company,
            role_title: app.role_title,
            status: "approved",
            access_role: "member",
            verification_score: app.verification_score,
            verification_notes: app.verification_rationale,
          },
          { onConflict: "email" }
        );

        let magicLink: string | undefined;
        try {
          const { data: linkData } = await admin.auth.admin.generateLink({
            type: "magiclink",
            email: app.email,
            options: { redirectTo: `${BRAND.siteUrl}/auth/callback?next=/edition` },
          });
          if (linkData?.properties?.hashed_token) {
            magicLink = `${BRAND.siteUrl}/auth/callback?token_hash=${encodeURIComponent(
              linkData.properties.hashed_token
            )}&type=magiclink&next=/edition`;
          }
        } catch {
          // fallback
        }
        await Promise.all([
          sendWelcomeEmail({
            to: app.email,
            fullName: app.full_name,
            magicLink,
          }),
          updateAttioMemberStatus(app.email, "Approved"),
        ]);
      }
      return NextResponse.json({ ok: true });
    }

    if (type === "reject_application" && id) {
      const { data: app } = await admin
        .from("member_applications")
        .update({
          status: "rejected",
          reviewed_by: member.id,
          reviewed_at: new Date().toISOString(),
        })
        .eq("id", id)
        .select("email")
        .single();
      if (app?.email) {
        await updateAttioMemberStatus(app.email, "Rejected");
      }
      return NextResponse.json({ ok: true });
    }

    if (type === "revoke_member" && id) {
      const { data: m } = await admin
        .from("members")
        .update({ status: "revoked" })
        .eq("id", id)
        .select("email")
        .single();
      if (m?.email) {
        await updateAttioMemberStatus(m.email, "Revoked");
      }
      return NextResponse.json({ ok: true });
    }

    if (type === "approve_job" && id) {
      const expiresAt = new Date(
        Date.now() + 30 * 24 * 3600 * 1000
      ).toISOString();
      const { data: job } = await admin
        .from("jobs")
        .update({
          status: "live",
          approved_at: new Date().toISOString(),
          expires_at: expiresAt,
        })
        .eq("id", id)
        .select("*")
        .single();

      if (job?.submitter_email) {
        await sendJobApprovedEmail({
          to: job.submitter_email,
          title: job.title,
          companyName: job.company_name,
        });
      }
      return NextResponse.json({ ok: true });
    }

    if (type === "reject_job" && id) {
      await admin.from("jobs").update({ status: "rejected" }).eq("id", id);
      return NextResponse.json({ ok: true });
    }

    if (type === "add_feed" && payload) {
      await admin.from("rss_feeds").insert({
        source_name: payload.sourceName,
        feed_url: payload.feedUrl,
        site_url: payload.siteUrl || payload.feedUrl,
        continent: payload.continent,
        country: payload.country || "Global",
      });
      return NextResponse.json({ ok: true });
    }

    if (type === "toggle_feed" && id) {
      const { data: f } = await admin
        .from("rss_feeds")
        .select("active")
        .eq("id", id)
        .single();
      if (f) {
        await admin
          .from("rss_feeds")
          .update({ active: !f.active })
          .eq("id", id);
      }
      return NextResponse.json({ ok: true });
    }

    if (type === "run_pipeline") {
      const ingest = await runRssIngestion();
      const cluster = await runStoryClustering();
      return NextResponse.json({ ok: true, ingest, cluster });
    }

    if (type === "resolve_inquiry" && id) {
      await admin
        .from("inquiries")
        .update({ status: "resolved" })
        .eq("id", id);
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Action failed" },
      { status: 500 }
    );
  }
}
