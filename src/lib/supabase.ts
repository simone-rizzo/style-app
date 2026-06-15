import { createClient } from "@supabase/supabase-js";

// Server-side Supabase client using the secret key.
// Used in API routes only — never import this from client components.
export function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) {
    throw new Error("Missing Supabase env vars");
  }
  return createClient(url, key, {
    auth: { persistSession: false },
  });
}

export const BOARDS_BUCKET = "boards";
