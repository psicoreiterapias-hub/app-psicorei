"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";

import { MARKETING_ROUTES } from "@/config/routes";
import { Button, Surface, Text } from "@/design-system";
import { createClient } from "@/lib/supabase/client";

export function RegisterForm() {
  const t = useTranslations();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    startTransition(async () => {
      const supabase = createClient();
      const { error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
        },
      });

      if (signUpError) {
        setError(signUpError.message);
        return;
      }

      router.push("/onboarding");
      router.refresh();
    });
  }

  return (
    <Surface elevation={2} padding="lg" className="w-full space-y-[var(--ps-space-6)]">
      <div className="space-y-[var(--ps-space-2)] text-center">
        <Text variant="title">{t("auth.register.title")}</Text>
        <Text variant="body-sm" color="muted">
          {t("auth.register.subtitle")}
        </Text>
      </div>

      <form onSubmit={handleSubmit} className="space-y-[var(--ps-space-4)]">
        <label className="block space-y-1">
          <Text variant="body-sm">{t("auth.register.fullName")}</Text>
          <input
            type="text"
            required
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            className="w-full rounded-[var(--ps-radius-md)] border border-[color:var(--ps-semantic-border-default)] px-[var(--ps-space-3)] py-[var(--ps-space-2)]"
          />
        </label>
        <label className="block space-y-1">
          <Text variant="body-sm">{t("auth.register.email")}</Text>
          <input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="w-full rounded-[var(--ps-radius-md)] border border-[color:var(--ps-semantic-border-default)] px-[var(--ps-space-3)] py-[var(--ps-space-2)]"
          />
        </label>
        <label className="block space-y-1">
          <Text variant="body-sm">{t("auth.register.password")}</Text>
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="w-full rounded-[var(--ps-radius-md)] border border-[color:var(--ps-semantic-border-default)] px-[var(--ps-space-3)] py-[var(--ps-space-2)]"
          />
        </label>

        {error ? (
          <Text variant="body-sm" color="error">
            {error}
          </Text>
        ) : null}

        <Text variant="helper" color="muted">
          {t("compliance.disclaimer.registration")}
        </Text>

        <Button type="submit" className="w-full" loading={isPending}>
          {t("auth.register.submit")}
        </Button>
      </form>

      <Text variant="body-sm" color="muted" className="text-center">
        {t("auth.register.hasAccount")}{" "}
        <Link
          href={MARKETING_ROUTES.login}
          className="text-[color:var(--ps-semantic-action-primary)] underline"
        >
          {t("auth.register.loginLink")}
        </Link>
      </Text>
    </Surface>
  );
}
