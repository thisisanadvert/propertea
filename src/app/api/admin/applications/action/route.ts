import { NextResponse } from "next/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { hashActionToken } from "@/lib/verification";
import { sendWelcomeEmail } from "@/lib/email";
import { BRAND } from "@/lib/brand";
import { updateAttioMemberStatus } from "@/lib/attio";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  const action = searchParams.get("action");
  const token = searchParams.get("token");

  if (!id || !token || (action !== "approve" && action !== "reject")) {
    return new NextResponse("Invalid moderation link.", { status: 400 });
  }

  const admin = createAdminSupabase();
  if (!admin) {
    return new NextResponse("Supabase not configured.", { status: 503 });
  }

  const { data: app } = await admin
    .from("member_applications")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!app || app.action_token_hash !== hashActionToken(token)) {
    return new NextResponse("Invalid or expired moderation token.", {
      status: 403,
    });
  }

  if (action === "approve") {
    await admin
      .from("member_applications")
      .update({
        status: "approved",
        reviewed_at: new Date().toISOString(),
        action_token_hash: null,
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
      // Fallback to /sign-in
    }

    await Promise.all([
      sendWelcomeEmail({
        to: app.email,
        fullName: app.full_name,
        magicLink,
      }),
      updateAttioMemberStatus(app.email, "Approved"),
    ]);

    return new NextResponse(
      `Approved ${app.full_name} (${app.email}). Welcome email sent via Resend and Attio status updated to Approved.`,
      { status: 200 }
    );
  } else {
    await admin
      .from("member_applications")
      .update({
        status: "rejected",
        reviewed_at: new Date().toISOString(),
        action_token_hash: null,
      })
      .eq("id", id);

    await updateAttioMemberStatus(app.email, "Rejected");

    return new NextResponse(
      `Rejected application for ${app.full_name} (${app.email}) and updated Attio status to Rejected.`,
      { status: 200 }
    );
  }
}
