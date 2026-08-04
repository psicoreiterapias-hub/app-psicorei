import { redirect } from "next/navigation";

import { TherapistShellLayout } from "@/components/layouts/therapist-shell-layout";
import { MARKETING_ROUTES } from "@/config/routes";
import { createClient } from "@/lib/supabase/server";

async function requireTherapistLayoutAccess() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(MARKETING_ROUTES.login);
  }

  const { data: roles } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .in("role", ["psicorei_admin", "therapist"]);

  if (!roles?.length) {
    redirect(MARKETING_ROUTES.home);
  }

  return user;
}

export default async function TherapistPortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireTherapistLayoutAccess();
  return <TherapistShellLayout>{children}</TherapistShellLayout>;
}
