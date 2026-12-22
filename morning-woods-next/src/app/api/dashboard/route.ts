import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { getAuthUser } from "@/lib/supabase/auth-server";
import { loadDashboardData } from "@/lib/supabase/dashboard-server";

export const dynamic = "force-dynamic";

/** GET /api/dashboard - all dashboard rows from Supabase (service role, server only). */
export async function GET() {
  const user = await getAuthUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in is required." }, { status: 401 });
  }

  const client = getSupabaseServerClient();
  if (!client) {
    return NextResponse.json(
      { error: "Supabase is not configured. Set the env values in .env.local." },
      { status: 503 }
    );
  }
  try {
    const data = await loadDashboardData(client, { id: user.id, email: user.email || "" });
    return NextResponse.json(data);
  } catch (error) {
    console.error("Dashboard data could not be loaded.", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Dashboard data could not be loaded." },
      { status: 500 }
    );
  }
}
