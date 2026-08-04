import { redirect } from "next/navigation";

import { EvaluationStartPage } from "@/components/evaluation/evaluation-start";
import { createClient } from "@/lib/supabase/server";

export default async function BiomagneticStartPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return <EvaluationStartPage />;
}
