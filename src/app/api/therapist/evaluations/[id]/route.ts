import { NextResponse } from "next/server";

import { requireClinicalAccess } from "@/lib/auth/require-clinical";

interface RouteContext {
  params: Promise<{ id: string }>;
}

/**
 * ClinicalReport API — therapist/admin only.
 * Returns biomagnetic_results_therapist view (patterns + pairs).
 */
export async function GET(_request: Request, context: RouteContext) {
  const auth = await requireClinicalAccess();
  if ("error" in auth) return auth.error;

  const { id } = await context.params;

  const { data, error } = await auth.supabase
    .from("biomagnetic_results_therapist")
    .select("*")
    .eq("evaluation_id", id)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!data) {
    return NextResponse.json({ error: "Evaluación no encontrada" }, { status: 404 });
  }

  return NextResponse.json({ data });
}
