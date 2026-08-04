import { redirect } from "next/navigation";

import { BatchReviewPanel } from "@/components/admin/batch-review-panel";
import { createClient } from "@/lib/supabase/server";

interface PageProps {
  params: Promise<{ batchId: string }>;
}

export default async function BatchReviewPage({ params }: PageProps) {
  const { batchId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  return <BatchReviewPanel batchId={batchId} />;
}
