export type ConsentStatus = "pending" | "complete" | "reaccept_required";

export type UnitSystem = "metric" | "imperial";

export type ConsentType =
  | "terms_of_service"
  | "privacy_policy"
  | "data_processing"
  | "marketing_email"
  | "marketing_push"
  | "analytics"
  | "therapist_data_share";

export interface IceCountry {
  code: string;
  nameKey: string;
  defaultLocale: string;
  defaultCurrency: string;
  defaultTimezone: string;
  defaultUnitSystem: UnitSystem;
  isActive: boolean;
}

export interface IceLocaleOption {
  code: string;
  label: string;
  isDefault?: boolean;
}

export interface IceRegionalFormat {
  dateFormat: string;
  timeFormat: "12h" | "24h";
  datetimeFormat: string;
  currencyCode: string;
  currencySymbol: string;
}

export interface IceProfile {
  id: string;
  fullName: string | null;
  countryCode: string | null;
  preferredLocale: string | null;
  preferredCurrency: string | null;
  timezone: string | null;
  unitSystem: UnitSystem | null;
  consentStatus: ConsentStatus | null;
  locale: string;
}

export interface ConsentRequirement {
  type: ConsentType;
  required: boolean;
}

export interface OnboardingCountryInput {
  countryCode: string;
  preferredLocale: string;
}

export interface OnboardingPreferencesInput {
  timezone: string;
  preferredCurrency: string;
  unitSystem: UnitSystem;
}

export interface OnboardingConsentInput {
  terms: boolean;
  privacy: boolean;
  dataProcessing: boolean;
  marketing?: boolean;
  analytics?: boolean;
}
