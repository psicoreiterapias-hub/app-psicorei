import slugify from "slugify";

const slugOptions = {
  lower: true,
  strict: true,
  locale: "es",
};
export function toSlug(text: string, suffix?: string): string {
  const base = slugify(text.slice(0, 80), slugOptions) || "item";
  return suffix ? `${base}-${suffix}` : base;
}

/** Deterministic slug for draft imports — avoids global UNIQUE collisions. */
export function draftSlug(
  batchId: string,
  entity: "sym" | "pat",
  index: number
): string {
  const prefix = batchId.replace(/-/g, "").slice(0, 12);
  return `kb-${prefix}-${entity}-${String(index).padStart(5, "0")}`;
}

export function normalizeLabel(text: string): string {
  return text.trim().toLowerCase().replace(/\s+/g, " ");
}

export function chunkText(text: string, maxChars = 12000, overlap = 500): string[] {
  if (text.length <= maxChars) return [text];

  const chunks: string[] = [];
  let start = 0;

  while (start < text.length) {
    let end = Math.min(start + maxChars, text.length);

    if (end < text.length) {
      const breakAt = text.lastIndexOf("\n", end);
      if (breakAt > start + maxChars * 0.5) {
        end = breakAt;
      }
    }

    chunks.push(text.slice(start, end).trim());
    start = end - overlap;
    if (start < 0) start = 0;
    if (end >= text.length) break;
  }

  return chunks.filter(Boolean);
}

/** Map internal health problem text to user-facing wellness description */
export function sanitizeUserDescription(
  internalReference: string,
  wellnessArea: string
): string {
  const area = wellnessArea.trim();
  return `Patrón de atención en ${area}: señales reportadas que sugieren revisar hábitos de bienestar relacionados. (Referencia interna: ${internalReference.slice(0, 120)})`;
}
