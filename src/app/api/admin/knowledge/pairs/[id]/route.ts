import { NextResponse } from "next/server";

import { requireAdmin } from "@/lib/auth/require-admin";
import { createAdminClient } from "@/lib/supabase/admin";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const body = await request.json();
  const admin = createAdminClient();

  const { data, error } = await admin
    .from("kb_biomagnetic_pairs")
    .update({
      pair_code: body.pair_code,
      point_a: body.point_a,
      point_b: body.point_b,
      duration_minutes: body.duration_minutes,
      observations: body.observations,
      therapist_recommendations: body.therapist_recommendations,
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data });
}
