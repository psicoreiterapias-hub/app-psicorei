import { redirect } from "next/navigation";

import { EvaluationWizard } from "@/components/evaluation/evaluation-wizard";
import { createClient } from "@/lib/supabase/server";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function BiomagneticWizardPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return <EvaluationWizard evaluationId={id} />;
}
