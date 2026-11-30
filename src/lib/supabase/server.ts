import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { SCHEMA, SUPABASE_ANON_KEY, SUPABASE_URL } from "./env";

/** Server client acting as the signed-in visitor, pointed at the travel_advisor_clone schema. */
export async function supabaseServer() {
  const cookieStore = await cookies();
  return createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    db: { schema: SCHEMA },
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(list) {
        try {
          list.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Server Component: proxy.ts refreshes the session instead.
        }
      },
    },
  });
}
