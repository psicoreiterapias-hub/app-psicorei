import Link from "next/link";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen">
      <header className="bg-white border-b border-[var(--border)]">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/admin/knowledge" className="font-semibold text-lg">
            Psicorei · Knowledge Importer
          </Link>
          <nav className="text-sm text-[var(--muted)]">
            <Link href="/admin/knowledge" className="hover:text-[var(--foreground)]">
              Importaciones
            </Link>
          </nav>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-6 py-8">{children}</main>
    </div>
  );
}
