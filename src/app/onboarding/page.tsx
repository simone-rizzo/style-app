import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { getProfile } from "@/lib/profile";
import OnboardingForm from "./OnboardingForm";

export default async function OnboardingPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const profile = await getProfile(userId);
  if (profile) redirect("/dashboard");

  return (
    <main className="bg-atelier min-h-screen flex flex-col items-center justify-center px-6 py-16">
      <div className="card p-8 w-full max-w-md">
        <h1 className="font-display text-3xl mb-1 gold-text">Ci siamo quasi</h1>
        <p className="text-muted text-sm mb-7">
          Due informazioni e poi entri nello studio. Ci servono per
          personalizzare la tua analisi.
        </p>
        <OnboardingForm />
      </div>
    </main>
  );
}
