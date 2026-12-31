import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { sendAdminInquiryAlert } from "@/lib/email";

const sourceSchema = z.object({
  submitterName: z.string().min(2).max(120),
  email: z.string().email(),
  publicationName: z.string().min(2).max(140),
  url: z.string().url(),
  continent: z.string().min(2).max(80),
  notes: z.string().max(1500).optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = sourceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide a valid publication name and URL." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const admin = createAdminSupabase();
    if (admin) {
      await admin.from("source_submissions").insert({
        submitter_name: d.submitterName,
        email: d.email,
        publication_name: d.publicationName,
        url: d.url,
        continent: d.continent,
        notes: d.notes || null,
      });
    }

    await sendAdminInquiryAlert({
      subject: `News Tip / RSS Source Suggestion: ${d.publicationName}`,
      heading: "Editorial Tip & Source Desk",
      detailsHtml: `
        <p><strong>Submitted by:</strong> ${d.submitterName} (${d.email})</p>
        <p><strong>Publication / Tip:</strong> ${d.publicationName}</p>
        <p><strong>URL:</strong> <a href="${d.url}">${d.url}</a></p>
        <p><strong>Desk:</strong> ${d.continent}</p>
        ${d.notes ? `<p><strong>Notes:</strong><br/>${d.notes.replace(/\n/g, "<br/>")}</p>` : ""}
      `,
    });

    return NextResponse.json({
      message:
        "Thank you. Our regional editors have received your tip or RSS source suggestion.",
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to submit source right now." },
      { status: 500 }
    );
  }
}
