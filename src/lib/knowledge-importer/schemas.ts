import { z } from "zod";

export const ExtractedBiomagneticPairSchema = z.object({
  pair_code: z.string().optional().nullable(),
  point_a: z.string().min(1),
  point_b: z.string().min(1),
  duration_minutes: z.number().int().positive().optional().nullable(),
  observations: z.string().optional().nullable(),
  therapist_recommendations: z.string().optional().nullable(),
});

export const ExtractedUserRecommendationSchema = z.object({
  type: z.enum(["habit", "nutrition", "lifestyle", "disclaimer"]),
  title: z.string().min(1),
  body: z.string().min(1),
  priority: z.number().int().default(0),
});

export const ExtractedSymptomSchema = z.object({
  label_user: z.string().min(1),
  label_internal: z.string().optional().nullable(),
  category: z.string().optional().nullable(),
  aliases: z.array(z.string()).default([]),
});

export const ExtractedPatternSchema = z.object({
  internal_reference: z.string().min(1),
  wellness_area: z.string().min(1),
  user_description: z.string().min(1),
  priority_weight: z.number().min(0).max(10).default(1),
  therapist_notes: z.string().optional().nullable(),
  linked_symptoms: z.array(z.string()).default([]),
  biomagnetic_pairs: z.array(ExtractedBiomagneticPairSchema).default([]),
  user_recommendations: z.array(ExtractedUserRecommendationSchema).default([]),
});

export const KnowledgeExtractionSchema = z.object({
  symptoms: z.array(ExtractedSymptomSchema).default([]),
  patterns: z.array(ExtractedPatternSchema).default([]),
  extraction_notes: z.string().optional().nullable(),
});

export type KnowledgeExtraction = z.infer<typeof KnowledgeExtractionSchema>;
export type ExtractedPattern = z.infer<typeof ExtractedPatternSchema>;
export type ExtractedSymptom = z.infer<typeof ExtractedSymptomSchema>;

export const IMPORT_BATCH_STATUSES = [
  "uploaded",
  "processing",
  "review",
  "published",
  "rejected",
] as const;

export type ImportBatchStatus = (typeof IMPORT_BATCH_STATUSES)[number];
