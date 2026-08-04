import type { Meta, StoryObj } from "@storybook/react";

import { PATIENT_BOTTOM_NAV } from "../../../../config/patient-navigation";
import { BottomNavigation } from "./BottomNavigation";

const meta: Meta<typeof BottomNavigation> = {
  title: "Organisms/BottomNavigation",
  component: BottomNavigation,
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj<typeof BottomNavigation>;

export const PatientNav: Story = {
  render: () => (
    <div className="min-h-[200px]">
      <BottomNavigation items={PATIENT_BOTTOM_NAV} activeId="evaluation" />
    </div>
  ),
};
