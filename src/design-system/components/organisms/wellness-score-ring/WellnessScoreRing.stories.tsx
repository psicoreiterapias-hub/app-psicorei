import type { Meta, StoryObj } from "@storybook/react";

import { WellnessScoreRing } from "./WellnessScoreRing";

const meta: Meta<typeof WellnessScoreRing> = {
  title: "Organisms/WellnessScoreRing",
  component: WellnessScoreRing,
};

export default meta;
type Story = StoryObj<typeof WellnessScoreRing>;

export const Default: Story = {
  args: {
    score: 72,
    label: "Tu bienestar",
    subtitle: "Última evaluación: hace 3 días",
  },
};
