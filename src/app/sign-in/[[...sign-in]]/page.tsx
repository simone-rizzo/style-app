import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <main className="bg-atelier min-h-screen flex flex-col items-center justify-center px-6 py-16">
      <h1 className="font-display text-3xl mb-2 gold-text">Atelier</h1>
      <p className="text-muted mb-8 text-sm">Bentornato. Accedi al tuo studio.</p>
      <SignIn
        appearance={{
          variables: {
            colorPrimary: "#c9a35a",
            colorBackground: "#16140f",
          },
        }}
      />
    </main>
  );
}
