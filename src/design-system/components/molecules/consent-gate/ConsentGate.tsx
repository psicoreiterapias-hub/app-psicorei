"use client";

import { cn } from "../../../utilities/cn";
import { Button } from "../../atoms/button";
import { Icon } from "../../atoms/icon";
import { Text } from "../../atoms/text";
import { ConsentChecklist, type ConsentItem } from "../consent-checklist";
import { LegalDocumentViewer } from "../legal-document-viewer";

export interface ConsentGateProps {
  title: string;
  documentContent: string;
  disclaimer: string;
  items: ConsentItem[];
  submitLabel: string;
  onSubmit: () => void;
  loading?: boolean;
  className?: string;
}

export function ConsentGate({
  title,
  documentContent,
  disclaimer,
  items,
  submitLabel,
  onSubmit,
  loading = false,
  className,
}: ConsentGateProps) {
  const requiredMet = items
    .filter((item) => item.required)
    .every((item) => item.checked);

  return (
    <div
      className={cn(
        "fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-[var(--ps-space-4)] sm:items-center",
        className
      )}
      role="dialog"
      aria-modal="true"
      aria-labelledby="consent-gate-title"
    >
      <div className="w-full max-w-md rounded-[var(--ps-radius-xl)] bg-[color:var(--ps-semantic-surface-default)] p-[var(--ps-space-6)] shadow-[var(--ps-shadow-3)]">
        <Text
          id="consent-gate-title"
          variant="title"
          className="mb-[var(--ps-space-4)]"
        >
          {title}
        </Text>
        <LegalDocumentViewer
          content={documentContent}
          className="mb-[var(--ps-space-4)]"
        />
        <ConsentChecklist items={items} className="mb-[var(--ps-space-4)]" />
        <div className="mb-[var(--ps-space-4)] flex gap-[var(--ps-space-2)] rounded-[var(--ps-radius-md)] bg-[color:var(--ps-semantic-background-subtle)] p-[var(--ps-space-3)]">
          <Icon name="info" size="sm" className="mt-0.5 shrink-0" aria-hidden />
          <Text variant="helper" color="muted">
            {disclaimer}
          </Text>
        </div>
        <Button
          className="w-full"
          loading={loading}
          disabled={!requiredMet}
          onClick={onSubmit}
        >
          {submitLabel}
        </Button>
      </div>
    </div>
  );
}
