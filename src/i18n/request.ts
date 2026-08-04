import { cookies, headers } from "next/headers";
import { getRequestConfig } from "next-intl/server";

import { defaultLocale, isAppLocale, LOCALE_COOKIE } from "./config";

function resolveLocaleFromAcceptLanguage(acceptLanguage: string | null): string {
  if (!acceptLanguage) return defaultLocale;

  const preferred = acceptLanguage
    .split(",")
    .map((part) => part.trim().split(";")[0]?.toLowerCase())
    .find(Boolean);

  if (!preferred) return defaultLocale;
  if (isAppLocale(preferred)) return preferred;
  if (preferred.startsWith("en")) return "en";
  if (preferred.startsWith("es")) return "es";

  return defaultLocale;
}

export default getRequestConfig(async () => {
  const cookieStore = await cookies();
  const cookieLocale = cookieStore.get(LOCALE_COOKIE)?.value;
  const headerStore = await headers();
  const acceptLanguage = headerStore.get("accept-language");

  const locale =
    cookieLocale && isAppLocale(cookieLocale)
      ? cookieLocale
      : resolveLocaleFromAcceptLanguage(acceptLanguage);

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
