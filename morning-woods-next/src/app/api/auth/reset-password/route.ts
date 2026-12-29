import { NextResponse } from "next/server";
import { getAdminEmail } from "@/lib/auth/admin";
import { hashResetToken } from "@/lib/auth/reset-codes";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/**
 * POST /api/auth/reset-password
 * Sets the new admin password after the 6-digit code was verified.
 * The password is stored in Supabase Auth (auth.users), hashed by Supabase.
 */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const resetToken = body && typeof body.resetToken === "string" ? body.resetToken.trim() : "";
  const password = body && typeof body.password === "string" ? body.password : "";
  const confirmPassword = body && typeof body.confirmPassword === "string" ? body.confirmPassword : "";

  if (!/^[a-f0-9]{64}$/.test(resetToken)) {
    return NextResponse.json(
      { error: "Your reset session has expired. Request a new code." },
      { status: 401 }
    );
  }
  if (password.length < 8) {
    return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  }
  if (password.length > 72) {
    return NextResponse.json({ error: "Password must be 72 characters or less." }, { status: 400 });
  }
  if (confirmPassword !== password) {
    return NextResponse.json({ error: "The two passwords do not match." }, { status: 400 });
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Sign in is not configured yet." }, { status: 503 });
  }

  const { data: rows, error } = await supabase
    .from("admin_password_reset_codes")
    .select("id, expires_at")
    .eq("reset_token_hash", hashResetToken(resetToken))
    .not("verified_at", "is", null)
    .is("used_at", null)
    .order("created_at", { ascending: false })
    .limit(1);
  if (error) {
    console.error("Reset session lookup failed:", error.message);
    return NextResponse.json({ error: "The password could not be updated. Try again." }, { status: 503 });
  }

  const row = rows?.[0];
  if (!row || new Date(row.expires_at).getTime() < Date.now()) {
    return NextResponse.json(
      { error: "Your reset session has expired. Request a new code." },
      { status: 401 }
    );
  }

  const adminEmail = getAdminEmail();
  const { data: usersData, error: listError } = await supabase.auth.admin.listUsers({
    page: 1,
    perPage: 1000
  });
  if (listError) {
    console.error("Admin account lookup failed:", listError.message);
    return NextResponse.json({ error: "The password could not be updated. Try again." }, { status: 500 });
  }
  const user = usersData.users.find((item) => (item.email || "").toLowerCase() === adminEmail);
  if (!user) {
    console.error("Admin account was not found for the fixed admin email.");
    return NextResponse.json({ error: "The admin account was not found." }, { status: 404 });
  }

  const { error: updateError } = await supabase.auth.admin.updateUserById(user.id, { password });
  if (updateError) {
    console.error("Password update failed:", updateError.message);
    return NextResponse.json({ error: "The password could not be updated. Try again." }, { status: 500 });
  }

  // The code and its reset token can be used only once.
  await supabase
    .from("admin_password_reset_codes")
    .update({ used_at: new Date().toISOString() })
    .is("used_at", null);

  return NextResponse.json({ ok: true });
}
