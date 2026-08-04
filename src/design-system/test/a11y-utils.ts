import type AxeCore from "axe-core";
import { expect } from "vitest";
import { axe } from "vitest-axe";

export async function expectNoA11yViolations(
  container: HTMLElement,
  options?: AxeCore.RunOptions
): Promise<AxeCore.AxeResults> {
  const results = await axe(container, {
    rules: {
      "color-contrast": { enabled: false },
    },
    ...options,
  });
  expect(results.violations).toEqual([]);
  return results;
}
