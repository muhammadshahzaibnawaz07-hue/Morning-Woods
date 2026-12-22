import { NextResponse } from "next/server";
import { createSupabaseAuthServerClient } from "@/lib/supabase/auth-server";

export const dynamic = "force-dynamic";

/** POST /api/auth/logout - sign out and clear the session cookie. */
export async function POST() {
  try {
    const supabase = await createSupabaseAuthServerClient();
    if (supabase) await supabase.auth.signOut();
  } catch (error) {
    console.error("Sign out failed.", error);
  }
  return NextResponse.json({ ok: true });
}
