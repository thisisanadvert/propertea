import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { sendAdminInquiryAlert } from "@/lib/email";

const inquirySchema = z.object({
  formType: z.enum(["contact", "advertise"]),
  name: z.string().min(2).max(120),
  email: z.string().email(),
  company: z.string().max(120).optional(),
  targetRegion: z.string().max(100).optional(),
  category: z.string().min(2).max(100),
  message: z.string().min(10).max(3000),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = inquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please fill out all required fields." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const admin = createAdminSupabase();
    if (admin) {
      await admin.from("inquiries").insert({
        form_type: d.formType,
        name: d.name,
        email: d.email,
        company: d.company || null,
        target_region: d.targetRegion || null,
        category: d.category,
        message: d.message,
      });
    }

    await sendAdminInquiryAlert({
      subject:
        d.formType === "advertise"
          ? `Media Kit / Sponsorship Inquiry from ${d.company || d.name}`
          : `Contact Form (${d.category}) from ${d.name}`,
      heading:
        d.formType === "advertise" ? "Advertising & Sponsorship" : "Contact Desk",
      detailsHtml: `
        <p><strong>Name:</strong> ${d.name} (${d.email})</p>
        ${d.company ? `<p><strong>Company:</strong> ${d.company}</p>` : ""}
        ${d.targetRegion ? `<p><strong>Target Region:</strong> ${d.targetRegion}</p>` : ""}
        <p><strong>Category:</strong> ${d.category}</p>
        <p><strong>Message:</strong><br/>${d.message.replace(/\n/g, "<br/>")}</p>
      `,
    });

    return NextResponse.json({
      message: "Thank you. Your inquiry has been routed to the PROPERTEA team.",
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to send inquiry right now." },
      { status: 500 }
    );
  }
}
