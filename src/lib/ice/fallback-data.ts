import type { IceCountry, IceLocaleOption, IceRegionalFormat } from "./types";

/** Static catalog used when compliance schema is not yet migrated. */
export const FALLBACK_COUNTRIES: IceCountry[] = [
  {
    code: "MX",
    nameKey: "country.mexico",
    defaultLocale: "es-MX",
    defaultCurrency: "MXN",
    defaultTimezone: "America/Mexico_City",
    defaultUnitSystem: "metric",
    isActive: true,
  },
  {
    code: "US",
    nameKey: "country.united_states",
    defaultLocale: "en",
    defaultCurrency: "USD",
    defaultTimezone: "America/New_York",
    defaultUnitSystem: "imperial",
    isActive: true,
  },
  {
    code: "BO",
    nameKey: "country.bolivia",
    defaultLocale: "es",
    defaultCurrency: "BOB",
    defaultTimezone: "America/La_Paz",
    defaultUnitSystem: "metric",
    isActive: true,
  },
  {
    code: "CO",
    nameKey: "country.colombia",
    defaultLocale: "es",
    defaultCurrency: "COP",
    defaultTimezone: "America/Bogota",
    defaultUnitSystem: "metric",
    isActive: true,
  },
  {
    code: "CL",
    nameKey: "country.chile",
    defaultLocale: "es",
    defaultCurrency: "CLP",
    defaultTimezone: "America/Santiago",
    defaultUnitSystem: "metric",
    isActive: true,
  },
  {
    code: "AR",
    nameKey: "country.argentina",
    defaultLocale: "es",
    defaultCurrency: "ARS",
    defaultTimezone: "America/Buenos_Aires",
    defaultUnitSystem: "metric",
    isActive: true,
  },
  {
    code: "GB",
    nameKey: "country.united_kingdom",
    defaultLocale: "en",
    defaultCurrency: "GBP",
    defaultTimezone: "Europe/London",
    defaultUnitSystem: "metric",
    isActive: true,
  },
  {
    code: "DE",
    nameKey: "country.germany",
    defaultLocale: "de",
    defaultCurrency: "EUR",
    defaultTimezone: "Europe/Berlin",
    defaultUnitSystem: "metric",
    isActive: true,
  },
  {
    code: "FR",
    nameKey: "country.france",
    defaultLocale: "fr",
    defaultCurrency: "EUR",
    defaultTimezone: "Europe/Paris",
    defaultUnitSystem: "metric",
    isActive: true,
  },
  {
    code: "IT",
    nameKey: "country.italy",
    defaultLocale: "it",
    defaultCurrency: "EUR",
    defaultTimezone: "Europe/Rome",
    defaultUnitSystem: "metric",
    isActive: true,
  },
];

export const FALLBACK_LOCALES_BY_COUNTRY: Record<string, IceLocaleOption[]> = {
  MX: [
    { code: "es-MX", label: "Español (México)", isDefault: true },
    { code: "es", label: "Español" },
    { code: "en", label: "English" },
  ],
  US: [
    { code: "en", label: "English", isDefault: true },
    { code: "es", label: "Español" },
  ],
  BO: [
    { code: "es", label: "Español", isDefault: true },
    { code: "en", label: "English" },
  ],
  CO: [
    { code: "es", label: "Español", isDefault: true },
    { code: "en", label: "English" },
  ],
  CL: [
    { code: "es", label: "Español", isDefault: true },
    { code: "en", label: "English" },
  ],
  AR: [
    { code: "es", label: "Español", isDefault: true },
    { code: "en", label: "English" },
  ],
  GB: [
    { code: "en", label: "English", isDefault: true },
    { code: "es", label: "Español" },
  ],
  DE: [
    { code: "de", label: "Deutsch", isDefault: true },
    { code: "en", label: "English" },
  ],
  FR: [
    { code: "fr", label: "Français", isDefault: true },
    { code: "en", label: "English" },
  ],
  IT: [
    { code: "it", label: "Italiano", isDefault: true },
    { code: "en", label: "English" },
  ],
};

export const FALLBACK_REGIONAL_FORMATS: Record<string, IceRegionalFormat> = {
  MX: {
    dateFormat: "DD/MM/YYYY",
    timeFormat: "24h",
    datetimeFormat: "DD/MM/YYYY HH:mm",
    currencyCode: "MXN",
    currencySymbol: "$",
  },
  US: {
    dateFormat: "MM/DD/YYYY",
    timeFormat: "12h",
    datetimeFormat: "MM/DD/YYYY h:mm A",
    currencyCode: "USD",
    currencySymbol: "$",
  },
  default: {
    dateFormat: "DD/MM/YYYY",
    timeFormat: "24h",
    datetimeFormat: "DD/MM/YYYY HH:mm",
    currencyCode: "USD",
    currencySymbol: "$",
  },
};

export const REQUIRED_CONSENT_TYPES = [
  "terms_of_service",
  "privacy_policy",
  "data_processing",
] as const;
