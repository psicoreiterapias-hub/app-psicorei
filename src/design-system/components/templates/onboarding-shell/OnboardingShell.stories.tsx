import type { Meta, StoryObj } from "@storybook/react";

import { OnboardingShell } from "./OnboardingShell";

const meta: Meta<typeof OnboardingShell> = {
  title: "Templates/OnboardingShell",
  component: OnboardingShell,
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj<typeof OnboardingShell>;

export const StepOne: Story = {
  args: {
    step: 1,
    stepLabel: "Paso 1 de 3",
    title: "Tu país e idioma",
    description: "Personalizamos formatos según tu ubicación.",
    children: <p className="text-sm text-muted-foreground">Formulario aquí</p>,
    footer: <button type="button">Continuar</button>,
  },
};
