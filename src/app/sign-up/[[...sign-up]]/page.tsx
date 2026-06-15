import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <main className="bg-atelier min-h-screen flex flex-col items-center justify-center px-6 py-16">
      <h1 className="font-display text-3xl mb-2 gold-text">Atelier</h1>
      <p className="text-muted mb-8 text-sm">Crea il tuo account e inizia.</p>
      <SignUp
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
