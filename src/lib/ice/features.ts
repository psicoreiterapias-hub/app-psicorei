import type { SupabaseClient } from "@supabase/supabase-js";

const FEATURE_SLUG = "inference_engine";

/**
 * Returns true when inference should run for this user.
 * Dev override: INFERENCE_ENGINE_ENABLED=true in env.
 * Production: compliance.is_feature_enabled RPC (country + rollout).
 */
export async function isInferenceEngineEnabled(
  supabase: SupabaseClient,
  userId: string,
  countryCode: string | null | undefined
): Promise<boolean> {
  if (process.env.INFERENCE_ENGINE_ENABLED === "true") {
    return true;
  }

  if (!countryCode) {
    return false;
  }

  const { data, error } = await supabase.rpc("is_feature_enabled", {
    p_feature_slug: FEATURE_SLUG,
    p_country_code: countryCode,
    p_user_id: userId,
  });

  if (error) {
    return false;
  }

  return Boolean(data);
}
