import { redirect } from "next/navigation";

import { BIOMagnetic_EVAL_ROUTES } from "@/config/routes";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function LegacyEvaluacionResultRedirectPage({
  params,
}: PageProps) {
  const { id } = await params;
  redirect(BIOMagnetic_EVAL_ROUTES.result(id));
}
