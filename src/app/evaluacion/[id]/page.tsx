import { EvaluationWizard } from "@/components/evaluation/evaluation-wizard";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EvaluacionWizardPage({ params }: PageProps) {
  const { id } = await params;
  return <EvaluationWizard evaluationId={id} />;
}
