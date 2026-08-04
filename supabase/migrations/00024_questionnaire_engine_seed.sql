-- =============================================================================
-- Psicorei: Questionnaire Engine — seed sections, mappings, default template
-- =============================================================================

INSERT INTO public.kb_questionnaire_sections (slug, label, description, sort_order)
VALUES
  ('digestive', 'Sistema Digestivo', 'Digestión, abdomen, hígado e intestino', 10),
  ('respiratory', 'Sistema Respiratorio', 'Pulmones, vías respiratorias y garganta', 20),
  ('nervous', 'Sistema Nervioso', 'Cefaleas, mareos y señales neurológicas', 30),
  ('endocrine', 'Sistema Endocrino', 'Hormonas, tiroides y metabolismo', 40),
  ('urinary', 'Sistema Urinario', 'Riñones, vejiga e infecciones urinarias', 50),
  ('musculoskeletal', 'Sistema Muscular', 'Músculos, articulaciones y columna', 60),
  ('reproductive', 'Sistema Reproductor', 'Salud reproductiva y ginecológica', 70),
  ('immune', 'Sistema Inmune', 'Defensas, infecciones y autoinmunidad', 80),
  ('skin', 'Piel', 'Dermatológico y señales cutáneas', 90),
  ('emotional', 'Estado Emocional', 'Ánimo, ansiedad y bienestar emocional', 100),
  ('sleep', 'Sueño', 'Descanso y calidad del sueño', 110),
  ('energy', 'Energía', 'Vitalidad y fatiga', 120),
  ('stress', 'Estrés', 'Tensión y respuesta al estrés', 130),
  ('general', 'General', 'Síntomas generales y otras señales', 999)
ON CONFLICT (slug) DO UPDATE SET
  label = EXCLUDED.label,
  description = EXCLUDED.description,
  sort_order = EXCLUDED.sort_order,
  is_active = true;

-- Category mappings (Goiz manual sections → UX sections)
INSERT INTO public.kb_symptom_category_mappings (pattern, section_id, priority)
SELECT m.pattern, s.id, m.priority
FROM (VALUES
  ('gastrointestin', 'digestive', 100),
  ('digestiv', 'digestive', 90),
  ('hepat', 'digestive', 85),
  ('intestinal', 'digestive', 80),
  ('respirat', 'respiratory', 100),
  ('neurol', 'nervous', 100),
  ('nervioso', 'nervous', 90),
  ('endocrin', 'endocrine', 100),
  ('hormon', 'endocrine', 90),
  ('ginecol', 'reproductive', 100),
  ('urol', 'urinary', 100),
  ('urin', 'urinary', 90),
  ('muscul', 'musculoskeletal', 100),
  ('musculoesquel', 'musculoskeletal', 100),
  ('oste', 'musculoskeletal', 90),
  ('inmunol', 'immune', 100),
  ('tropical', 'immune', 80),
  ('dermatol', 'skin', 100),
  ('cutáneo', 'skin', 90),
  ('cutaneo', 'skin', 90),
  ('emocional', 'emotional', 100),
  ('psico', 'emotional', 90),
  ('sueño', 'sleep', 100),
  ('sueno', 'sleep', 100),
  ('energ', 'energy', 100),
  ('fatiga', 'energy', 90),
  ('estrés', 'stress', 100),
  ('estres', 'stress', 100),
  ('*', 'general', 0)
) AS m(pattern, slug, priority)
JOIN public.kb_questionnaire_sections s ON s.slug = m.slug
ON CONFLICT (pattern, section_id) DO UPDATE SET
  priority = EXCLUDED.priority,
  is_active = true;

-- Global default template (boolean + conditional followups)
INSERT INTO public.kb_question_templates (
  section_id,
  name,
  input_type,
  primary_question_template,
  config,
  clinical_weight,
  is_required,
  is_visible,
  is_active
)
SELECT
  NULL,
  'Default — síntoma booleano con seguimiento',
  'boolean',
  '¿Has experimentado {symptom} recientemente?',
  '{
    "followups": [
      {
        "id": "frequency",
        "when": { "path": "primary.value", "eq": true },
        "input_type": "frequency",
        "question_text": "¿Con qué frecuencia lo experimentas?",
        "options": ["nunca", "ocasionalmente", "frecuentemente", "siempre"]
      },
      {
        "id": "intensity",
        "when": { "path": "primary.value", "eq": true },
        "input_type": "scale_10",
        "question_text": "¿Qué intensidad? (1 = leve, 10 = muy intenso)",
        "min": 1,
        "max": 10
      }
    ]
  }'::jsonb,
  1.0,
  true,
  true,
  true
WHERE NOT EXISTS (
  SELECT 1 FROM public.kb_question_templates
  WHERE section_id IS NULL AND name = 'Default — síntoma booleano con seguimiento'
);
