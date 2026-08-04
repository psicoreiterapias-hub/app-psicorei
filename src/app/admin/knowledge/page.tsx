import { redirect } from "next/navigation";

import { KnowledgeImportPanel } from "@/components/admin/knowledge-import-panel";
import { createClient } from "@/lib/supabase/server";

export default async function KnowledgeAdminPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: roles } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .eq("role", "psicorei_admin");

  if (!roles?.length) {
    return (
      <div className="p-6 bg-red-50 text-red-700 rounded-xl">
        No tienes permisos de administrador.
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-2">Knowledge Importer</h1>
      <p className="text-[var(--muted)] mb-8 text-sm max-w-2xl">
        Sube el manual biomagnético en PDF. La IA extraerá síntomas, patrones, pares
        biomagnéticos y recomendaciones. Revisa y aprueba antes de publicar en la Base
        de Conocimiento oficial.
      </p>
      <KnowledgeImportPanel />
    </div>
  );
}
