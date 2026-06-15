import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Non autenticato" }, { status: 401 });
  }

  let body: { name?: string; age?: number; sex?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Body non valido" }, { status: 400 });
  }

  const name = (body.name ?? "").trim();
  const age = Number(body.age);
  const sex = body.sex;

  if (!name || name.length < 2) {
    return NextResponse.json({ error: "Nome non valido" }, { status: 400 });
  }
  if (!Number.isFinite(age) || age < 5 || age > 120) {
    return NextResponse.json({ error: "Età non valida" }, { status: 400 });
  }
  if (!sex || !["male", "female", "other"].includes(sex)) {
    return NextResponse.json({ error: "Sesso non valido" }, { status: 400 });
  }

  const sb = getSupabaseAdmin();
  const { error } = await sb.from("profiles").upsert(
    {
      clerk_user_id: userId,
      name,
      age,
      gender: sex, // DB column is `gender`
      updated_at: new Date().toISOString(),
    },
    { onConflict: "clerk_user_id" }
  );

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
