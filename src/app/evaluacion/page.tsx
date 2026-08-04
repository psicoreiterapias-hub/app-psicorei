import { redirect } from "next/navigation";

import { BIOMagnetic_EVAL_ROUTES } from "@/config/routes";

export default function LegacyEvaluacionRedirectPage() {
  redirect(BIOMagnetic_EVAL_ROUTES.start);
}
