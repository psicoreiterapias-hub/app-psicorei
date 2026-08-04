import type { Meta, StoryObj } from "@storybook/react";

import { Chip } from "./Chip";

const meta: Meta<typeof Chip> = {
  title: "Atoms/Chip",
  component: Chip,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof Chip>;

export const Default: Story = {
  args: { children: "Te duele la panza" },
};

export const Selected: Story = {
  args: { children: "Seleccionado", selected: true },
};

export const Dismissible: Story = {
  args: { children: "Filtro", dismissible: true, selected: true },
};

export const Disabled: Story = {
  args: { children: "No disponible", disabled: true },
};
