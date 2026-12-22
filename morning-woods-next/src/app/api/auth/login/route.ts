import { NextResponse } from "next/server";
import { createSupabaseAuthServerClient } from "@/lib/supabase/auth-server";

export const dynamic = "force-dynamic";

/** POST /api/auth/login - sign in with email and password, then set the session cookie. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = body && typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = body && typeof body.password === "string" ? body.password : "";

  if (!email || !password) {
    return NextResponse.json({ error: "Enter your email and password." }, { status: 400 });
  }

  const supabase = await createSupabaseAuthServerClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured. Set the env values in .env.local." },
      { status: 503 }
    );
  }

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    return NextResponse.json({ error: "Email or password is not correct." }, { status: 401 });
  }

  return NextResponse.json({ ok: true });
}
