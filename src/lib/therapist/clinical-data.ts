import type { SupabaseClient } from "@supabase/supabase-js";

export interface ClinicalPatternRow {
  pattern_id: string;
  slug: string;
  wellness_area: string;
  user_description: string;
  internal_reference: string | null;
  score: number;
  coverage: number;
}

export interface ClinicalPairRow {
  id: string;
  pattern_id: string;
  pair_code: string | null;
  point_a: string;
  point_b: string;
  duration_minutes: number | null;
  observations: string | null;
  therapist_recommendations: string | null;
}

export interface ClinicalEvaluationReport {
  evaluationId: string;
  patientLabel: string;
  completedAt: string | null;
  overallScore: number;
  inferenceAvailable: boolean;
  inferenceVersion: string | null;
  patterns: ClinicalPatternRow[];
  pairs: ClinicalPairRow[];
  suggestProfessional: boolean;
}

export interface ClinicalEvaluationSummary {
  evaluationId: string;
  patientLabel: string;
  completedAt: string | null;
  overallScore: number;
  patternCount: number;
  inferenceAvailable: boolean;
}

function parseTherapistView(raw: unknown): {
  patterns: ClinicalPatternRow[];
  pairs: ClinicalPairRow[];
} {
  if (!raw || typeof raw !== "object") {
    return { patterns: [], pairs: [] };
  }

  const view = raw as Record<string, unknown>;
  const patterns = Array.isArray(view.patterns)
    ? view.patterns.map((p) => {
        const row = p as Record<string, unknown>;
        return {
          pattern_id: String(row.pattern_id ?? ""),
          slug: String(row.slug ?? ""),
          wellness_area: String(row.wellness_area ?? ""),
          user_description: String(row.user_description ?? ""),
          internal_reference: row.internal_reference
            ? String(row.internal_reference)
            : null,
          score: Number(row.score ?? 0),
          coverage: Number(row.coverage ?? 0),
        };
      })
    : [];

  const pairs = Array.isArray(view.pairs)
    ? view.pairs.map((p) => {
        const row = p as Record<string, unknown>;
        return {
          id: String(row.id ?? ""),
          pattern_id: String(row.pattern_id ?? ""),
          pair_code: row.pair_code ? String(row.pair_code) : null,
          point_a: String(row.point_a ?? ""),
          point_b: String(row.point_b ?? ""),
          duration_minutes:
            row.duration_minutes != null ? Number(row.duration_minutes) : null,
          observations: row.observations ? String(row.observations) : null,
          therapist_recommendations: row.therapist_recommendations
            ? String(row.therapist_recommendations)
            : null,
        };
      })
    : [];

  return { patterns, pairs };
}

function patientLabel(fullName: string | null, email: string | null): string {
  if (fullName?.trim()) return fullName.trim();
  if (email) {
    const [local] = email.split("@");
    return local ?? "Paciente";
  }
  return "Paciente";
}

export async function getClinicalEvaluationReport(
  supabase: SupabaseClient,
  evaluationId: string
): Promise<ClinicalEvaluationReport | null> {
  const { data, error } = await supabase
    .from("biomagnetic_results_therapist")
    .select("*")
    .eq("evaluation_id", evaluationId)
    .maybeSingle();

  if (error || !data) return null;

  const therapistView = parseTherapistView(data.therapist_view);
  const matchedIds = (data.matched_pattern_ids ?? []) as string[];

  return {
    evaluationId: String(data.evaluation_id),
    patientLabel: patientLabel(
      data.user_full_name ? String(data.user_full_name) : null,
      data.user_email ? String(data.user_email) : null
    ),
    completedAt: data.evaluation_completed_at
      ? String(data.evaluation_completed_at)
      : null,
    overallScore: Number(data.overall_score ?? 0),
    inferenceAvailable: matchedIds.length > 0 || therapistView.patterns.length > 0,
    inferenceVersion: data.inference_engine_version
      ? String(data.inference_engine_version)
      : null,
    patterns: therapistView.patterns,
    pairs: therapistView.pairs,
    suggestProfessional: Boolean(data.suggest_professional),
  };
}

export async function listClinicalEvaluations(
  supabase: SupabaseClient,
  limit = 20
): Promise<ClinicalEvaluationSummary[]> {
  const { data, error } = await supabase
    .from("biomagnetic_results_therapist")
    .select(
      "evaluation_id, user_full_name, user_email, overall_score, evaluation_completed_at, matched_pattern_ids, inference_engine_version, therapist_view"
    )
    .order("evaluation_completed_at", { ascending: false, nullsFirst: false })
    .limit(limit);

  if (error || !data) return [];

  return data.map((row) => {
    const therapistView = parseTherapistView(row.therapist_view);
    const matchedIds = (row.matched_pattern_ids ?? []) as string[];

    return {
      evaluationId: String(row.evaluation_id),
      patientLabel: patientLabel(
        row.user_full_name ? String(row.user_full_name) : null,
        row.user_email ? String(row.user_email) : null
      ),
      completedAt: row.evaluation_completed_at
        ? String(row.evaluation_completed_at)
        : null,
      overallScore: Number(row.overall_score ?? 0),
      patternCount: Math.max(matchedIds.length, therapistView.patterns.length),
      inferenceAvailable:
        matchedIds.length > 0 ||
        Boolean(row.inference_engine_version) ||
        therapistView.patterns.length > 0,
    };
  });
}
