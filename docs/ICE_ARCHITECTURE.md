# ICE — Internationalization & Compliance Engine

**Status:** Schema migrations `00026`–`00036` (approved architecture + enhancements)  
**Principle:** Psicorei provides **orientative wellness guidance** — not medical diagnosis or treatment.

---

## Improvements over base design

| Enhancement                      | Implementation                                                               |
| -------------------------------- | ---------------------------------------------------------------------------- |
| Disclaimer core + regional       | `disclaimer_core_versions` (append-only) + `disclaimer_regional_supplements` |
| Country feature toggles          | `compliance.country_features`                                                |
| Gradual rollout                  | `compliance.feature_flags` (+ `is_feature_enabled()`)                        |
| Engine versioning per evaluation | Columns + `engine_snapshot` JSON on evaluations/results                      |
| Regional formats                 | `regional_formats` (date, time, units, separators)                           |
| Geography hierarchy              | `regions` → `countries` → `country_subdivisions` → `cities`                  |

**Note:** `public.feature_flags` (migration 00004) remains for **plan/premium** gating.  
`compliance.feature_flags` handles **geographic rollout**.

---

## Migration order

| File                                       | Content                                                  |
| ------------------------------------------ | -------------------------------------------------------- |
| `00026_ice_schema_enums.sql`               | Schema `compliance`, enums                               |
| `00027_ice_geography.sql`                  | Region → Country → Subdivision → City                    |
| `00028_ice_locale_regional_formats.sql`    | Locales, currencies, regional formats, translations      |
| `00029_ice_disclaimers_legal.sql`          | Immutable disclaimer core + supplements + legal docs     |
| `00030_ice_consent_privacy.sql`            | Consents, privacy requests, plan_prices, country_configs |
| `00031_ice_country_config_features.sql`    | product_features, country_features, feature_flags        |
| `00032_ice_therapists.sql`                 | Therapist international directory                        |
| `00033_ice_profiles_extension.sql`         | Extend `profiles`, billing country/currency              |
| `00034_ice_evaluation_engine_versions.sql` | KB / questionnaire / inference version tracking          |
| `00035_ice_rls.sql`                        | Row Level Security                                       |
| `00036_ice_seed.sql`                       | Launch catalog (MX, US, BO, CO, CL, AR, EU…)             |

---

## Feature resolution

```
enabled = country_features.enabled
       AND feature_flags rollout (global or country, % hash)
```

Use `compliance.is_feature_enabled(slug, country_code, user_id)` from app layer.

---

## Disclaimer assembly

```
full_text = disclaimer_core_versions.body
          + disclaimer_regional_supplements.supplement (optional)
```

Use `compliance.resolve_disclaimer_text(slug, country, locale)`.

Core text **cannot be UPDATE/DELETE** — new locale/version = new INSERT.

---

## Evaluation engine snapshot

On `biomagnetic_evaluations` INSERT, trigger fills:

- `kb_import_batch_id`, `kb_fingerprint`, `kb_version_label`
- `questionnaire_version`, `questionnaire_engine_version`
- `inference_engine_version` (NULL until Inference Engine ships)
- `engine_snapshot` JSON

Same fields copied to `biomagnetic_results` at completion (application layer).

---

## Roadmap (post-schema)

1. **Apply migrations** to Supabase remote
2. **UI/UX design** — registration, consent gate, settings/privacy, admin compliance CMS, i18n shell
3. **ICE-1 app layer** — next-intl, consent middleware, profile registration fields
4. **Inference Engine** — only after UX/consent/i18n foundation is approved

---

## Admin panel (future routes)

- `/admin/compliance/countries`
- `/admin/compliance/legal`
- `/admin/compliance/disclaimers` (supplements only — core is migration-controlled)
- `/admin/compliance/features`
- `/admin/compliance/translations`

No code deploy required to add a country: admin catalog + publish config.
