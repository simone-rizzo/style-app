"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const SEX_OPTIONS = [
  { value: "female", label: "Donna" },
  { value: "male", label: "Uomo" },
  { value: "other", label: "Altro" },
];

export default function OnboardingForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [sex, setSex] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, age: Number(age), sex }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Errore");
      }
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Errore");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="block text-sm text-muted mb-2">Nome</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Il tuo nome"
          required
          minLength={2}
          className="w-full bg-surface-2 border border-border rounded-lg px-4 py-3 text-foreground placeholder:text-muted/60 focus:outline-none focus:border-gold transition"
        />
      </div>

      <div>
        <label className="block text-sm text-muted mb-2">Età</label>
        <input
          type="number"
          value={age}
          onChange={(e) => setAge(e.target.value)}
          placeholder="Es. 28"
          required
          min={5}
          max={120}
          className="w-full bg-surface-2 border border-border rounded-lg px-4 py-3 text-foreground placeholder:text-muted/60 focus:outline-none focus:border-gold transition"
        />
      </div>

      <div>
        <label className="block text-sm text-muted mb-2">Sesso</label>
        <div className="grid grid-cols-3 gap-2">
          {SEX_OPTIONS.map((o) => (
            <button
              type="button"
              key={o.value}
              onClick={() => setSex(o.value)}
              className={`py-3 rounded-lg border text-sm transition ${
                sex === o.value
                  ? "border-gold bg-surface-2 text-foreground"
                  : "border-border text-muted hover:border-gold/50"
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="text-red-400 text-sm">{error}</p>}

      <button
        type="submit"
        disabled={loading || !name || !age || !sex}
        className="btn-gold w-full py-3.5 rounded-lg"
      >
        {loading ? "Salvataggio..." : "Entra nello studio"}
      </button>
    </form>
  );
}
