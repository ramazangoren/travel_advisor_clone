import "server-only";
import { cache } from "react";
import { supabaseServer } from "./supabase/server";
import { isSupabaseConfigured } from "./supabase/env";

/** Signed-in user and whether they're an admin of THIS app. Cached per request. */
export const getSession = cache(async () => {
  const supabase = await supabaseServer();
  if (!isSupabaseConfigured) return { supabase, user: null, isAdmin: false } as const;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, isAdmin: false } as const;
  const { data } = await supabase.rpc("is_admin");
  return { supabase, user, isAdmin: data === true } as const;
});

export function displayName(user: { email?: string; user_metadata?: { full_name?: string } }) {
  return user.user_metadata?.full_name || user.email?.split("@")[0] || "Traveller";
}

export function safeNext(next: string | null | undefined, fallback = "/") {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : fallback;
}
