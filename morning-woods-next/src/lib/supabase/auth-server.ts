import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/**
 * Supabase Auth client for Server Components, Route Handlers and Server Actions.
 * It stores the signed-in session in HttpOnly cookies.
 * Returns null when the Supabase env values are missing.
 */
export async function createSupabaseAuthServerClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return null;
  const cookieStore = await cookies();

  return createServerClient(url, anonKey, {
    cookieOptions: { httpOnly: true },
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch (error) {
          // Server Components cannot set cookies. Middleware refreshes the session.
          console.error("Supabase session cookie could not be set.", error);
        }
      }
    }
  });
}

/** Return the signed-in Supabase user, or null when there is no valid session. */
export async function getAuthUser() {
  try {
    const supabase = await createSupabaseAuthServerClient();
    if (!supabase) return null;
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) return null;
    return data.user;
  } catch (error) {
    console.error("The signed-in user could not be checked.", error);
    return null;
  }
}
