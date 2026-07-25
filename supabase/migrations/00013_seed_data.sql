-- =============================================================================
-- Psicorei: Seed data — planes, doshas, áreas, feature flags
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Subscription plans
-- ---------------------------------------------------------------------------

INSERT INTO public.subscription_plans (slug, name, description, limits, is_active)
VALUES
  (
    'free',
    'Plan Gratuito',
    'Acceso básico a evaluaciones y recomendaciones',
    '{
      "biomagnetic_eval_per_month": 1,
      "ayurveda_eval_per_month": null,
      "weekly_messages": true,
      "history_basic": true,
      "ai_psicorei": false,
      "advanced_reports": false,
      "reminders": false
    }'::jsonb,
    true
  ),
  (
    'premium',
    'Plan Premium',
    'Evaluaciones frecuentes, IA Psicorei y seguimiento avanzado',
    '{
      "biomagnetic_eval_per_month": 4,
      "ayurveda_eval_per_month": null,
      "weekly_messages": true,
      "history_basic": true,
      "ai_psicorei": true,
      "advanced_reports": true,
      "reminders": true
    }'::jsonb,
    true
  )
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  limits = EXCLUDED.limits,
  is_active = EXCLUDED.is_active;

-- ---------------------------------------------------------------------------
-- Feature flags (Premium-ready)
-- ---------------------------------------------------------------------------

INSERT INTO public.feature_flags (slug, name, description, enabled_globally, plan_requirements, config)
VALUES
  (
    'ai_psicorei',
    'IA Psicorei',
    'Asistente de bienestar con inteligencia artificial',
    false,
    ARRAY['premium'],
    '{}'::jsonb
  ),
  (
    'weekly_evaluations',
    'Evaluaciones semanales',
    'Permite evaluaciones biomagnéticas semanales',
    false,
    ARRAY['premium'],
    '{}'::jsonb
  ),
  (
    'advanced_reports',
    'Reportes avanzados',
    'Reportes de evolución y comparativas',
    false,
    ARRAY['premium'],
    '{}'::jsonb
  ),
  (
    'reminders',
    'Recordatorios',
    'Recordatorios de evaluaciones y hábitos',
    false,
    ARRAY['premium'],
    '{}'::jsonb
  )
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  plan_requirements = EXCLUDED.plan_requirements;

-- ---------------------------------------------------------------------------
-- Wellness area mappings
-- ---------------------------------------------------------------------------

INSERT INTO knowledge.kb_wellness_area_mappings (area_slug, area_label, categories, sort_order)
VALUES
  ('digestive', 'Equilibrio digestivo', ARRAY['digestivo', 'intestinal', 'estomago'], 1),
  ('emotional', 'Bienestar emocional', ARRAY['emocional', 'nervioso', 'estres'], 2),
  ('energy', 'Energía y vitalidad', ARRAY['energetico', 'hormonal', 'fatiga'], 3),
  ('immune', 'Defensas naturales', ARRAY['inmunologico', 'resistencia'], 4),
  ('sleep', 'Descanso y recuperación', ARRAY['sueno', 'circadiano', 'descanso'], 5),
  ('musculoskeletal', 'Bienestar corporal', ARRAY['muscular', 'articular', 'postura'], 6)
ON CONFLICT (area_slug) DO UPDATE SET
  area_label = EXCLUDED.area_label,
  categories = EXCLUDED.categories,
  sort_order = EXCLUDED.sort_order;

-- ---------------------------------------------------------------------------
-- Doshas
-- ---------------------------------------------------------------------------

INSERT INTO knowledge.kb_doshas (slug, name, description, traits)
VALUES
  (
    'vata',
    'Vata',
    'Compuesto por éter y aire. Governa el movimiento, la creatividad y la comunicación.',
    '{"elements": ["ether", "air"], "qualities": ["ligero", "frío", "seco", "móvil"]}'::jsonb
  ),
  (
    'pitta',
    'Pitta',
    'Compuesto por fuego y agua. Governa la digestión, el metabolismo y la transformación.',
    '{"elements": ["fire", "water"], "qualities": ["caliente", "intenso", "penetrante"]}'::jsonb
  ),
  (
    'kapha',
    'Kapha',
    'Compuesto por agua y tierra. Governa la estructura, la estabilidad y la lubricación.',
    '{"elements": ["water", "earth"], "qualities": ["pesado", "lento", "estable", "oleoso"]}'::jsonb
  )
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  traits = EXCLUDED.traits;

-- Dosha states
INSERT INTO knowledge.kb_dosha_states (dosha_id, state, description, imbalance_signs)
SELECT d.id, s.state, s.description, s.signs
FROM knowledge.kb_doshas d
CROSS JOIN (
  VALUES
    ('balanced'::public.dosha_state, 'Dosha en equilibrio', ARRAY[]::TEXT[]),
    ('aggravated'::public.dosha_state, 'Dosha aggravado — exceso de cualidades', ARRAY['inquietud', 'sequedad', 'irregularidad']),
    ('depleted'::public.dosha_state, 'Dosha depleted — deficiencia de energía', ARRAY['fatiga', 'frialdad', 'lentitud'])
) AS s(state, description, signs)
WHERE d.slug = 'vata'
ON CONFLICT (dosha_id, state) DO NOTHING;

INSERT INTO knowledge.kb_dosha_states (dosha_id, state, description, imbalance_signs)
SELECT d.id, s.state, s.description, s.signs
FROM knowledge.kb_doshas d
CROSS JOIN (
  VALUES
    ('balanced'::public.dosha_state, 'Dosha en equilibrio', ARRAY[]::TEXT[]),
    ('aggravated'::public.dosha_state, 'Dosha aggravado', ARRAY['irritabilidad', 'calor', 'inflamación']),
    ('depleted'::public.dosha_state, 'Dosha depleted', ARRAY['baja digestión', 'frialdad', 'apatía'])
) AS s(state, description, signs)
WHERE d.slug = 'pitta'
ON CONFLICT (dosha_id, state) DO NOTHING;

INSERT INTO knowledge.kb_dosha_states (dosha_id, state, description, imbalance_signs)
SELECT d.id, s.state, s.description, s.signs
FROM knowledge.kb_doshas d
CROSS JOIN (
  VALUES
    ('balanced'::public.dosha_state, 'Dosha en equilibrio', ARRAY[]::TEXT[]),
    ('aggravated'::public.dosha_state, 'Dosha aggravado', ARRAY['pesadez', 'retención', 'letargo']),
    ('depleted'::public.dosha_state, 'Dosha depleted', ARRAY['sequedad', 'debilidad', 'inseguridad'])
) AS s(state, description, signs)
WHERE d.slug = 'kapha'
ON CONFLICT (dosha_id, state) DO NOTHING;

-- ---------------------------------------------------------------------------
-- Sample dosha questions (minimal set for MVP)
-- ---------------------------------------------------------------------------

INSERT INTO knowledge.kb_dosha_questions (question_text, order_index, options)
VALUES
  (
    '¿Cómo describirías tu complexión física?',
    1,
    '[
      {"value": "delgado", "label": "Delgado(a), difícil ganar peso", "dosha_weights": {"vata": 3, "pitta": 0, "kapha": 0}},
      {"value": "medio", "label": "Complexión media, musculoso(a)", "dosha_weights": {"vata": 0, "pitta": 3, "kapha": 0}},
      {"value": "robusto", "label": "Robusto(a), tendencia a ganar peso", "dosha_weights": {"vata": 0, "pitta": 0, "kapha": 3}}
    ]'::jsonb
  ),
  (
    '¿Cómo es tu digestión habitualmente?',
    2,
    '[
      {"value": "irregular", "label": "Irregular, con gases o estreñimiento", "dosha_weights": {"vata": 3, "pitta": 0, "kapha": 0}},
      {"value": "fuerte", "label": "Fuerte, con hambre frecuente", "dosha_weights": {"vata": 0, "pitta": 3, "kapha": 0}},
      {"value": "lenta", "label": "Lenta pero constante", "dosha_weights": {"vata": 0, "pitta": 0, "kapha": 3}}
    ]'::jsonb
  ),
  (
    '¿Cómo reaccionas al estrés?',
    3,
    '[
      {"value": "ansiedad", "label": "Ansiedad, preocupación, insomnio", "dosha_weights": {"vata": 3, "pitta": 1, "kapha": 0}},
      {"value": "irritabilidad", "label": "Irritabilidad, impaciencia", "dosha_weights": {"vata": 0, "pitta": 3, "kapha": 0}},
      {"value": "retraimiento", "label": "Retraimiento, apatía", "dosha_weights": {"vata": 0, "pitta": 0, "kapha": 3}}
    ]'::jsonb
  ),
  (
    '¿Cómo es tu patrón de sueño?',
    4,
    '[
      {"value": "ligero", "label": "Sueño ligero, me despierto fácilmente", "dosha_weights": {"vata": 3, "pitta": 1, "kapha": 0}},
      {"value": "moderado", "label": "Duermo bien pero necesito menos horas", "dosha_weights": {"vata": 0, "pitta": 3, "kapha": 0}},
      {"value": "profundo", "label": "Sueño profundo y largo", "dosha_weights": {"vata": 0, "pitta": 0, "kapha": 3}}
    ]'::jsonb
  ),
  (
    '¿Cómo describirías tu temperatura corporal habitual?',
    5,
    '[
      {"value": "frio", "label": "Manos y pies fríos, prefiero el calor", "dosha_weights": {"vata": 3, "pitta": 0, "kapha": 1}},
      {"value": "caliente", "label": "Calor corporal, sudo con facilidad", "dosha_weights": {"vata": 0, "pitta": 3, "kapha": 0}},
      {"value": "estable", "label": "Temperatura estable, tolero bien ambos", "dosha_weights": {"vata": 0, "pitta": 0, "kapha": 3}}
    ]'::jsonb
  )
ON CONFLICT DO NOTHING;

-- ---------------------------------------------------------------------------
-- Assign free subscription to existing users without one
-- ---------------------------------------------------------------------------

INSERT INTO public.user_subscriptions (user_id, plan_id, status)
SELECT p.id, sp.id, 'active'
FROM public.profiles p
CROSS JOIN public.subscription_plans sp
WHERE sp.slug = 'free'
  AND NOT EXISTS (
    SELECT 1 FROM public.user_subscriptions us WHERE us.user_id = p.id
  );
