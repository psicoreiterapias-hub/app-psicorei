import { RoutePlaceholder } from "@/components/layouts/route-placeholder";

export default function PatientDashboardPlaceholderPage() {
  return (
    <RoutePlaceholder
      routeName="/app/dashboard"
      illustration="default"
      title="Tu espacio de bienestar"
      description="El dashboard se implementará en el siguiente sprint. La navegación y el shell ya están listos."
      actionLabel="Explorar evaluación"
    />
  );
}
