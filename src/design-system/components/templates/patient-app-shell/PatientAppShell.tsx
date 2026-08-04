"use client";

import { PageTransition } from "../../../motion/PageTransition";
import type { PageTransitionVariant } from "../../../motion/transitions";
import { cn } from "../../../utilities/cn";
import type { GlobalStateVariant } from "../../molecules/global-state-banner";
import { GlobalStateBanner } from "../../molecules/global-state-banner";
import { LoadingOverlay } from "../../molecules/loading-overlay";
import type { BottomNavItem } from "../../organisms/bottom-navigation";
import { BottomNavigation } from "../../organisms/bottom-navigation";
import { DialogHost } from "../../organisms/dialog-host";
import { NotificationHost } from "../../organisms/notification-host";
import { TopBar } from "../../organisms/top-bar";

export interface PatientAppShellProps {
  title: string;
  children: React.ReactNode;
  bottomNavItems: BottomNavItem[];
  activeNavId: string;
  showBack?: boolean | undefined;
  backHref?: string | undefined;
  onBack?: (() => void) | undefined;
  showBottomNav?: boolean | undefined;
  showTopBar?: boolean | undefined;
  globalBanner?: GlobalStateVariant | undefined;
  loading?: boolean | undefined;
  loadingMessage?: string | undefined;
  transition?: PageTransitionVariant | undefined;
  fab?: React.ReactNode;
  className?: string | undefined;
}

export function PatientAppShell({
  title,
  children,
  bottomNavItems,
  activeNavId,
  showBack = false,
  backHref,
  onBack,
  showBottomNav = true,
  showTopBar = true,
  globalBanner,
  loading = false,
  loadingMessage,
  transition = "fade",
  fab,
  className,
}: PatientAppShellProps) {
  return (
    <div
      className={cn(
        "relative flex min-h-[100dvh] flex-col bg-[color:var(--ps-semantic-background-default)]",
        className
      )}
    >
      {globalBanner ? <GlobalStateBanner variant={globalBanner} /> : null}
      <NotificationHost />

      {showTopBar ? (
        <TopBar
          title={title}
          showBack={showBack}
          backHref={backHref}
          onBack={onBack}
          avatarHref="/app/profile"
        />
      ) : null}

      <main
        className={cn(
          "relative mx-auto flex w-full max-w-[length:var(--ps-grid-container-lg)] flex-1 flex-col",
          "px-[var(--ps-space-4)] pb-[calc(5.5rem+env(safe-area-inset-bottom))] pt-[var(--ps-space-4)]",
          !showBottomNav && "pb-[var(--ps-space-6)]"
        )}
      >
        <PageTransition variant={transition}>{children}</PageTransition>
        <LoadingOverlay visible={loading} message={loadingMessage} />
      </main>

      {fab ? (
        <div className="pointer-events-none fixed bottom-[calc(5.75rem+env(safe-area-inset-bottom))] right-[var(--ps-space-4)] z-[var(--ps-z-raised)]">
          <div className="pointer-events-auto">{fab}</div>
        </div>
      ) : null}

      {showBottomNav ? (
        <BottomNavigation items={bottomNavItems} activeId={activeNavId} />
      ) : null}

      <DialogHost />
    </div>
  );
}
