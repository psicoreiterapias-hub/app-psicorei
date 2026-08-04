import { createHash } from "crypto";

import { EMOTIONAL_CORE_VERSION } from "../plain-language/ensure-emotional-core";
import { URINARY_CORE_VERSION } from "../plain-language/ensure-urinary-core";
import { PLAIN_LANGUAGE_VERSION } from "../plain-language/resolve-question";
import type { KbSymptomRow } from "../schema/question-config";

export const SECTION_ROUTING_VERSION = "sr-1.0.0";

/** Stable hash of active KB + plain-language + core sections — new version when any changes. */
export function computeKbFingerprint(
  batchId: string | null,
  symptoms: Pick<KbSymptomRow, "id" | "version" | "updated_at">[]
): string {
  const sorted = [...symptoms].sort((a, b) => a.id.localeCompare(b.id));
  const payload = [
    batchId ?? "none",
    PLAIN_LANGUAGE_VERSION,
    EMOTIONAL_CORE_VERSION,
    URINARY_CORE_VERSION,
    SECTION_ROUTING_VERSION,
    ...sorted.map((s) => `${s.id}:${s.version}:${s.updated_at}`),
  ].join("|");

  return createHash("sha256").update(payload).digest("hex").slice(0, 32);
}
