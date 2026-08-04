import { RoutePlaceholder } from "@/components/layouts/route-placeholder";
import { EMPTY_STATE_PRESETS } from "@/design-system";

export default function PatientHistoryPlaceholderPage() {
  return (
    <RoutePlaceholder
      routeName="/app/history"
      illustration={EMPTY_STATE_PRESETS.noHistory.illustration}
      title={EMPTY_STATE_PRESETS.noHistory.title}
      description={EMPTY_STATE_PRESETS.noHistory.description}
      actionLabel={EMPTY_STATE_PRESETS.noHistory.actionLabel}
    />
  );
}
