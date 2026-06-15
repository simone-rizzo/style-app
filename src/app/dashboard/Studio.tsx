"use client";

import { useRef, useState } from "react";
import Image from "next/image";

type AnalysisMeta = {
  key: string;
  label: string;
  description: string;
};

// Mirror of src/lib/prompts.ts (client-safe metadata only)
const ANALYSES: AnalysisMeta[] = [
  { key: "full_report", label: "Full Report", description: "Tutto in un'unica board: colori, stagione, palette, capelli, outfit e accessori." },
  { key: "color_analysis", label: "Analisi Cromatica", description: "Sottotono, profilo stagionale e palette: colori migliori e da evitare." },
  { key: "hairstyle", label: "Tagli di Capelli", description: "5 tagli realistici con punteggio di compatibilità e il best match." },
  { key: "outfit", label: "Outfit", description: "5 outfit completi e indossabili pensati per i tuoi colori." },
  { key: "accessories", label: "Accessori", description: "Metalli, occhiali, collane, orologi e borse più adatti a te." },
  { key: "before_after", label: "Before / After", description: "Trasformazione realistica: look attuale vs. look consigliato." },
];

type HistoryItem = {
  id: string;
  analysis_type: string;
  image_url: string;
  created_at: string;
};

const LOADING_STEPS = [
  "Analisi del sottotono della pelle…",
  "Calcolo del profilo stagionale…",
  "Selezione della palette ideale…",
  "Generazione della board di stile…",
  "Rifinitura editoriale…",
];

export default function Studio({
  sex,
  initialHistory,
}: {
  sex: string;
  initialHistory: HistoryItem[];
}) {
  void sex; // sex is applied server-side when building the prompt
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [selected, setSelected] = useState<string>("full_report");
  const [loading, setLoading] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [result, setResult] = useState<{ imageUrl: string; label: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>(initialHistory);

  function onPickFile(f: File | null) {
    setError(null);
    setResult(null);
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      setError("Carica un file immagine.");
      return;
    }
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }

  async function generate() {
    if (!file) {
      setError("Carica prima una foto del tuo volto.");
      return;
    }
    setError(null);
    setResult(null);
    setLoading(true);

    // rotate loading messages
    setStepIdx(0);
    const interval = setInterval(() => {
      setStepIdx((i) => (i + 1) % LOADING_STEPS.length);
    }, 4000);

    try {
      const fd = new FormData();
      fd.append("image", file);
      fd.append("analysisType", selected);

      const res = await fetch("/api/generate", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Errore nella generazione");

      setResult({ imageUrl: data.imageUrl, label: data.label });
      setHistory((h) => [
        {
          id: crypto.randomUUID(),
          analysis_type: data.analysisType,
          image_url: data.imageUrl,
          created_at: new Date().toISOString(),
        },
        ...h,
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Errore");
    } finally {
      clearInterval(interval);
      setLoading(false);
    }
  }

  const selectedMeta = ANALYSES.find((a) => a.key === selected);

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      <h1 className="font-display text-4xl mb-2">Il tuo studio</h1>
      <p className="text-muted mb-10">
        Carica una foto, scegli l&apos;analisi e lascia che l&apos;AI crei la tua board di stile.
      </p>

      <div className="grid lg:grid-cols-[360px_1fr] gap-8 items-start">
        {/* LEFT: upload + controls */}
        <div className="space-y-6">
          {/* Upload */}
          <div className="card p-5">
            <h2 className="text-sm uppercase tracking-wider text-muted mb-3">
              1 · La tua foto
            </h2>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => onPickFile(e.target.files?.[0] ?? null)}
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full aspect-[3/4] rounded-xl border-2 border-dashed border-border hover:border-gold/60 transition flex items-center justify-center overflow-hidden bg-surface-2"
            >
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={preview} alt="Anteprima" className="w-full h-full object-cover" />
              ) : (
                <span className="text-muted text-sm px-6 text-center">
                  Clicca per caricare un ritratto frontale
                </span>
              )}
            </button>
            {preview && (
              <button
                onClick={() => fileInputRef.current?.click()}
                className="text-gold text-sm mt-3 hover:underline"
              >
                Cambia foto
              </button>
            )}
          </div>

          {/* Generate */}
          <div className="card p-5">
            <h2 className="text-sm uppercase tracking-wider text-muted mb-3">
              3 · Genera
            </h2>
            {selectedMeta && (
              <p className="text-sm text-muted mb-4">
                Stai per generare:{" "}
                <span className="text-foreground">{selectedMeta.label}</span>
              </p>
            )}
            <button
              onClick={generate}
              disabled={loading || !file}
              className="btn-gold w-full py-3.5 rounded-lg"
            >
              {loading ? "Generazione in corso…" : "Genera la mia board"}
            </button>
            {error && <p className="text-red-400 text-sm mt-3">{error}</p>}
          </div>
        </div>

        {/* RIGHT: analysis selection + result */}
        <div className="space-y-8">
          <div>
            <h2 className="text-sm uppercase tracking-wider text-muted mb-3">
              2 · Scegli l&apos;analisi
            </h2>
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">
              {ANALYSES.map((a) => (
                <button
                  key={a.key}
                  onClick={() => setSelected(a.key)}
                  className={`text-left p-4 rounded-xl border transition ${
                    selected === a.key
                      ? "border-gold bg-surface-2"
                      : "border-border bg-surface hover:border-gold/40"
                  }`}
                >
                  <div className="font-display text-lg mb-1">{a.label}</div>
                  <div className="text-muted text-xs leading-relaxed">
                    {a.description}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Result / loading */}
          <div>
            <h2 className="text-sm uppercase tracking-wider text-muted mb-3">
              Risultato
            </h2>

            {loading && (
              <div className="card p-6">
                <div className="shimmer rounded-xl w-full aspect-[3/4] mb-4" />
                <p className="text-center text-gold text-sm animate-pulse">
                  {LOADING_STEPS[stepIdx]}
                </p>
              </div>
            )}

            {!loading && result && (
              <div className="card p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-display text-xl">{result.label}</span>
                  <a
                    href={result.imageUrl}
                    download
                    target="_blank"
                    rel="noreferrer"
                    className="btn-gold px-4 py-2 rounded-full text-sm"
                  >
                    Scarica
                  </a>
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={result.imageUrl}
                  alt={result.label}
                  className="w-full rounded-xl"
                />
              </div>
            )}

            {!loading && !result && (
              <div className="card p-10 text-center text-muted text-sm">
                La tua board apparirà qui.
              </div>
            )}
          </div>

          {/* History */}
          {history.length > 0 && (
            <div>
              <h2 className="text-sm uppercase tracking-wider text-muted mb-3">
                Le tue board precedenti
              </h2>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                {history.map((h) => (
                  <a
                    key={h.id}
                    href={h.image_url}
                    target="_blank"
                    rel="noreferrer"
                    className="card overflow-hidden block hover:border-gold/50 transition"
                  >
                    <Image
                      src={h.image_url}
                      alt={h.analysis_type}
                      width={300}
                      height={400}
                      className="w-full h-32 object-cover"
                      unoptimized
                    />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
