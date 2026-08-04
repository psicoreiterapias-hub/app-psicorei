"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { THERAPIST_ROUTES } from "@/config/routes";

const NAV_ITEMS = [
  { href: THERAPIST_ROUTES.dashboard, label: "Dashboard" },
  { href: THERAPIST_ROUTES.patients, label: "Pacientes" },
  { href: THERAPIST_ROUTES.evaluations, label: "Evaluaciones" },
  { href: THERAPIST_ROUTES.knowledge, label: "Conocimiento" },
] as const;

export function TherapistShellLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen bg-[color:var(--ps-semantic-surface-subtle)]">
      <aside className="hidden w-56 shrink-0 border-r border-[color:var(--ps-semantic-border-default)] bg-[color:var(--ps-semantic-surface-default)] md:flex md:flex-col">
        <div className="border-b border-[color:var(--ps-semantic-border-default)] px-4 py-5">
          <Link
            href={THERAPIST_ROUTES.dashboard}
            className="text-sm font-semibold text-[color:var(--ps-semantic-audience-therapist-accentClinical)]"
          >
            Psicorei · Terapeuta
          </Link>
        </div>
        <nav className="flex flex-1 flex-col gap-1 p-3">
          {NAV_ITEMS.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-[var(--ps-radius-md)] px-3 py-2 text-sm transition-colors ${
                  active
                    ? "bg-[color:var(--ps-semantic-audience-therapist-accentClinical)]/10 font-medium text-[color:var(--ps-semantic-audience-therapist-accentClinical)]"
                    : "text-[color:var(--ps-semantic-text-secondary)] hover:bg-[color:var(--ps-semantic-surface-subtle)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="border-b border-[color:var(--ps-semantic-border-default)] bg-[color:var(--ps-semantic-surface-default)] px-4 py-3 md:hidden">
          <Link
            href={THERAPIST_ROUTES.dashboard}
            className="text-sm font-semibold text-[color:var(--ps-semantic-audience-therapist-accentClinical)]"
          >
            Psicorei · Terapeuta
          </Link>
        </header>
        <main className="flex-1 px-4 py-6 md:px-8 md:py-8">{children}</main>
      </div>
    </div>
  );
}
