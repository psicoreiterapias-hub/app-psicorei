import { NextResponse } from "next/server";

import { requireUser } from "@/lib/auth/require-user";
import { loadActiveQuestionnaire } from "@/lib/questionnaire-engine";

export async function GET() {
  const auth = await requireUser();
  if ("error" in auth) return auth.error;

  try {
    const questionnaire = await loadActiveQuestionnaire(auth.supabase);
    if (!questionnaire) {
      return NextResponse.json(
        { error: "No hay cuestionario activo" },
        { status: 404 }
      );
    }
    return NextResponse.json({ data: questionnaire });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
