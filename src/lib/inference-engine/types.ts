import type { DetectedSymptom } from "@/lib/questionnaire-engine/runtime/score-evaluation";

export interface KbPatternLink {
  symptom_id: string;
  pattern_id: string;
  match_weight: number;
}

export interface KbWellnessPattern {
  id: string;
  slug: string;
  wellness_area: string;
  user_description: string;
  internal_reference: string | null;
  priority_weight: number;
  therapist_notes: string | null;
}

export interface KbBiomagneticPair {
  id: string;
  pattern_id: string;
  pair_code: string | null;
  point_a: string;
  point_b: string;
  duration_minutes: number | null;
  observations: string | null;
  therapist_recommendations: string | null;
}

export interface KbUserRecommendation {
  id: string;
  type: string;
  title: string;
  body: string;
  priority: number;
}

export interface KbPatternRecommendationLink {
  pattern_id: string;
  recommendation_id: string;
}

export interface KbInferenceContext {
  patterns: KbWellnessPattern[];
  links: KbPatternLink[];
  pairs: KbBiomagneticPair[];
  recommendations: KbUserRecommendation[];
  patternRecommendationLinks: KbPatternRecommendationLink[];
}

export interface MatchedSymptomContribution {
  symptom_id: string;
  score: number;
  match_weight: number;
}

export interface MatchedPattern {
  pattern_id: string;
  slug: string;
  wellness_area: string;
  user_description: string;
  internal_reference: string | null;
  therapist_notes: string | null;
  score: number;
  coverage: number;
  matched_symptoms: MatchedSymptomContribution[];
}

export interface WellnessRecommendation {
  id: string;
  type: string;
  title: string;
  body: string;
  priority: number;
  source_pattern_slug?: string;
}

export interface TherapistClinicalView {
  engine_version: string;
  run_at: string;
  detected_symptom_count: number;
  patterns: MatchedPattern[];
  pairs: KbBiomagneticPair[];
}

export interface InferenceOutput {
  engine_version: string;
  matched_patterns: MatchedPattern[];
  user_recommendations: WellnessRecommendation[];
  therapist_view: TherapistClinicalView;
  matched_pattern_ids: string[];
}

export interface InferenceInput {
  detected_symptoms: DetectedSymptom[];
  kb: KbInferenceContext;
}
