import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

export interface AuthUser {
  id: string;
  email: string;
}

export async function requireUser(): Promise<
  | { user: AuthUser; supabase: Awaited<ReturnType<typeof createClient>> }
  | { error: NextResponse }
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

  return {
    user: { id: user.id, email: user.email ?? "" },
    supabase,
  };
}
