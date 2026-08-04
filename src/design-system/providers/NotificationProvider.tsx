"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";

export type NotificationVariant = "info" | "success" | "warning" | "error" | "neutral";

export type NotificationPresentation = "toast" | "snackbar" | "banner";

export interface NotificationPayload {
  id?: string;
  presentation: NotificationPresentation;
  variant?: NotificationVariant;
  title?: string;
  message: string;
  action?: { label: string; onClick: () => void };
  dismissible?: boolean;
  duration?: number;
}

export interface NotificationItem extends NotificationPayload {
  id: string;
}

interface NotificationContextValue {
  toasts: NotificationItem[];
  banners: NotificationItem[];
  show: (payload: NotificationPayload) => string;
  dismiss: (id: string) => void;
  dismissAll: () => void;
}

const NotificationContext = createContext<NotificationContextValue | null>(null);

let idCounter = 0;

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<NotificationItem[]>([]);
  const [banners, setBanners] = useState<NotificationItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((t) => t.filter((x) => x.id !== id));
    setBanners((b) => b.filter((x) => x.id !== id));
  }, []);

  const show = useCallback(
    (payload: NotificationPayload): string => {
      const id = payload.id ?? `notification-${++idCounter}`;
      const item: NotificationItem = { ...payload, id };

      if (payload.presentation === "banner") {
        setBanners([item]);
        return id;
      }

      setToasts((prev) => {
        const next = [...prev, item];
        return next.slice(-3);
      });

      if (payload.presentation === "toast" && payload.duration !== 0) {
        const ms = payload.duration ?? 3000;
        window.setTimeout(() => dismiss(id), ms);
      }

      return id;
    },
    [dismiss]
  );

  const dismissAll = useCallback(() => {
    setToasts([]);
    setBanners([]);
  }, []);

  const value = useMemo(
    () => ({ toasts, banners, show, dismiss, dismissAll }),
    [toasts, banners, show, dismiss, dismissAll]
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotificationContext(): NotificationContextValue {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error("useNotificationContext requires NotificationProvider");
  }
  return ctx;
}
