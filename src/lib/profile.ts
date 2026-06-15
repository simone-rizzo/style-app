import { getSupabaseAdmin } from "./supabase";
import type { Sex } from "./prompts";

export type Profile = {
  id: string;
  clerk_user_id: string;
  name: string;
  age: number;
  sex: Sex;
};

export async function getProfile(clerkUserId: string): Promise<Profile | null> {
  const sb = getSupabaseAdmin();
  const { data, error } = await sb
    .from("profiles")
    // DB column is `gender`; expose it as `sex` to the rest of the app
    .select("id, clerk_user_id, name, age, sex:gender")
    .eq("clerk_user_id", clerkUserId)
    .maybeSingle();
  if (error) throw error;
  return (data as Profile) ?? null;
}
