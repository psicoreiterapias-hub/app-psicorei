import type { Meta, StoryObj } from "@storybook/react";

import { EMPTY_STATE_PRESETS, EmptyState } from "./EmptyState";

const meta: Meta<typeof EmptyState> = {
  title: "Molecules/EmptyState",
  component: EmptyState,
};

export default meta;
type Story = StoryObj<typeof EmptyState>;

export const Default: Story = {
  args: {
    title: "Empieza cuando quieras",
    description: "No hay prisa. Estamos aquí para acompañarte.",
    action: { label: "Continuar", onClick: () => undefined },
  },
};

export const NoHistory: Story = {
  args: {
    illustration: EMPTY_STATE_PRESETS.noHistory.illustration,
    title: EMPTY_STATE_PRESETS.noHistory.title,
    description: EMPTY_STATE_PRESETS.noHistory.description,
    action: {
      label: EMPTY_STATE_PRESETS.noHistory.actionLabel,
      onClick: () => undefined,
    },
  },
};

export const Offline: Story = {
  args: {
    illustration: EMPTY_STATE_PRESETS.offline.illustration,
    title: EMPTY_STATE_PRESETS.offline.title,
    description: EMPTY_STATE_PRESETS.offline.description,
    action: {
      label: EMPTY_STATE_PRESETS.offline.actionLabel,
      onClick: () => undefined,
    },
  },
};
