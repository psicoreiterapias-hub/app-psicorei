import Link from "next/link";

export default function EvaluacionLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[var(--background)]">
      <header className="border-b border-[var(--border)]/60 bg-[var(--background)]">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-5">
          <Link
            href="/evaluacion"
            className="eval-heading text-lg text-[var(--foreground)]"
          >
            Psicorei
          </Link>
          <span className="text-xs text-[var(--muted)]">Evaluación de bienestar</span>
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
}
