import { NextResponse } from "next/server";

import { requireUser } from "@/lib/auth/require-user";
import { completeEvaluation } from "@/lib/questionnaire-engine";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(_request: Request, context: RouteContext) {
  const auth = await requireUser();
  if ("error" in auth) return auth.error;

  const { id } = await context.params;

  try {
    const output = await completeEvaluation(auth.supabase, id, auth.user.id);
    return NextResponse.json({ data: output });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
