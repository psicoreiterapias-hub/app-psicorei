import { redirect } from "next/navigation";

import { PrivacySettingsView } from "@/components/patient/privacy-settings-view";
import { createClient } from "@/lib/supabase/server";

export default async function SettingsPrivacyPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return <PrivacySettingsView />;
}
