import type { Meta, StoryObj } from "@storybook/react";

import { PATIENT_BOTTOM_NAV } from "../../../../config/patient-navigation";
import { Text } from "../../atoms/text";
import { PatientAppShell } from "./PatientAppShell";

const meta: Meta<typeof PatientAppShell> = {
  title: "Templates/PatientAppShell",
  component: PatientAppShell,
  parameters: {
    layout: "fullscreen",
    viewport: { defaultViewport: "mobile" },
  },
};

export default meta;
type Story = StoryObj<typeof PatientAppShell>;

export const Default: Story = {
  args: {
    title: "Inicio",
    bottomNavItems: PATIENT_BOTTOM_NAV,
    activeNavId: "dashboard",
    children: (
      <Text variant="body">
        Contenido de pantalla — cualquier feature futura se monta aquí.
      </Text>
    ),
  },
};

export const WithBackButton: Story = {
  args: {
    ...Default.args,
    title: "Evaluación",
    showBack: true,
    activeNavId: "evaluation",
  },
};

export const Loading: Story = {
  args: {
    ...Default.args,
    loading: true,
    loadingMessage: "Preparando tu espacio…",
  },
};

export const OfflineBanner: Story = {
  args: {
    ...Default.args,
    globalBanner: "offline",
  },
};

export const WithFab: Story = {
  args: {
    ...Default.args,
    fab: (
      <button
        type="button"
        className="flex h-14 w-14 items-center justify-center rounded-[var(--ps-radius-full)] bg-[color:var(--ps-semantic-action-primary)] text-[color:var(--ps-neutral-950)] shadow-[var(--ps-shadow-3)]"
        aria-label="Acción principal"
      >
        +
      </button>
    ),
  },
};
