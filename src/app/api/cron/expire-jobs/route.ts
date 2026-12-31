import { NextResponse } from "next/server";
import { createAdminSupabase } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  const secret = process.env.CRON_SECRET;
  const header = request.headers.get("x-cron-secret");

  if (!secret || header !== secret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const admin = createAdminSupabase();
  if (!admin) {
    return NextResponse.json(
      { error: "Supabase not configured" },
      { status: 503 }
    );
  }

  const startedAt = new Date().toISOString();
  const { data, error } = await admin
    .from("jobs")
    .update({ status: "expired" })
    .eq("status", "live")
    .lt("expires_at", new Date().toISOString())
    .select("id");

  await admin.from("cron_runs").insert({
    job_type: "expire_jobs",
    status: error ? "error" : "success",
    items_processed: data?.length || 0,
    error_log: error?.message || null,
    started_at: startedAt,
    finished_at: new Date().toISOString(),
  });

  return NextResponse.json({ expired: data?.length || 0 });
}
