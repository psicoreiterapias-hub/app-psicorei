import { createClient } from "@/lib/supabase/server";

import {
  FALLBACK_COUNTRIES,
  FALLBACK_LOCALES_BY_COUNTRY,
  FALLBACK_REGIONAL_FORMATS,
} from "./fallback-data";
import type { IceCountry, IceLocaleOption, IceRegionalFormat } from "./types";

function mapCountryRow(row: Record<string, unknown>): IceCountry {
  return {
    code: String(row.code),
    nameKey: String(row.name_key),
    defaultLocale: String(row.default_locale),
    defaultCurrency: String(row.default_currency),
    defaultTimezone: String(row.default_timezone),
    defaultUnitSystem: row.default_unit_system as IceCountry["defaultUnitSystem"],
    isActive: Boolean(row.is_active),
  };
}

export async function listActiveCountries(): Promise<IceCountry[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .schema("compliance")
    .from("countries")
    .select(
      "code, name_key, default_locale, default_currency, default_timezone, default_unit_system, is_active"
    )
    .eq("is_active", true)
    .order("code");

  if (error || !data?.length) {
    return FALLBACK_COUNTRIES.filter((country) => country.isActive);
  }

  return data.map((row) => mapCountryRow(row as Record<string, unknown>));
}

export async function getCountryByCode(code: string): Promise<IceCountry | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .schema("compliance")
    .from("countries")
    .select(
      "code, name_key, default_locale, default_currency, default_timezone, default_unit_system, is_active"
    )
    .eq("code", code)
    .maybeSingle();

  if (error || !data) {
    return FALLBACK_COUNTRIES.find((country) => country.code === code) ?? null;
  }

  return mapCountryRow(data as Record<string, unknown>);
}

export async function listLocalesForCountry(
  countryCode: string
): Promise<IceLocaleOption[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .schema("compliance")
    .from("country_locales")
    .select("locale_code, is_default, locales(name_native)")
    .eq("country_code", countryCode);

  if (error || !data?.length) {
    return (
      FALLBACK_LOCALES_BY_COUNTRY[countryCode] ?? [
        { code: "es", label: "Español", isDefault: true },
      ]
    );
  }

  return data.map((row) => {
    const locales = row.locales as
      { name_native?: string } | { name_native?: string }[] | null;
    const localeMeta = Array.isArray(locales) ? locales[0] : locales;

    return {
      code: String(row.locale_code),
      label: localeMeta?.name_native ?? String(row.locale_code),
      isDefault: Boolean(row.is_default),
    };
  });
}

export async function getRegionalFormat(
  countryCode: string,
  localeCode?: string
): Promise<IceRegionalFormat> {
  const supabase = await createClient();
  let query = supabase
    .schema("compliance")
    .from("regional_formats")
    .select(
      "locale_code, date_format, time_format, datetime_format, currency_code, currencies(symbol)"
    )
    .eq("country_code", countryCode)
    .eq("is_active", true);

  if (localeCode) {
    query = query.or(`locale_code.eq.${localeCode},locale_code.is.null`);
  }

  const { data, error } = await query.limit(5);

  if (error || !data?.length) {
    return FALLBACK_REGIONAL_FORMATS[countryCode] ?? FALLBACK_REGIONAL_FORMATS.default;
  }

  const preferred =
    data.find((row) => row.locale_code === localeCode) ??
    data.find((row) => row.locale_code == null) ??
    data[0];

  const currencies = preferred.currencies as
    { symbol?: string } | { symbol?: string }[] | null;
  const currencyMeta = Array.isArray(currencies) ? currencies[0] : currencies;

  return {
    dateFormat: String(preferred.date_format),
    timeFormat: preferred.time_format as IceRegionalFormat["timeFormat"],
    datetimeFormat: String(preferred.datetime_format),
    currencyCode: String(preferred.currency_code),
    currencySymbol: currencyMeta?.symbol ?? "$",
  };
}
