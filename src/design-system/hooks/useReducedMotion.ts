"use client";

import { useMotionContext } from "../providers/MotionProvider";

export function useReducedMotion() {
  const { motion, prefersReduced } = useMotionContext();
  return { reduced: motion === "reduced", prefersReduced };
}

export function useMotionDuration(
  token: "instant" | "fast" | "normal" | "slow" | "slower"
): string {
  const { duration } = useMotionContext();
  return duration(token);
}
