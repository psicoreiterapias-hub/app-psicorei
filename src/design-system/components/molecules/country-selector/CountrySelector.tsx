"use client";

import { cn } from "../../../utilities/cn";
import { Label } from "../../atoms/label";
import { Text } from "../../atoms/text";

export interface CountryOption {
  code: string;
  label: string;
  flag?: string;
}

export interface CountrySelectorProps {
  id?: string;
  label: string;
  value: string;
  countries: CountryOption[];
  onChange: (code: string) => void;
  className?: string;
}

export function CountrySelector({
  id = "country",
  label,
  value,
  countries,
  onChange,
  className,
}: CountrySelectorProps) {
  return (
    <div className={cn("space-y-[var(--ps-space-2)]", className)}>
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={cn(
            "w-full appearance-none rounded-[var(--ps-radius-md)] border border-[color:var(--ps-semantic-border-default)]",
            "bg-[color:var(--ps-semantic-surface-default)] px-[var(--ps-space-4)] py-[var(--ps-space-3)]",
            "text-[length:var(--ps-font-size-body)] text-[color:var(--ps-semantic-text-default)]",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--ps-semantic-action-primary)]"
          )}
        >
          {countries.map((country) => (
            <option key={country.code} value={country.code}>
              {country.flag ? `${country.flag} ` : ""}
              {country.label}
            </option>
          ))}
        </select>
      </div>
      {value ? (
        <Text variant="helper" color="muted">
          {countries.find((country) => country.code === value)?.label}
        </Text>
      ) : null}
    </div>
  );
}
