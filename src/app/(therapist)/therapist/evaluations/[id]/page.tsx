import { notFound } from "next/navigation";

import { ClinicalReportView } from "@/components/therapist/clinical-report-view";
import { getClinicalEvaluationReport } from "@/lib/therapist/clinical-data";
import { getIceProfile } from "@/lib/ice/profile";
import { createClient } from "@/lib/supabase/server";

export default async function TherapistEvaluationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const report = await getClinicalEvaluationReport(supabase, id);

  if (!report) {
    notFound();
  }

  const profile = user ? await getIceProfile(user.id) : null;
  const locale = profile?.preferredLocale ?? profile?.locale ?? "es";

  return <ClinicalReportView report={report} locale={locale} />;
}
