"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";

export interface DialogRequest {
  id: string;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "default" | "danger";
  onConfirm?: () => void;
  onCancel?: () => void;
}

interface DialogContextValue {
  queue: DialogRequest[];
  open: (req: Omit<DialogRequest, "id">) => string;
  close: (id: string) => void;
}

const DialogContext = createContext<DialogContextValue | null>(null);

let dialogId = 0;

export function DialogProvider({ children }: { children: React.ReactNode }) {
  const [queue, setQueue] = useState<DialogRequest[]>([]);

  const close = useCallback((id: string) => {
    setQueue((q) => q.filter((d) => d.id !== id));
  }, []);

  const open = useCallback((req: Omit<DialogRequest, "id">): string => {
    const id = `dialog-${++dialogId}`;
    setQueue((q) => [...q, { ...req, id }]);
    return id;
  }, []);

  const value = useMemo(() => ({ queue, open, close }), [queue, open, close]);

  return <DialogContext.Provider value={value}>{children}</DialogContext.Provider>;
}

export function useDialogContext(): DialogContextValue {
  const ctx = useContext(DialogContext);
  if (!ctx) {
    throw new Error("useDialogContext requires DialogProvider");
  }
  return ctx;
}
