import type { Meta, StoryObj } from "@storybook/react";

import { Badge } from "./Badge";

const meta: Meta<typeof Badge> = {
  title: "Atoms/Badge",
  component: Badge,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof Badge>;

export const Default: Story = { args: { children: "Neutral" } };
export const Variants: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      {(["neutral", "primary", "success", "warning", "error", "clinical"] as const).map(
        (v) => (
          <Badge key={v} variant={v}>
            {v}
          </Badge>
        )
      )}
    </div>
  ),
};
