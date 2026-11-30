"use client";

import { createBrowserClient } from "@supabase/ssr";
import { SCHEMA, SUPABASE_ANON_KEY, SUPABASE_URL } from "./env";

let client: ReturnType<typeof make> | null = null;

function make() {
  return createBrowserClient(SUPABASE_URL, SUPABASE_ANON_KEY, { db: { schema: SCHEMA } });
}

/** Browser client (one per tab), already pointed at the travel_advisor_clone schema. */
export function supabaseBrowser() {
  client ??= make();
  return client;
}
