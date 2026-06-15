import Link from "next/link";
import Image from "next/image";
import { auth } from "@clerk/nextjs/server";

export default async function LandingPage() {
  const { userId } = await auth();
  const signedIn = Boolean(userId);
  return (
    <main className="bg-atelier min-h-screen">
      {/* Nav */}
      <header className="max-w-6xl mx-auto px-6 py-6 flex items-center justify-between">
        <span className="font-display text-2xl tracking-wide gold-text">Atelier</span>
        <nav className="flex items-center gap-3 text-sm">
          {signedIn ? (
            <Link href="/dashboard" className="btn-gold px-4 py-2 rounded-full text-sm">
              Vai allo studio
            </Link>
          ) : (
            <>
              <Link href="/sign-in" className="text-muted hover:text-foreground transition">
                Accedi
              </Link>
              <Link
                href="/sign-up"
                className="btn-gold px-4 py-2 rounded-full text-sm"
              >
                Inizia ora
              </Link>
            </>
          )}
        </nav>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-12 pb-20 grid lg:grid-cols-2 gap-12 items-center">
        <div>
          <p className="text-gold text-sm tracking-[0.3em] uppercase mb-5">
            Personal Stylist AI
          </p>
          <h1 className="font-display text-5xl md:text-6xl leading-tight mb-6">
            Il tuo <span className="gold-text">stile perfetto</span>, da una
            sola foto.
          </h1>
          <p className="text-muted text-lg leading-relaxed mb-8 max-w-lg">
            Carica un ritratto e ricevi la tua analisi cromatica completa: i
            colori che ti valorizzano e quelli da evitare, i tagli di capelli
            ideali e gli outfit migliori per te. Tutto generato dall&apos;AI in
            pochi secondi.
          </p>
          <div className="flex items-center gap-4">
            {signedIn ? (
              <Link href="/dashboard" className="btn-gold px-7 py-3.5 rounded-full">
                Apri il tuo studio
              </Link>
            ) : (
              <Link href="/sign-up" className="btn-gold px-7 py-3.5 rounded-full">
                Crea la tua board gratis
              </Link>
            )}
            <span className="text-muted text-sm">Nessuna carta richiesta</span>
          </div>

          <div className="flex items-center gap-8 mt-12">
            <Stat value="6" label="Analisi di stile" />
            <Stat value="GPT-Image-2" label="Modello AI" />
            <Stat value="~30s" label="Per board" />
          </div>
        </div>

        {/* Visual: before -> after */}
        <div className="relative">
          <div className="card overflow-hidden p-3 rotate-2 shadow-2xl max-w-md ml-auto">
            <Image
              src="/landing/risultato.png"
              alt="Esempio di board di analisi cromatica"
              width={900}
              height={1600}
              className="rounded-lg w-full h-auto"
              priority
            />
          </div>
          <div className="card overflow-hidden p-2 -rotate-6 absolute -left-2 bottom-6 w-40 shadow-2xl hidden md:block">
            <Image
              src="/landing/volto.png"
              alt="Foto di partenza"
              width={400}
              height={500}
              className="rounded-md w-full h-auto"
            />
            <p className="text-center text-xs text-muted py-1">La tua foto</p>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-6xl mx-auto px-6 py-16 border-t border-border">
        <h2 className="font-display text-3xl text-center mb-12">
          Come funziona
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          <Step
            n="01"
            title="Carica il tuo volto"
            text="Una foto frontale ben illuminata. Restiamo fedeli alla tua identità: non alteriamo i tuoi lineamenti."
          />
          <Step
            n="02"
            title="Scegli l'analisi"
            text="Report completo, analisi cromatica, tagli di capelli, outfit, accessori o before/after."
          />
          <Step
            n="03"
            title="Ricevi la tua board"
            text="Una infografica in stile editoriale di lusso, pronta da salvare e condividere."
          />
        </div>
      </section>

      {/* Feature cards */}
      <section className="max-w-6xl mx-auto px-6 pb-20 grid md:grid-cols-3 gap-6">
        <Feature title="Colori" text="Sottotono, profilo stagionale e palette: i colori migliori e quelli da evitare." />
        <Feature title="Capelli" text="5 tagli realistici con punteggio di compatibilità e il tuo best match." />
        <Feature title="Outfit" text="Look completi e indossabili pensati per la tua fisicità e i tuoi colori." />
      </section>

      {/* CTA */}
      <section className="max-w-3xl mx-auto px-6 pb-28 text-center">
        <h2 className="font-display text-4xl mb-5">
          Pronto a scoprire il tuo stile?
        </h2>
        <p className="text-muted mb-8">Bastano una foto e trenta secondi.</p>
        {signedIn ? (
          <Link href="/dashboard" className="btn-gold px-8 py-4 rounded-full text-lg">
            Vai allo studio
          </Link>
        ) : (
          <Link href="/sign-up" className="btn-gold px-8 py-4 rounded-full text-lg">
            Inizia gratis
          </Link>
        )}
      </section>

      <footer className="border-t border-border py-8 text-center text-muted text-sm">
        <span className="font-display gold-text text-lg">Atelier</span> · Personal Stylist AI
      </footer>
    </main>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <div className="font-display text-2xl text-foreground">{value}</div>
      <div className="text-muted text-xs uppercase tracking-wider">{label}</div>
    </div>
  );
}

function Step({ n, title, text }: { n: string; title: string; text: string }) {
  return (
    <div className="card p-7">
      <div className="gold-text font-display text-4xl mb-3">{n}</div>
      <h3 className="text-xl mb-2">{title}</h3>
      <p className="text-muted text-sm leading-relaxed">{text}</p>
    </div>
  );
}

function Feature({ title, text }: { title: string; text: string }) {
  return (
    <div className="card p-7">
      <h3 className="font-display text-2xl gold-text mb-2">{title}</h3>
      <p className="text-muted text-sm leading-relaxed">{text}</p>
    </div>
  );
}
