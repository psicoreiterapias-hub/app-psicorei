import { RoutePlaceholder } from "@/components/layouts/route-placeholder";
import { EMPTY_STATE_PRESETS } from "@/design-system";

export default function PatientEvaluationPlaceholderPage() {
  return (
    <RoutePlaceholder
      routeName="/app/evaluation"
      illustration={EMPTY_STATE_PRESETS.noEvaluations.illustration}
      title={EMPTY_STATE_PRESETS.noEvaluations.title}
      description={EMPTY_STATE_PRESETS.noEvaluations.description}
      actionLabel={EMPTY_STATE_PRESETS.noEvaluations.actionLabel}
    />
  );
}
