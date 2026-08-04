import { createClient } from "@/lib/supabase/server";

export interface WellnessAreaLevel {
  id: string;
  label: string;
  level: 0 | 1 | 2 | 3;
}

export interface PatientEvaluationSummary {
  id: string;
  type: "biomagnetic" | "dosha";
  status: string;
  completedAt: string | null;
  score: number | null;
  signalCount: number | null;
}

export interface PatientWellnessSnapshot {
  hasData: boolean;
  overallScore: number | null;
  lastEvaluationLabel: string | null;
  areas: WellnessAreaLevel[];
  recommendations: { title: string; body: string; emoji?: string }[];
  evaluations: PatientEvaluationSummary[];
}

const DEFAULT_AREAS: WellnessAreaLevel[] = [
  { id: "digestion", label: "digestion", level: 0 },
  { id: "energy", label: "energy", level: 0 },
  { id: "rest", label: "rest", level: 0 },
];

function scoreToLevel(score: number): 0 | 1 | 2 | 3 {
  if (score >= 75) return 3;
  if (score >= 50) return 2;
  if (score >= 25) return 1;
  return 0;
}

function formatRelativeDate(iso: string, locale: string): string {
  const date = new Date(iso);
  const diffMs = Date.now() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays <= 0) return locale.startsWith("en") ? "today" : "hoy";
  if (diffDays === 1) return locale.startsWith("en") ? "1 day ago" : "hace 1 día";
  return locale.startsWith("en") ? `${diffDays} days ago` : `hace ${diffDays} días`;
}

function mapSectionToAreaId(sectionName: string): string {
  const normalized = sectionName.toLowerCase();
  if (normalized.includes("digest") || normalized.includes("nutri")) return "digestion";
  if (normalized.includes("energ") || normalized.includes("vital")) return "energy";
  if (
    normalized.includes("descans") ||
    normalized.includes("sueñ") ||
    normalized.includes("sleep")
  ) {
    return "rest";
  }
  return sectionName.slice(0, 24);
}

export async function getPatientWellnessSnapshot(
  userId: string,
  locale = "es"
): Promise<PatientWellnessSnapshot> {
  const supabase = await createClient();

  const { data: evaluations } = await supabase
    .from("biomagnetic_evaluations")
    .select(
      `
      id,
      status,
      completed_at,
      biomagnetic_results (
        overall_score,
        wellness_areas,
        user_recommendations
      )
    `
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(20);

  const rows = evaluations ?? [];
  const completed = rows.filter((row) => row.status === "completed");

  if (!completed.length) {
    return {
      hasData: false,
      overallScore: null,
      lastEvaluationLabel: null,
      areas: DEFAULT_AREAS,
      recommendations: [],
      evaluations: rows.map((row) => ({
        id: row.id,
        type: "biomagnetic" as const,
        status: row.status,
        completedAt: row.completed_at,
        score: null,
        signalCount: null,
      })),
    };
  }

  const latest = completed[0];
  const latestResult = Array.isArray(latest.biomagnetic_results)
    ? latest.biomagnetic_results[0]
    : latest.biomagnetic_results;

  const wellnessAreas = (latestResult?.wellness_areas ?? []) as Array<{
    section_name?: string;
    section_label?: string;
    score?: number;
    symptom_count?: number;
  }>;

  const areas: WellnessAreaLevel[] =
    wellnessAreas.length > 0
      ? wellnessAreas.slice(0, 5).map((area, index) => {
          const label = area.section_name ?? area.section_label ?? `area-${index}`;
          return {
            id: mapSectionToAreaId(label),
            label,
            level: scoreToLevel(Number(area.score ?? 0)),
          };
        })
      : DEFAULT_AREAS;

  const recommendations = (
    (latestResult?.user_recommendations ?? []) as Array<{
      title?: string;
      body?: string;
    }>
  )
    .slice(0, 4)
    .map((rec, index) => ({
      title: rec.title ?? `Recomendación ${index + 1}`,
      body: rec.body ?? "",
      emoji: index % 2 === 0 ? "💧" : "🧘",
    }));

  return {
    hasData: true,
    overallScore: latestResult?.overall_score
      ? Math.round(Number(latestResult.overall_score))
      : null,
    lastEvaluationLabel: latest.completed_at
      ? formatRelativeDate(latest.completed_at, locale)
      : null,
    areas,
    recommendations,
    evaluations: rows.map((row) => {
      const result = Array.isArray(row.biomagnetic_results)
        ? row.biomagnetic_results[0]
        : row.biomagnetic_results;
      const wellness = (result?.wellness_areas ?? []) as Array<{
        symptom_count?: number;
      }>;

      return {
        id: row.id,
        type: "biomagnetic" as const,
        status: row.status,
        completedAt: row.completed_at,
        score: result?.overall_score ? Math.round(Number(result.overall_score)) : null,
        signalCount:
          wellness.reduce((sum, area) => sum + Number(area.symptom_count ?? 0), 0) ||
          null,
      };
    }),
  };
}
