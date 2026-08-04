-- =============================================================================
-- Psicorei: Patient questionnaire uses everyday language only
-- Technical terms remain in kb_symptoms.label_internal for Inference Engine
-- =============================================================================

UPDATE public.kb_question_templates
SET
  primary_question_template = '{question}',
  secondary_question_template = NULL,
  name = 'Default — lenguaje cotidiano (boolean + seguimiento)',
  updated_at = now()
WHERE section_id IS NULL
  AND is_active = true;

COMMENT ON TABLE public.kb_symptoms IS
  'Síntomas KB. label_internal = término técnico (terapeuta/inferencia). El cuestionario de paciente usa lenguaje cotidiano vía lexicon/overrides.';
