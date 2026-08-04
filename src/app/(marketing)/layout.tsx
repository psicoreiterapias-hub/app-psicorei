import { Container } from "@/design-system";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-[100dvh] bg-[color:var(--ps-semantic-background-default)] px-[var(--ps-space-4)] py-[var(--ps-space-8)] pt-[max(var(--ps-space-8),env(safe-area-inset-top))]">
      <Container size="sm">{children}</Container>
    </div>
  );
}
