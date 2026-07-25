-- =============================================================================
-- Psicorei: Views — separación usuario vs terapeuta
-- =============================================================================

CREATE VIEW public.biomagnetic_results_user
WITH (security_invoker = true)
AS
SELECT
  id,
  evaluation_id,
  overall_score,
  wellness_areas,
  user_recommendations,
  suggest_professional,
  engine_version,
  disclaimer,
  created_at
FROM public.biomagnetic_results;

COMMENT ON VIEW public.biomagnetic_results_user IS
  'Vista filtrada para usuarios finales — sin datos clínicos internos';

CREATE VIEW public.biomagnetic_results_therapist
WITH (security_invoker = true)
AS
SELECT
  br.id,
  br.evaluation_id,
  br.overall_score,
  br.wellness_areas,
  br.user_recommendations,
  br.suggest_professional,
  br.engine_version,
  br.disclaimer,
  br.created_at,
  bte.matched_pattern_ids,
  bte.therapist_view,
  be.user_id,
  be.completed_at AS evaluation_completed_at,
  p.full_name AS user_full_name,
  p.email AS user_email
FROM public.biomagnetic_results br
JOIN public.biomagnetic_evaluations be ON be.id = br.evaluation_id
JOIN public.profiles p ON p.id = be.user_id
LEFT JOIN public.biomagnetic_therapist_extensions bte ON bte.evaluation_id = br.evaluation_id;

COMMENT ON VIEW public.biomagnetic_results_therapist IS
  'Vista completa con pares biomagnéticos — solo admin/terapeuta';

CREATE VIEW public.user_biomagnetic_history
WITH (security_invoker = true)
AS
SELECT
  be.id AS evaluation_id,
  be.user_id,
  be.status,
  be.started_at,
  be.completed_at,
  br.overall_score,
  br.wellness_areas,
  br.suggest_professional,
  br.created_at AS result_created_at
FROM public.biomagnetic_evaluations be
LEFT JOIN public.biomagnetic_results_user br ON br.evaluation_id = be.id
WHERE be.status = 'completed';

CREATE VIEW public.user_ayurveda_history
WITH (security_invoker = true)
AS
SELECT
  ae.id AS evaluation_id,
  ae.user_id,
  ae.status,
  ae.started_at,
  ae.completed_at,
  ar.predominant_dosha,
  ar.secondary_dosha,
  ar.current_state,
  ar.imbalance_level,
  ar.dosha_scores,
  ar.created_at AS result_created_at
FROM public.ayurveda_evaluations ae
LEFT JOIN public.ayurveda_results ar ON ar.evaluation_id = ae.id
WHERE ae.status = 'completed';

GRANT SELECT ON public.biomagnetic_results_user TO authenticated;
GRANT SELECT ON public.biomagnetic_results_therapist TO authenticated;
GRANT SELECT ON public.user_biomagnetic_history TO authenticated;
GRANT SELECT ON public.user_ayurveda_history TO authenticated;
