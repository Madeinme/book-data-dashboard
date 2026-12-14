import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";
import { getSupabaseEnv } from "./env";

/**
 * Cookie-less Supabase client for public, RLS-protected reads on the server.
 *
 * Supabase's cookie-based `createServerClient` (@supabase/ssr) is for per-user auth
 * sessions. This dashboard has no login and reads data that RLS exposes to `anon`,
 * so a client without cookies is enough — and it is required inside Next.js
 * `'use cache'` scopes, which cannot call `cookies()`.
 *
 * If user login is added later, add lib/supabase/server.ts + client.ts + proxy.ts
 * following https://supabase.com/docs/guides/auth/server-side/creating-a-client
 */
export function createPublicClient() {
  const { url, publishableKey } = getSupabaseEnv();

  return createClient<Database>(url, publishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
