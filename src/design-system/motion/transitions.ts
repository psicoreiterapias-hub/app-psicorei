/** Motion language — durations 180–300ms, calm easing, reduced-motion aware */

export const MOTION_DURATION = {
  instant: "var(--ps-motion-duration-instant)",
  fast: "var(--ps-motion-duration-fast)",
  normal: "var(--ps-motion-duration-normal)",
  slow: "var(--ps-motion-duration-slow)",
} as const;

export const MOTION_EASING = {
  default: "var(--ps-motion-ease-default)",
  enter: "var(--ps-motion-ease-enter)",
  exit: "var(--ps-motion-ease-exit)",
} as const;

export type PageTransitionVariant =
  "push" | "back" | "modal" | "bottom-sheet" | "fade" | "slide";

export const PAGE_TRANSITION_CLASS: Record<PageTransitionVariant, string> = {
  push: "ps-page-transition ps-page-transition--push",
  back: "ps-page-transition ps-page-transition--back",
  modal: "ps-page-transition ps-page-transition--modal",
  "bottom-sheet": "ps-page-transition ps-page-transition--bottom-sheet",
  fade: "ps-page-transition ps-page-transition--fade",
  slide: "ps-page-transition ps-page-transition--slide",
};

export const OVERLAY_TRANSITION_CLASS = "ps-overlay-transition";
