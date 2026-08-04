import { NextResponse } from "next/server";

import { requireUser } from "@/lib/auth/require-user";
import { startEvaluation } from "@/lib/questionnaire-engine";

export async function GET() {
  const auth = await requireUser();
  if ("error" in auth) return auth.error;

  const { data, error } = await auth.supabase
    .from("biomagnetic_evaluations")
    .select(
      "id, status, questionnaire_id, kb_version, started_at, completed_at, metadata"
    )
    .eq("user_id", auth.user.id)
    .order("created_at", { ascending: false })
    .limit(20);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data: data ?? [] });
}

export async function POST() {
  const auth = await requireUser();
  if ("error" in auth) return auth.error;

  try {
    const result = await startEvaluation(auth.supabase, auth.user.id);
    return NextResponse.json({ data: result });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
