"use client";

import { useEffect, useState } from "react";

import { cn } from "../../../utilities/cn";
import { GlobalStateBanner } from "../global-state-banner";

export interface DisclaimerBannerProps {
  message: string;
  storageKey?: string;
  className?: string;
}

export function DisclaimerBanner({
  message,
  storageKey = "ps-disclaimer-dismissed",
  className,
}: DisclaimerBannerProps) {
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setDismissed(window.sessionStorage.getItem(storageKey) === "1");
  }, [storageKey]);

  if (dismissed) return null;

  return (
    <GlobalStateBanner
      variant="info"
      title={message}
      message=""
      className={cn(className)}
      onDismiss={() => {
        window.sessionStorage.setItem(storageKey, "1");
        setDismissed(true);
      }}
    />
  );
}
