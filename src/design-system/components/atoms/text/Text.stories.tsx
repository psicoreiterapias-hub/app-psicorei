import type { Meta, StoryObj } from "@storybook/react";

import { Text } from "./Text";

const meta: Meta<typeof Text> = {
  title: "Atoms/Text",
  component: Text,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof Text>;

export const Default: Story = {
  args: { children: "Texto body por defecto", variant: "body" },
};

export const AllVariants: Story = {
  render: () => (
    <div className="flex max-w-md flex-col gap-2">
      <Text variant="display-sm">Display</Text>
      <Text variant="heading">Heading</Text>
      <Text variant="title">Title</Text>
      <Text variant="subtitle">Subtitle</Text>
      <Text variant="body">Body</Text>
      <Text variant="caption">Caption</Text>
      <Text variant="overline">Overline</Text>
    </div>
  ),
};

export const SemanticColors: Story = {
  render: () => (
    <div className="flex flex-col gap-1">
      <Text color="success">Success text</Text>
      <Text color="warning">Warning text</Text>
      <Text color="error">Error text</Text>
      <Text color="muted">Muted text</Text>
    </div>
  ),
};
