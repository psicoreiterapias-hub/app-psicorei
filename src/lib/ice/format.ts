import type { IceRegionalFormat, UnitSystem } from "./types";

export function formatSampleDate(
  format: string,
  locale: string,
  date = new Date()
): string {
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = String(date.getFullYear());

  if (format.includes("MM/DD")) {
    return `${month}/${day}/${year}`;
  }

  if (format.includes("DD/MM")) {
    return `${day}/${month}/${year}`;
  }

  try {
    return new Intl.DateTimeFormat(locale, {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(date);
  } catch {
    return `${day}/${month}/${year}`;
  }
}

export function formatSampleTime(
  timeFormat: IceRegionalFormat["timeFormat"],
  locale: string,
  date = new Date()
): string {
  const hours24 = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, "0");

  if (timeFormat === "12h") {
    const period = hours24 >= 12 ? "PM" : "AM";
    const hours12 = hours24 % 12 || 12;
    return `${hours12}:${minutes} ${period}`;
  }

  try {
    return new Intl.DateTimeFormat(locale, {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(date);
  } catch {
    return `${String(hours24).padStart(2, "0")}:${minutes}`;
  }
}

export function formatSampleCurrency(
  amount: number,
  currencyCode: string,
  symbol: string,
  locale: string
): string {
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: currencyCode,
      maximumFractionDigits: currencyCode === "CLP" || currencyCode === "COP" ? 0 : 2,
    }).format(amount);
  } catch {
    return `${symbol} ${currencyCode} ${amount.toFixed(0)}`;
  }
}

export function resolveAppLocaleFromPreferred(
  preferredLocale: string | null | undefined
): string {
  if (!preferredLocale) return "es";
  return preferredLocale.split("-")[0] ?? "es";
}

export function countryCodeToFlag(code: string): string {
  if (code.length !== 2) return "🌍";
  const upper = code.toUpperCase();
  return String.fromCodePoint(...[...upper].map((char) => 127397 + char.charCodeAt(0)));
}

export function unitSystemLabel(unitSystem: UnitSystem, locale: string): string {
  if (locale.startsWith("en")) {
    return unitSystem === "metric" ? "Metric" : "Imperial";
  }

  return unitSystem === "metric" ? "Metrico" : "Imperial";
}
