import { NextResponse } from "next/server";
import {
  generateResetToken,
  hashCode,
  hashResetToken,
  MAX_CODE_ATTEMPTS,
  RESET_SESSION_TTL_MS,
  safeEqual
} from "@/lib/auth/reset-codes";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/**
 * POST /api/auth/verify-code
 * Checks the 6-digit code sent to the fixed admin email.
 * On success, returns a short-lived token for the new-password step.
 */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const code = body && typeof body.code === "string" ? body.code.trim() : "";

  if (!/^\d{6}$/.test(code)) {
    return NextResponse.json({ error: "Enter the 6-digit code from the email." }, { status: 400 });
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Sign in is not configured yet." }, { status: 503 });
  }

  const { data: rows, error } = await supabase
    .from("admin_password_reset_codes")
    .select("id, code_hash, attempts, expires_at")
    .is("used_at", null)
    .order("created_at", { ascending: false })
    .limit(1);
  if (error) {
    console.error("Reset code lookup failed:", error.message);
    return NextResponse.json({ error: "The code could not be checked. Try again." }, { status: 503 });
  }

  const row = rows?.[0];
  const invalid = () =>
    NextResponse.json(
      { error: "The code is not correct or has expired. Request a new code." },
      { status: 401 }
    );
  if (!row) return invalid();
  if (new Date(row.expires_at).getTime() < Date.now()) return invalid();
  if (row.attempts >= MAX_CODE_ATTEMPTS) {
    return NextResponse.json(
      { error: "Too many wrong tries. Request a new code." },
      { status: 429, headers: { "Retry-After": "60" } }
    );
  }

  if (!safeEqual(hashCode(code), row.code_hash)) {
    await supabase
      .from("admin_password_reset_codes")
      .update({ attempts: row.attempts + 1 })
      .eq("id", row.id)
      .is("used_at", null);
    return invalid();
  }

  const resetToken = generateResetToken();
  const { error: updateError } = await supabase
    .from("admin_password_reset_codes")
    .update({
      verified_at: new Date().toISOString(),
      reset_token_hash: hashResetToken(resetToken),
      expires_at: new Date(Date.now() + RESET_SESSION_TTL_MS).toISOString()
    })
    .eq("id", row.id)
    .is("used_at", null);
  if (updateError) {
    console.error("Reset code update failed:", updateError.message);
    return NextResponse.json({ error: "The code could not be checked. Try again." }, { status: 503 });
  }

  return NextResponse.json({ ok: true, resetToken });
}
