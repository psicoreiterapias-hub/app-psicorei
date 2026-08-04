import { cn } from "../../../utilities/cn";
import { Surface } from "../../atoms/surface";
import { Text } from "../../atoms/text";

export interface LocaleFormatPreviewProps {
  title: string;
  dateLabel: string;
  timeLabel: string;
  currencyLabel: string;
  className?: string;
}

export function LocaleFormatPreview({
  title,
  dateLabel,
  timeLabel,
  currencyLabel,
  className,
}: LocaleFormatPreviewProps) {
  return (
    <Surface
      elevation={1}
      padding="sm"
      className={cn("space-y-[var(--ps-space-2)]", className)}
    >
      <Text variant="overline" color="muted">
        {title}
      </Text>
      <div className="space-y-1">
        <Text variant="body-sm">{dateLabel}</Text>
        <Text variant="body-sm">{timeLabel}</Text>
        <Text variant="body-sm">{currencyLabel}</Text>
      </div>
    </Surface>
  );
}
