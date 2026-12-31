import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { BRAND } from "@/lib/brand";

const schema = z.object({
  email: z.string().email(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const admin = createAdminSupabase();

    if (admin) {
      const { data: member } = await admin
        .from("members")
        .select("id, status")
        .ilike("email", email)
        .eq("status", "approved")
        .maybeSingle();

      if (member) {
        await admin.auth.signInWithOtp({
          email,
          options: {
            emailRedirectTo: `${BRAND.siteUrl}/auth/callback?next=/edition`,
          },
        });
      }
    }

    // Neutral response prevents leaking whether an email is registered
    return NextResponse.json({
      message:
        "If that email belongs to an approved PROPERTEA member, a sign-in link has been sent. Please check your inbox.",
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to send sign-in link right now." },
      { status: 500 }
    );
  }
}
