import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import { createAdminClient } from "@/lib/supabase/admin";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  const { id } = await context.params;
  const body = await request.json();
  const admin = createAdminClient();
  const kb = admin.schema("knowledge");

  const { data, error } = await kb
    .from("kb_wellness_patterns")
    .update({
      internal_reference: body.internal_reference,
      wellness_area: body.wellness_area,
      user_description: body.user_description,
      priority_weight: body.priority_weight,
      therapist_notes: body.therapist_notes,
    })
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ data });
}
