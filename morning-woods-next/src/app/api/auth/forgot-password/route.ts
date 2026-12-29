import crypto from "node:crypto";
import { cookies, headers } from "next/headers";
import { NextResponse } from "next/server";
import { getResetEmail } from "@/lib/auth/admin";
import { sendResetCodeEmail } from "@/lib/auth/mail";
import {
  generateCode,
  hashCode,
  MAX_CODES_PER_HOUR,
  RESET_CODE_TTL_MS
} from "@/lib/auth/reset-codes";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const COOLDOWN_SECONDS = 60;
const COOLDOWN_COOKIE = "mw_reset_cooldown";

/** Best-effort in-memory cooldown per client. A database limit also applies. */
const lastRequestByClient = new Map<string, number>();

function clientKey(ip: string): string {
  return crypto.createHash("sha256").update(ip + "|mw-admin-reset").digest("hex").slice(0, 32);
}

function prune(now: number) {
  if (lastRequestByClient.size < 5000) return;
  for (const [key, time] of lastRequestByClient) {
    if (now - time > COOLDOWN_SECONDS * 1000) lastRequestByClient.delete(key);
  }
}

function tooMany(retryAfter: number, message = "Please wait before requesting another code.") {
  return NextResponse.json(
    { error: message, retryAfter },
    { status: 429, headers: { "Retry-After": String(retryAfter) } }
  );
}

/**
 * POST /api/auth/forgot-password
 * Sends a one-time 6-digit code only to the fixed reset (OTP) email.
 * The client cannot choose the email address. The admin sign-in email is not changed.
 */
export async function POST() {
  const requestHeaders = await headers();
  const cookieStore = await cookies();
  if (cookieStore.get(COOLDOWN_COOKIE)) return tooMany(COOLDOWN_SECONDS);

  const forwarded = requestHeaders.get("x-forwarded-for") || "";
  const ip = forwarded.split(",")[0].trim() || requestHeaders.get("x-real-ip") || "unknown";
  const key = clientKey(ip);
  const now = Date.now();
  const last = lastRequestByClient.get(key) || 0;
  if (now - last < COOLDOWN_SECONDS * 1000) {
    return tooMany(Math.ceil((COOLDOWN_SECONDS * 1000 - (now - last)) / 1000));
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Sign in is not configured yet." }, { status: 503 });
  }

  const since = new Date(now - 60 * 60 * 1000).toISOString();
  const { count, error: countError } = await supabase
    .from("admin_password_reset_codes")
    .select("id", { count: "exact", head: true })
    .gte("created_at", since);
  if (countError) {
    console.error("Reset code limit check failed:", countError.message);
    return NextResponse.json(
      { error: "The reset code could not be sent right now. Try again in a few minutes." },
      { status: 503 }
    );
  }
  if ((count ?? 0) >= MAX_CODES_PER_HOUR) {
    return tooMany(600, "Too many codes were requested. Please wait a few minutes and try again.");
  }

  prune(now);
  lastRequestByClient.set(key, now);

  const code = generateCode();
  const expiresAt = new Date(now + RESET_CODE_TTL_MS).toISOString();

  // Invalidate older unused codes, so only the newest code works.
  const { error: clearError } = await supabase
    .from("admin_password_reset_codes")
    .update({ used_at: new Date(now).toISOString() })
    .is("used_at", null);
  if (clearError) {
    console.error("Old reset codes could not be cleared:", clearError.message);
    lastRequestByClient.delete(key);
    return NextResponse.json(
      { error: "The reset code could not be sent right now. Try again in a few minutes." },
      { status: 503 }
    );
  }

  const { data: inserted, error: insertError } = await supabase
    .from("admin_password_reset_codes")
    .insert({ code_hash: hashCode(code), expires_at: expiresAt })
    .select("id")
    .single();
  if (insertError || !inserted) {
    console.error("Reset code could not be saved:", insertError?.message);
    lastRequestByClient.delete(key);
    return NextResponse.json(
      { error: "The reset code could not be sent right now. Try again in a few minutes." },
      { status: 503 }
    );
  }

  let sent = false;
  try {
    sent = await sendResetCodeEmail(getResetEmail(), code);
  } catch (error) {
    console.error(
      "Password reset email failed:",
      error instanceof Error ? error.message : "unknown email error"
    );
  }
  if (!sent) {
    await supabase.from("admin_password_reset_codes").delete().eq("id", inserted.id);
    lastRequestByClient.delete(key);
    return NextResponse.json(
      { error: "The reset code could not be sent right now. Try again in a few minutes." },
      { status: 503 }
    );
  }

  const response = NextResponse.json({ ok: true, cooldown: COOLDOWN_SECONDS });
  response.cookies.set(COOLDOWN_COOKIE, "1", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/api/auth",
    maxAge: COOLDOWN_SECONDS
  });
  return response;
}
