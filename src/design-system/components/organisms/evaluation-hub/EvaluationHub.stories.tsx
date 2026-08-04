import type { Meta, StoryObj } from "@storybook/react";

import { EvaluationHub } from "./EvaluationHub";

const meta: Meta<typeof EvaluationHub> = {
  title: "Organisms/EvaluationHub",
  component: EvaluationHub,
};

export default meta;
type Story = StoryObj<typeof EvaluationHub>;

export const Default: Story = {
  args: {
    biomagnetic: {
      title: "Bienestar integral",
      subtitle: "Evaluación biomagnética orientativa",
      duration: "~15 min · 12 secciones",
      actionLabel: "Iniciar",
      href: "/app/evaluation/biomagnetic",
    },
    dosha: {
      title: "Constitución Dosha",
      subtitle: "Conoce tu tendencia ayurvédica",
      duration: "~8 min",
      actionLabel: "Iniciar",
      comingSoonLabel: "Próximamente",
      enabled: false,
    },
    disclaimer:
      "Las evaluaciones son orientativas y no constituyen diagnóstico médico.",
  },
};
