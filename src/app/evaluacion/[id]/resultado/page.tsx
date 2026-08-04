import { EvaluationResultPage } from "@/components/evaluation/evaluation-result";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EvaluacionResultadoPage({ params }: PageProps) {
  const { id } = await params;
  return <EvaluationResultPage evaluationId={id} />;
}
