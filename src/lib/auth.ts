import { redirect } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminSupabase } from "@/lib/supabase/admin";

export interface MemberRecord {
  id: string;
  auth_user_id: string | null;
  full_name: string;
  email: string;
  linkedin_url: string;
  country: string;
  continent: string;
  company: string;
  role_title: string;
  status: "approved" | "revoked";
  access_role: "member" | "admin";
}

export async function getCurrentMember(): Promise<MemberRecord | null> {
  const supabase = await createServerSupabase();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user || !user.email) return null;

  const admin = createAdminSupabase();
  const db = admin || supabase;

  const { data: member } = await db
    .from("members")
    .select("*")
    .or(`auth_user_id.eq.${user.id},email.ilike.${user.email}`)
    .eq("status", "approved")
    .maybeSingle();

  if (!member) return null;

  // Bind auth_user_id on first sign-in if not yet linked
  if (!member.auth_user_id && admin) {
    await admin
      .from("members")
      .update({ auth_user_id: user.id })
      .eq("id", member.id);
    member.auth_user_id = user.id;
  }

  return member as MemberRecord;
}

export async function requireMember(): Promise<MemberRecord> {
  const member = await getCurrentMember();
  if (!member) {
    redirect("/sign-in");
  }
  return member;
}

export async function requireAdmin(): Promise<MemberRecord> {
  const member = await getCurrentMember();
  if (!member || member.access_role !== "admin") {
    redirect("/sign-in");
  }
  return member;
}
