import { NextResponse } from "next/server";
import { z } from "zod";
import { continentForCountry, BRAND } from "@/lib/brand";
import { createAdminSupabase } from "@/lib/supabase/admin";
import {
  createActionToken,
  isValidLinkedinUrl,
  verifyApplicant,
} from "@/lib/verification";
import {
  sendAdminApplicationAlert,
  sendPendingReceiptEmail,
} from "@/lib/email";
import { syncApplicantToAttio } from "@/lib/attio";

const applicationSchema = z.object({
  fullName: z.string().min(2).max(120),
  email: z.string().email(),
  linkedinUrl: z.string().url(),
  country: z.string().min(2).max(80),
  company: z.string().min(2).max(120),
  roleTitle: z.string().min(2).max(120),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = applicationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please complete all required fields with valid details." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    if (!isValidLinkedinUrl(data.linkedinUrl)) {
      return NextResponse.json(
        {
          error:
            "A valid personal LinkedIn profile URL is required for access (for example, https://www.linkedin.com/in/your-name).",
        },
        { status: 400 }
      );
    }

    const email = data.email.trim().toLowerCase();
    const continent = continentForCountry(data.country);
    const verification = await verifyApplicant({ ...data, email });
    const { raw, hash } = createActionToken();

    const admin = createAdminSupabase();
    if (!admin) {
      return NextResponse.json(
        {
          error:
            "Supabase environment variables are not configured yet. Connect your Supabase project to accept applications.",
        },
        { status: 503 }
      );
    }

    // All applications enter pending_review so they can be reviewed & approved in Attio / Admin
    const { data: appRow, error: insertError } = await admin
      .from("member_applications")
      .insert({
        full_name: data.fullName,
        email,
        linkedin_url: data.linkedinUrl,
        country: data.country,
        continent,
        company: data.company,
        role_title: data.roleTitle,
        verification_score: verification.score,
        verification_rationale: verification.rationale,
        status: "pending_review",
        action_token_hash: hash,
      })
      .select("id")
      .single();

    if (insertError || !appRow) {
      return NextResponse.json(
        { error: "Could not save application. Please try again." },
        { status: 500 }
      );
    }

    const approveUrl = `${BRAND.siteUrl}/api/admin/applications/action?id=${appRow.id}&action=approve&token=${raw}`;
    const rejectUrl = `${BRAND.siteUrl}/api/admin/applications/action?id=${appRow.id}&action=reject&token=${raw}`;

    await Promise.all([
      syncApplicantToAttio({
        fullName: data.fullName,
        email,
        linkedinUrl: data.linkedinUrl,
        company: data.company,
        roleTitle: data.roleTitle,
        country: data.country,
        continent,
        score: verification.score,
        rationale: verification.rationale,
        approveUrl,
        rejectUrl,
      }),
      sendPendingReceiptEmail({ to: email, fullName: data.fullName }),
      sendAdminApplicationAlert({
        applicationId: appRow.id,
        fullName: data.fullName,
        email,
        linkedinUrl: data.linkedinUrl,
        country: data.country,
        continent,
        company: data.company,
        roleTitle: data.roleTitle,
        score: verification.score,
        rationale: verification.rationale,
        status: "pending_review",
        rawToken: raw,
      }),
    ]);

    return NextResponse.json({
      status: "pending_review",
      message:
        "Your invitation request has been received. Our editorial team reviews every LinkedIn profile and property sector application and will email your sign-in link as soon as access is approved.",
    });
  } catch {
    return NextResponse.json(
      { error: "Unexpected error processing invitation request." },
      { status: 500 }
    );
  }
}
