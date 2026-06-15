# Atelier — AI Personal Stylist

Webapp Next.js 15 che, da una foto del volto, genera con **GPT-Image-2** una board
di stile: analisi cromatica, profilo stagionale, palette, tagli di capelli, outfit,
accessori e before/after.

## Stack
- **Next.js 15** (App Router, TypeScript, Tailwind v4)
- **Clerk** — autenticazione
- **Supabase** — database (profili + generazioni) e storage delle board
- **OpenAI GPT-Image-2** — generazione immagini via `images.edit` (endpoint `/v1/images/edits`)

## Flusso
1. **Landing** (`/`) → CTA login.
2. **Login/Signup** Clerk (`/sign-in`, `/sign-up`).
3. **Onboarding** (`/onboarding`) → form nome / età / sesso, salvato su Supabase (`profiles`).
4. **Studio** (`/dashboard`) → upload foto, scelta tra le 6 analisi, generazione.
   - Il **sesso** del profilo seleziona automaticamente la variante uomo/donna dei prompt
     hairstyle e outfit.
   - L'immagine va direttamente a GPT-Image-2 col prompt dedicato (vedi `src/lib/prompts.ts`).
   - La board viene salvata nello storage pubblico Supabase (`boards`) e registrata in `generations`.

## Setup
```bash
npm install
# le credenziali sono già in .env.local
npm run dev
```
App su http://localhost:3000

## Database
Schema in `supabase/schema.sql` (già applicato). Tabelle: `profiles`, `generations`.
Bucket storage pubblico: `boards`.

## Note
- I prompt sono in `src/lib/prompts.ts`, derivati da `_assets/PROMPTS.md`.
- `.env.local` e `_assets/` (credenziali) sono esclusi dal versioning.
- I redirect Clerk (fallback) puntano a `/onboarding`.
