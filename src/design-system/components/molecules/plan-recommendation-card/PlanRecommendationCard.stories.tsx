import type { Meta, StoryObj } from "@storybook/react";

import { PlanRecommendationCard } from "./PlanRecommendationCard";

const meta: Meta<typeof PlanRecommendationCard> = {
  title: "Molecules/PlanRecommendationCard",
  component: PlanRecommendationCard,
};

export default meta;
type Story = StoryObj<typeof PlanRecommendationCard>;

export const Default: Story = {
  args: {
    emoji: "💧",
    title: "Hidratación matinal",
    body: "Comienza el día con un vaso de agua a temperatura ambiente.",
    disclaimer: "Sugerencia orientativa de bienestar.",
  },
};
