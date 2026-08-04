import { NextResponse } from "next/server";

import { requireUser } from "@/lib/auth/require-user";
import type { QuestionResponseValue } from "@/lib/questionnaire-engine";
import { saveResponses } from "@/lib/questionnaire-engine";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PUT(request: Request, context: RouteContext) {
  const auth = await requireUser();
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const body = await request.json();

  const responses = body.responses as {
    question_id: string;
    symptom_id: string;
    value: QuestionResponseValue;
  }[];

  if (!Array.isArray(responses) || responses.length === 0) {
    return NextResponse.json({ error: "responses requerido" }, { status: 400 });
  }

  try {
    await saveResponses(auth.supabase, id, auth.user.id, responses);
    return NextResponse.json({ data: { saved: responses.length } });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
