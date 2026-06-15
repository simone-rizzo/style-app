import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { getProfile } from "@/lib/profile";
import { getSupabaseAdmin } from "@/lib/supabase";
import Studio from "./Studio";

export default async function DashboardPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const profile = await getProfile(userId);
  if (!profile) redirect("/onboarding");

  const sb = getSupabaseAdmin();
  const { data: history } = await sb
    .from("generations")
    .select("id, analysis_type, image_url:board_url, created_at")
    .eq("clerk_user_id", userId)
    .order("created_at", { ascending: false })
    .limit(12);

  return (
    <main className="bg-atelier min-h-screen">
      <header className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between border-b border-border">
        <Link href="/" className="font-display text-2xl gold-text">
          Atelier
        </Link>
        <div className="flex items-center gap-4">
          <span className="text-muted text-sm hidden sm:block">
            Ciao, <span className="text-foreground">{profile.name}</span>
          </span>
          <UserButton />
        </div>
      </header>

      <Studio
        sex={profile.sex}
        initialHistory={(history ?? []) as never[]}
      />
    </main>
  );
}
