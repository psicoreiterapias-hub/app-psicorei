import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

export interface ClinicalUser {
  id: string;
  email: string;
}

export async function requireClinicalAccess(): Promise<
  | { user: ClinicalUser; supabase: Awaited<ReturnType<typeof createClient>> }
  | {
      error: NextResponse;
    }
> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      error: NextResponse.json({ error: "No autenticado" }, { status: 401 }),
    };
  }

  const { data: roles, error: roleError } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .in("role", ["psicorei_admin", "therapist"]);

  if (roleError || !roles?.length) {
    return {
      error: NextResponse.json({ error: "Acceso denegado" }, { status: 403 }),
    };
  }

  return {
    user: {
      id: user.id,
      email: user.email ?? "",
    },
    supabase,
  };
}
