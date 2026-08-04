"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useTransition } from "react";

import { Button } from "@/design-system";
import { createClient } from "@/lib/supabase/client";

export function SignOutButton() {
  const t = useTranslations();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleSignOut() {
    startTransition(async () => {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.push("/login");
      router.refresh();
    });
  }

  return (
    <Button
      type="button"
      variant="outline"
      className="w-full"
      loading={isPending}
      onClick={handleSignOut}
    >
      {t("settings.signOut")}
    </Button>
  );
}
