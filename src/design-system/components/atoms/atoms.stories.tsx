import type { Meta, StoryObj } from "@storybook/react";

import { Avatar } from "./avatar";
import { Box } from "./box";
import { Container } from "./container";
import { Divider } from "./divider";
import { Flex } from "./flex";
import { Icon } from "./icon";
import { IconButton } from "./icon-button";
import { Label } from "./label";
import { Progress } from "./progress";
import { Skeleton } from "./skeleton";
import { Spinner } from "./spinner";
import { Stack } from "./stack";
import { Surface } from "./surface";

const meta: Meta = {
  title: "Atoms/Layout & Feedback",
  tags: ["autodocs"],
};

export default meta;

export const BoxDefault: StoryObj = {
  render: () => <Box className="p-4">Box content</Box>,
};

export const StackDefault: StoryObj = {
  render: () => (
    <Stack gap="md">
      <Box>Item 1</Box>
      <Box>Item 2</Box>
    </Stack>
  ),
};

export const FlexDefault: StoryObj = {
  render: () => (
    <Flex gap="md">
      <Box>A</Box>
      <Box>B</Box>
    </Flex>
  ),
};

export const SurfaceDefault: StoryObj = {
  render: () => <Surface>Surface elevated</Surface>,
};

export const ContainerDefault: StoryObj = {
  render: () => <Container size="sm">Max width container</Container>,
};

export const DividerDefault: StoryObj = {
  render: () => <Divider />,
};

export const SpinnerDefault: StoryObj = {
  render: () => <Spinner />,
};

export const SkeletonDefault: StoryObj = {
  render: () => (
    <Stack gap="sm" className="w-64">
      <Skeleton variant="text" />
      <Skeleton variant="rect" height={80} />
    </Stack>
  ),
};

export const ProgressDefault: StoryObj = {
  render: () => <Progress value={65} showValueText label="Paso 3 de 5" />,
};

export const LabelDefault: StoryObj = {
  render: () => <Label htmlFor="x">Nombre</Label>,
};

export const AvatarDefault: StoryObj = {
  render: () => <Avatar fallback="Psicorei" size="lg" />,
};

export const IconDefault: StoryObj = {
  render: () => <Icon name="heart" size="lg" />,
};

export const IconButtonDefault: StoryObj = {
  render: () => <IconButton icon="settings" aria-label="Configuración" />,
};
