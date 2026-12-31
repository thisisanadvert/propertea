import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentMember } from "@/lib/auth";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { sendAdminJobAlert } from "@/lib/email";

const jobSchema = z.object({
  title: z.string().min(3).max(140),
  companyName: z.string().min(2).max(120),
  city: z.string().min(2).max(80),
  country: z.string().min(2).max(80),
  continent: z.string().min(2).max(80),
  roleCategory: z.string().min(2).max(100),
  workMode: z.enum(["On-site", "Hybrid", "Remote"]),
  salaryRange: z.string().max(80).optional(),
  overview: z.string().min(20).max(2000),
  responsibilities: z.string().max(2000).optional(),
  requirements: z.string().max(2000).optional(),
  applyUrlOrEmail: z.string().min(5).max(300),
});

export async function POST(request: Request) {
  const member = await getCurrentMember();
  if (!member) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = jobSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please complete all required job fields." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const admin = createAdminSupabase();
    if (!admin) {
      return NextResponse.json(
        { error: "Database not configured." },
        { status: 503 }
      );
    }

    const { error } = await admin.from("jobs").insert({
      submitted_by: member.id,
      submitter_email: member.email,
      title: d.title,
      company_name: d.companyName,
      city: d.city,
      country: d.country,
      continent: d.continent,
      role_category: d.roleCategory,
      work_mode: d.workMode,
      salary_range: d.salaryRange || null,
      overview: d.overview,
      responsibilities: d.responsibilities || null,
      requirements: d.requirements || null,
      apply_url_or_email: d.applyUrlOrEmail,
      status: "pending_approval",
    });

    if (error) {
      return NextResponse.json(
        { error: "Unable to submit job listing." },
        { status: 500 }
      );
    }

    await sendAdminJobAlert({
      title: d.title,
      companyName: d.companyName,
      city: d.city,
      country: d.country,
      continent: d.continent,
      submitterEmail: member.email,
    });

    return NextResponse.json({
      message:
        "Your job listing has been submitted for editorial approval. You will receive an email as soon as it goes live.",
    });
  } catch {
    return NextResponse.json(
      { error: "Unexpected error submitting job." },
      { status: 500 }
    );
  }
}
