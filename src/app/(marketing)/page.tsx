import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { MARKETING_ROUTES, PATIENT_ROUTES } from "@/config/routes";
import { Button, Container, Text } from "@/design-system";

export default async function MarketingHomePage() {
  const t = await getTranslations();

  return (
    <div className="min-h-[100dvh] bg-[color:var(--ps-semantic-background-default)]">
      <Container
        size="lg"
        className="flex flex-col gap-[var(--ps-space-10)] py-[var(--ps-space-12)]"
      >
        <header className="flex flex-col gap-[var(--ps-space-4)] md:max-w-2xl">
          <Text variant="overline" color="muted">
            {t("landing.eyebrow")}
          </Text>
          <Text variant="display-sm">{t("landing.hero.title")}</Text>
          <Text variant="body-lg" color="muted">
            {t("landing.hero.subtitle")}
          </Text>
          <div className="flex flex-col gap-[var(--ps-space-3)] sm:flex-row">
            <Button asChild size="lg">
              <Link href={MARKETING_ROUTES.register}>
                {t("landing.hero.ctaPrimary")}
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href={MARKETING_ROUTES.login}>
                {t("landing.hero.ctaSecondary")}
              </Link>
            </Button>
          </div>
          <Text variant="helper" color="muted">
            {t("compliance.disclaimer.core")}
          </Text>
        </header>

        <section className="grid gap-[var(--ps-space-4)] md:grid-cols-3">
          <article className="rounded-[var(--ps-radius-lg)] border border-[color:var(--ps-semantic-border-default)] p-[var(--ps-space-6)]">
            <Text variant="subtitle">{t("landing.features.1.title")}</Text>
            <Text variant="body-sm" color="muted" className="mt-2">
              {t("landing.features.1.body")}
            </Text>
          </article>
          <article className="rounded-[var(--ps-radius-lg)] border border-[color:var(--ps-semantic-border-default)] p-[var(--ps-space-6)]">
            <Text variant="subtitle">{t("landing.features.2.title")}</Text>
            <Text variant="body-sm" color="muted" className="mt-2">
              {t("landing.features.2.body")}
            </Text>
          </article>
          <article className="rounded-[var(--ps-radius-lg)] border border-[color:var(--ps-semantic-border-default)] p-[var(--ps-space-6)]">
            <Text variant="subtitle">{t("landing.features.3.title")}</Text>
            <Text variant="body-sm" color="muted" className="mt-2">
              {t("landing.features.3.body")}
            </Text>
          </article>
        </section>

        <footer className="border-t border-[color:var(--ps-semantic-border-default)] pt-[var(--ps-space-6)]">
          <Text variant="helper" color="muted">
            {t("landing.footer")}{" "}
            <Link href={PATIENT_ROUTES.dashboard} className="underline">
              {t("landing.footerAppLink")}
            </Link>
          </Text>
        </footer>
      </Container>
    </div>
  );
}
