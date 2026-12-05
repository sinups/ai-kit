"use client";

import { useState, type ReactNode } from "react";
import { Button, Divider, Group, Paper, Stack, Text } from "@mantine/core";
import { IconCheck } from "@tabler/icons-react";
import { Spinner, SpiralLoader } from "@sinups/ai-kit";

const SPINNER_SIZES = [12, 14, 16, 20];
const SPIRAL_SIZES = [12, 16, 24, 32];

function Sized({ size, children }: { size: number; children: ReactNode }) {
  return (
    <Stack gap={8} align="center">
      <Group h={32} align="center" justify="center">
        {children}
      </Group>
      <Text size="xs" c="dimmed" ff="monospace">
        {size}
      </Text>
    </Stack>
  );
}

const CHECKS = [
  { id: "types", name: "Type check", time: "12s" },
  { id: "lint", name: "Lint", time: "8s" },
  { id: "unit", name: "Unit tests" },
  { id: "eval", name: "Eval suite" },
];

function RunChecks() {
  const [running, setRunning] = useState(true);
  const done = running ? 2 : CHECKS.length;
  return (
    <Paper withBorder w={360} maw="100%">
      <Group justify="space-between" wrap="nowrap" px="md" py="xs">
        <Group gap={6} wrap="nowrap">
          <Text size="sm" fw={500}>
            Checks
          </Text>
          <Text size="sm" c="dimmed">
            {done}/{CHECKS.length}
          </Text>
        </Group>
        <Button
          size="sm"
          variant="default"
          miw={96}
          aria-busy={running}
          c={running ? "dimmed" : undefined}
          leftSection={running ? <Spinner /> : undefined}
          onClick={() => setRunning((value) => !value)}
        >
          {running ? "Running" : "Run again"}
        </Button>
      </Group>
      {CHECKS.map((check, index) => {
        const finished = !running || index < done;
        return (
          <Stack key={check.id} gap={0}>
            <Divider />
            <Group gap={10} h={40} px="md" wrap="nowrap">
              <Text c="dimmed" lh={0}>
                {finished ? <IconCheck size={16} aria-hidden /> : <Spinner size={16} />}
              </Text>
              <Text size="sm" flex={1} truncate>
                {check.name}
              </Text>
              {finished && check.time && (
                <Text size="sm" c="dimmed" ff="monospace">
                  {check.time}
                </Text>
              )}
            </Group>
          </Stack>
        );
      })}
    </Paper>
  );
}

function SaveButton() {
  const [saving, setSaving] = useState(true);
  return (
    <Button
      size="sm"
      miw={104}
      aria-busy={saving}
      leftSection={saving ? <Spinner /> : undefined}
      onClick={() => setSaving((value) => !value)}
    >
      {saving ? "Saving" : "Save"}
    </Button>
  );
}

export function renderSpinnerPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "Spinner/sizes":
      return (
        <Group gap="xl" align="flex-start" c="dimmed">
          {SPINNER_SIZES.map((size) => (
            <Sized key={size} size={size}>
              <Spinner size={size} />
            </Sized>
          ))}
        </Group>
      );
    case "Spinner/status-row":
      return (
        <Stack gap={0} w={320} maw="100%">
          <Group gap={10} h={40} wrap="nowrap">
            <Text c="dimmed" lh={0}>
              <Spinner size={16} />
            </Text>
            <Text size="sm" truncate>
              Indexing the repository
            </Text>
          </Group>
          <Group gap={10} h={40} wrap="nowrap">
            <Text c="dimmed" lh={0}>
              <Spinner size={16} />
            </Text>
            <Text size="sm" truncate>
              Running the migration for the billing tables in the staging database
            </Text>
          </Group>
        </Stack>
      );
    case "Spinner/button":
      return (
        <Stack gap="lg" align="flex-start">
          <RunChecks />
          <SaveButton />
        </Stack>
      );
    case "Spinner/label":
      return (
        <Group gap="xl">
          <Text c="dimmed" lh={0}>
            <Spinner size={16} label="Loading the conversation" />
          </Text>
          <Text size="sm" c="dimmed">
            Alone on screen: the label is what a screen reader announces
          </Text>
        </Group>
      );
    case "Spinner/color":
      return (
        <Group gap="xl">
          <Text c="dimmed" lh={0}>
            <Spinner size={16} />
          </Text>
          <Text c="blue" lh={0}>
            <Spinner size={16} />
          </Text>
          <Text c="red" lh={0}>
            <Spinner size={16} />
          </Text>
        </Group>
      );
    case "SpiralLoader/sizes":
      return (
        <Group gap="xl" align="flex-start">
          {SPIRAL_SIZES.map((size) => (
            <Sized key={size} size={size}>
              <SpiralLoader size={size} />
            </Sized>
          ))}
        </Group>
      );
    case "SpiralLoader/inline":
      return (
        <Stack gap="md" w="100%" maw={320} mx="auto">
          <Group gap={8} wrap="nowrap">
            <SpiralLoader size={12} />
            <Text size="sm" c="dimmed">
              Thinking
            </Text>
          </Group>
          <Group gap={8} wrap="nowrap">
            <SpiralLoader size={12} />
            <Text size="sm" c="dimmed" truncate w={0} flex={1}>
              Reading the design notes and comparing them with the current tokens
            </Text>
          </Group>
        </Stack>
      );
    case "SpiralLoader/label":
      return <SpiralLoader size={24} label="The assistant is thinking" />;
    default:
      return undefined;
  }
}
