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
  sendWelcomeEmail,
} from "@/lib/email";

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
            "Please provide a valid personal LinkedIn profile URL (for example, https://www.linkedin.com/in/your-name).",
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
        status: verification.decision,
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

    if (verification.decision === "auto_approved") {
      await admin.from("members").upsert(
        {
          full_name: data.fullName,
          email,
          linkedin_url: data.linkedinUrl,
          country: data.country,
          continent,
          company: data.company,
          role_title: data.roleTitle,
          status: "approved",
          access_role: "member",
          verification_score: verification.score,
          verification_notes: verification.rationale,
        },
        { onConflict: "email" }
      );

      let magicLink: string | undefined;
      try {
        const { data: linkData } = await admin.auth.admin.generateLink({
          type: "magiclink",
          email,
          options: {
            redirectTo: `${BRAND.siteUrl}/auth/callback?next=/edition`,
          },
        });
        magicLink = linkData?.properties?.action_link;
      } catch {
        // Fallback to /sign-in link in welcome email
      }

      await sendWelcomeEmail({ to: email, fullName: data.fullName, magicLink });
    } else {
      await sendPendingReceiptEmail({ to: email, fullName: data.fullName });
    }

    await sendAdminApplicationAlert({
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
      status: verification.decision,
      rawToken: raw,
    });

    return NextResponse.json({
      status: verification.decision,
      message:
        verification.decision === "auto_approved"
          ? "Your sector credentials have been verified. Check your inbox for your direct sign-in link and private LinkedIn community invitation."
          : "Your invitation request has been received and routed to our editorial team for verification. We will email you as soon as access is approved.",
    });
  } catch {
    return NextResponse.json(
      { error: "Unexpected error processing invitation request." },
      { status: 500 }
    );
  }
}
