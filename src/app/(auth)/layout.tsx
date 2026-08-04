import { Container } from "@/design-system";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-[color:var(--ps-semantic-background-default)] px-[var(--ps-space-4)] py-[var(--ps-space-8)]">
      <Container size="xs">{children}</Container>
    </div>
  );
}
