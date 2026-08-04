import { RoutePlaceholder } from "@/components/layouts/route-placeholder";
import { EMPTY_STATE_PRESETS } from "@/design-system";

export default function PatientResultsPlaceholderPage() {
  return (
    <RoutePlaceholder
      routeName="/app/results"
      illustration={EMPTY_STATE_PRESETS.noResults.illustration}
      title={EMPTY_STATE_PRESETS.noResults.title}
      description={EMPTY_STATE_PRESETS.noResults.description}
      actionLabel={EMPTY_STATE_PRESETS.noResults.actionLabel}
    />
  );
}
