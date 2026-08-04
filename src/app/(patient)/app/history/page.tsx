import { redirect } from "next/navigation";

import { HistoryView } from "@/components/patient/history-view";
import { getPatientWellnessSnapshot } from "@/lib/patient/wellness-data";
import { createClient } from "@/lib/supabase/server";

export default async function PatientHistoryPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const snapshot = await getPatientWellnessSnapshot(user.id);

  return <HistoryView evaluations={snapshot.evaluations} />;
}
