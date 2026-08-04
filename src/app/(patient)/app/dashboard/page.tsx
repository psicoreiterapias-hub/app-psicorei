import { redirect } from "next/navigation";

import { DashboardView } from "@/components/patient/dashboard-view";
import { getIceProfile } from "@/lib/ice/profile";
import { getPatientWellnessSnapshot } from "@/lib/patient/wellness-data";
import { createClient } from "@/lib/supabase/server";

export default async function PatientDashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const profile = await getIceProfile(user.id);
  const snapshot = await getPatientWellnessSnapshot(user.id, profile?.locale ?? "es");

  const displayName = profile?.fullName?.split(" ")[0] ?? "Psicorei";

  return (
    <DashboardView displayName={displayName} snapshot={snapshot} doshaEnabled={false} />
  );
}
