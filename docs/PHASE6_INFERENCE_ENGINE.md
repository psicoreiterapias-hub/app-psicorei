# Fase 6 — Motor de Inferencia

**Estado:** Implementado (`ie-1.0.0`)

## Resumen

El Inference Engine (IE) conecta la salida del Questionnaire Engine (QE) con la Knowledge Base (KB) para:

1. **Emparejar patrones de bienestar** a partir de síntomas detectados
2. **Generar recomendaciones lifestyle** para el paciente (WellnessReport)
3. **Persistir vista clínica** con pares biomagnéticos (ClinicalReport — solo terapeuta/admin)

Principio: orientación de bienestar, nunca diagnóstico médico.

---

## Arquitectura

```
Questionnaire Engine (qe-1.0.0)
  └─ buildEvaluationOutput() → detected_symptoms[], overall_score
        ↓
Inference Engine (ie-1.0.0)  [si feature habilitado]
  └─ loadKbInferenceContext() → patterns, links, pairs, recommendations
  └─ matchPatterns() → matched_patterns, user_recommendations, therapist_view
        ↓
completeEvaluation()
  ├─ biomagnetic_results (wellness — paciente)
  └─ biomagnetic_therapist_extensions (clínico — terapeuta)
```

---

## Módulo

| Archivo                                       | Rol                          |
| --------------------------------------------- | ---------------------------- |
| `src/lib/inference-engine/constants.ts`       | Versión, umbrales            |
| `src/lib/inference-engine/types.ts`           | Tipos IE                     |
| `src/lib/inference-engine/match-patterns.ts`  | Algoritmo puro de matching   |
| `src/lib/inference-engine/load-kb-context.ts` | Carga KB desde Supabase      |
| `src/lib/inference-engine/run-inference.ts`   | Orquestación                 |
| `src/lib/ice/features.ts`                     | `isInferenceEngineEnabled()` |

---

## Algoritmo de matching

Para cada patrón activo `P` con links síntoma→patrón:

```
score(P) = avg(symptom_score × match_weight) × coverage × priority_weight

coverage = síntomas_detectados / síntomas_vinculados
```

- Umbral mínimo: `MIN_PATTERN_SCORE = 0.15`
- Top patrones: `MAX_MATCHED_PATTERNS = 10`
- Recomendaciones: hasta `MAX_USER_RECOMMENDATIONS = 6`, deduplicadas por ID

---

## Feature gating (ICE)

El IE solo corre cuando:

1. **`INFERENCE_ENGINE_ENABLED=true`** en env (desarrollo local), o
2. **`compliance.is_feature_enabled('inference_engine', country, userId)`** retorna true

Por defecto en seed ICE: `inference_engine` está **OFF** en todos los países.

Para activar en producción:

```sql
UPDATE compliance.country_features
SET enabled = true
WHERE feature_slug = 'inference_engine' AND country_code = 'MX';
```

---

## Integración en completado

`completeEvaluation()` (`evaluation-service.ts`):

1. QE scoring (sin cambios)
2. Verifica feature gate
3. Si habilitado → `runInference()`
4. Inserta `biomagnetic_results` con:
   - `user_recommendations` del IE
   - Campos ICE: `inference_engine_version`, `engine_snapshot`
5. Inserta `biomagnetic_therapist_extensions` con pares y patrones

---

## API clínica

| Método | Ruta                              | Acceso                          |
| ------ | --------------------------------- | ------------------------------- |
| GET    | `/api/therapist/evaluations/[id]` | `therapist` \| `psicorei_admin` |

Usa la vista `biomagnetic_results_therapist` (incluye `matched_pattern_ids`, `therapist_view`).

---

## Migraciones

| Archivo                              | Contenido                                            |
| ------------------------------------ | ---------------------------------------------------- |
| `00034_*`                            | Columnas ICE + `engine_snapshot`                     |
| `00037_inference_engine_release.sql` | Registra `ie-1.0.0`, RPC `public.is_feature_enabled` |

---

## Tests

```bash
npm test                              # incluye match-patterns.test.ts
npx tsx scripts/test-inference.ts     # smoke offline
```

---

## Separación Wellness vs Clinical

| Vista          | Tabla/vista                                       | Paciente | Terapeuta |
| -------------- | ------------------------------------------------- | -------- | --------- |
| WellnessReport | `biomagnetic_results` / `_user`                   | ✅       | —         |
| ClinicalReport | `biomagnetic_therapist_extensions` / `_therapist` | ❌       | ✅        |

---

## Pendiente (post-Fase 6)

- ~~UI terapeuta `/therapist/evaluations/[id]` (ClinicalReport)~~ ✅
- Admin ICE toggle para `inference_engine`
- Re-ejecutar inferencia sobre evaluaciones históricas
- Dosha inference module (paralelo ayurveda)

---

_Documento: Fase 6 Inference Engine · Psicorei · 2026_
