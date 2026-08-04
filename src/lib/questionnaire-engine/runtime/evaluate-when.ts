import type { WhenCondition } from "../schema/question-config";

export interface QuestionResponseValue {
  primary?: { value?: boolean | number | string | null };
  followups?: Record<string, boolean | number | string | null>;
}

function getByPath(obj: Record<string, unknown>, path: string): unknown {
  const parts = path.split(".");
  let current: unknown = obj;
  for (const part of parts) {
    if (current == null || typeof current !== "object") return undefined;
    current = (current as Record<string, unknown>)[part];
  }
  return current;
}

export function evaluateWhen(
  when: WhenCondition,
  response: QuestionResponseValue
): boolean {
  const flat: Record<string, unknown> = {
    primary: response.primary ?? {},
    ...(response.followups ?? {}),
  };

  const val = getByPath(flat, when.path);

  if (when.eq !== undefined) return val === when.eq;
  if (when.neq !== undefined) return val !== when.neq;
  if (when.gt !== undefined && typeof val === "number") return val > when.gt;
  if (when.gte !== undefined && typeof val === "number") return val >= when.gte;

  return Boolean(val);
}

export function visibleFollowups(
  response: QuestionResponseValue,
  followups: { id: string; when: WhenCondition }[]
): string[] {
  return followups.filter((f) => evaluateWhen(f.when, response)).map((f) => f.id);
}
