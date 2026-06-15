import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import OpenAI, { toFile } from "openai";
import { getProfile } from "@/lib/profile";
import { getSupabaseAdmin, BOARDS_BUCKET } from "@/lib/supabase";
import {
  ANALYSES,
  buildPrompt,
  type AnalysisKey,
} from "@/lib/prompts";

export const runtime = "nodejs";
export const maxDuration = 300; // gpt-image-2 can take a while

// Output size per analysis (portrait boards vs landscape comparisons)
const SIZE_BY_ANALYSIS: Record<AnalysisKey, "1024x1024" | "1024x1536" | "1536x1024"> = {
  full_report: "1024x1536",
  color_analysis: "1024x1536",
  hairstyle: "1536x1024",
  outfit: "1536x1024",
  accessories: "1024x1024",
  before_after: "1536x1024",
};

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Non autenticato" }, { status: 401 });
  }

  const profile = await getProfile(userId);
  if (!profile) {
    return NextResponse.json(
      { error: "Profilo mancante", needsOnboarding: true },
      { status: 403 }
    );
  }

  const form = await req.formData();
  const file = form.get("image");
  const analysisType = String(form.get("analysisType") ?? "");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Immagine mancante" }, { status: 400 });
  }
  if (!(analysisType in ANALYSES)) {
    return NextResponse.json({ error: "Tipo di analisi non valido" }, { status: 400 });
  }
  if (file.size > 12 * 1024 * 1024) {
    return NextResponse.json({ error: "Immagine troppo grande (max 12MB)" }, { status: 400 });
  }

  const key = analysisType as AnalysisKey;
  const prompt = buildPrompt(key, profile.sex);

  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  let b64: string | undefined;
  try {
    const arrayBuffer = await file.arrayBuffer();
    const imageFile = await toFile(Buffer.from(arrayBuffer), "portrait.png", {
      type: file.type || "image/png",
    });

    const result = await openai.images.edit({
      model: "gpt-image-2",
      image: imageFile,
      prompt,
      size: SIZE_BY_ANALYSIS[key],
      quality: "high",
    });

    b64 = result.data?.[0]?.b64_json;
  } catch (err) {
    console.error("OpenAI error:", err);
    const message =
      err instanceof Error ? err.message : "Errore nella generazione";
    return NextResponse.json({ error: message }, { status: 502 });
  }

  if (!b64) {
    return NextResponse.json(
      { error: "Nessuna immagine generata" },
      { status: 502 }
    );
  }

  // Upload to Supabase Storage
  const sb = getSupabaseAdmin();
  const bytes = Buffer.from(b64, "base64");
  const path = `${userId}/${key}-${Date.now()}.png`;

  const { error: uploadError } = await sb.storage
    .from(BOARDS_BUCKET)
    .upload(path, bytes, { contentType: "image/png", upsert: true });

  if (uploadError) {
    console.error("Upload error:", uploadError);
    return NextResponse.json({ error: uploadError.message }, { status: 500 });
  }

  const { data: pub } = sb.storage.from(BOARDS_BUCKET).getPublicUrl(path);
  const imageUrl = pub.publicUrl;

  // Persist the generation record (DB columns: board_url, storage_path)
  await sb.from("generations").insert({
    clerk_user_id: userId,
    analysis_type: key,
    board_url: imageUrl,
    storage_path: path,
  });

  return NextResponse.json({
    imageUrl,
    analysisType: key,
    label: ANALYSES[key].label,
  });
}
