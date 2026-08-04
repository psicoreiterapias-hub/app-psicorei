import { cn } from "../../../utilities/cn";
import { Surface } from "../../atoms/surface";
import { Text } from "../../atoms/text";

export interface LegalDocumentViewerProps {
  title?: string;
  content: string;
  className?: string;
}

export function LegalDocumentViewer({
  title,
  content,
  className,
}: LegalDocumentViewerProps) {
  return (
    <Surface
      elevation={1}
      padding="sm"
      className={cn("max-h-48 overflow-y-auto", className)}
      role="region"
      aria-label={title ?? "Documento legal"}
    >
      {title ? (
        <Text variant="overline" color="muted" className="mb-[var(--ps-space-2)]">
          {title}
        </Text>
      ) : null}
      <Text variant="body-sm" color="muted" className="whitespace-pre-wrap">
        {content}
      </Text>
    </Surface>
  );
}
