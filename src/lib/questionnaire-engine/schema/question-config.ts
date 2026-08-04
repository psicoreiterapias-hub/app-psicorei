import { z } from "zod";

export const WhenConditionSchema = z.object({
  path: z.string(),
  eq: z.union([z.boolean(), z.string(), z.number()]).optional(),
  neq: z.union([z.boolean(), z.string(), z.number()]).optional(),
  gt: z.number().optional(),
  gte: z.number().optional(),
});

export const FollowupQuestionSchema = z.object({
  id: z.string(),
  when: WhenConditionSchema,
  input_type: z.string(),
  question_text: z.string(),
  options: z.array(z.string()).optional(),
  min: z.number().optional(),
  max: z.number().optional(),
});

export const QuestionConfigSchema = z
  .object({
    followups: z.array(FollowupQuestionSchema).default([]),
    /** Technical KB label — therapist / inference only, never shown to patient */
    internal_label: z.string().optional(),
    plain_language_source: z.string().optional(),
  })
  .passthrough();

export type QuestionConfig = z.infer<typeof QuestionConfigSchema>;
export type FollowupQuestion = z.infer<typeof FollowupQuestionSchema>;
export type WhenCondition = z.infer<typeof WhenConditionSchema>;

export type QuestionInputType =
  | "boolean"
  | "scale"
  | "multi_select"
  | "frequency"
  | "scale_10"
  | "intensity"
  | "text"
  | "date"
  | "number";

export interface KbSymptomRow {
  id: string;
  slug: string;
  label_user: string;
  label_internal: string | null;
  category: string | null;
  version: number;
  updated_at: string;
  batch_id: string | null;
}

export interface KbSectionRow {
  id: string;
  slug: string;
  label: string;
  sort_order: number;
}

export interface CategoryMappingRow {
  pattern: string;
  section_id: string;
  priority: number;
}

export interface QuestionTemplateRow {
  id: string;
  section_id: string | null;
  input_type: QuestionInputType;
  primary_question_template: string;
  secondary_question_template: string | null;
  config: QuestionConfig;
  clinical_weight: number;
  is_required: boolean;
  is_visible: boolean;
}

export interface SymptomOverrideRow {
  symptom_id: string;
  input_type: QuestionInputType | null;
  question_text: string | null;
  secondary_question_text: string | null;
  config: QuestionConfig | null;
  clinical_weight: number | null;
  is_visible: boolean | null;
  is_required: boolean | null;
  sort_order: number | null;
}

export interface CompileQuestionnaireResult {
  skipped: boolean;
  questionnaireId?: string;
  version?: number;
  symptomCount?: number;
  fingerprint?: string;
  reason?: string;
}
