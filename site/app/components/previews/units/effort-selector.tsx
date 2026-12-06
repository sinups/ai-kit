"use client";

import { useState, type ReactNode } from "react";
import { Divider, Group, Paper, Stack, Text } from "@mantine/core";
import { EffortSelector, type EffortLevel, type EffortLevelValue } from "@sinups/ai-kit";
import { NarrowFrame, WideFrame } from "@/app/components/previews/frames";

const LONG_LEVELS: EffortLevel[] = [
  { value: "low", label: "Low effort", description: "Fastest answers, minimal reasoning" },
  { value: "medium", label: "Medium (recommended)", description: "Balanced speed and depth" },
  { value: "high", label: "High reasoning effort", description: "Thinks longer on harder problems" },
  { value: "max", label: "Maximum", description: "Deepest reasoning, slowest and most expensive" },
];

const CUSTOM_LEVELS: EffortLevel[] = [
  { value: "quick", label: "Quick" },
  { value: "standard", label: "Standard", description: "Reads the files it needs before answering" },
  { value: "deep", label: "Deep", description: "Plans, checks its work and runs the tests" },
];

function Labeled({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Stack gap={6}>
      <Text size="xs" c="dimmed">
        {label}
      </Text>
      {children}
    </Stack>
  );
}

const REVIEW_LEVELS: EffortLevel[] = [
  { value: "skim", label: "Skim" },
  { value: "read", label: "Read" },
  { value: "verify", label: "Verify", description: "Runs the tests before it answers" },
];

function ModelSettingsCard() {
  const [effort, setEffort] = useState<EffortLevelValue>("high");
  const [review, setReview] = useState<EffortLevelValue>("verify");
  const [composer, setComposer] = useState<EffortLevelValue>("medium");
  return (
    <div className="flex w-full justify-center">
      <Paper variant="card" p="lg" w={440} maw="100%">
        <Stack gap="md">
          <EffortSelector value={effort} onChange={setEffort} breakpoint={300} />
          <Divider />
          <EffortSelector
            value={review}
            onChange={setReview}
            levels={REVIEW_LEVELS}
            breakpoint={300}
            labels={{ label: "Code review depth" }}
          />
          <Divider />
          <Group justify="space-between" wrap="nowrap">
            <Text size="sm">In the composer toolbar</Text>
            <EffortSelector variant="inline" value={composer} onChange={setComposer} />
          </Group>
        </Stack>
      </Paper>
    </div>
  );
}

function WideAndNarrow() {
  const [effort, setEffort] = useState<EffortLevelValue>("high");
  const [thinking, setThinking] = useState(true);
  return (
    <div className="flex w-full flex-col gap-6">
      <WideFrame className="p-4">
        <EffortSelector value={effort} onChange={setEffort} thinking={thinking} onThinkingChange={setThinking} />
      </WideFrame>
      <NarrowFrame className="p-4 max-md:hidden">
        <EffortSelector value={effort} onChange={setEffort} breakpoint={400} />
      </NarrowFrame>
    </div>
  );
}

function Inline() {
  const [effort, setEffort] = useState<EffortLevelValue>("high");
  const [thinking, setThinking] = useState(true);
  return (
    <WideFrame className="p-3">
      <Group justify="space-between" wrap="nowrap">
        <Text size="xs" c="dimmed">
          Composer toolbar
        </Text>
        <EffortSelector
          variant="inline"
          value={effort}
          onChange={setEffort}
          thinking={thinking}
          onThinkingChange={setThinking}
        />
      </Group>
    </WideFrame>
  );
}

function Long() {
  const [effort, setEffort] = useState<EffortLevelValue>("medium");
  return (
    <div className="flex w-full flex-col gap-6">
      <WideFrame className="p-4">
        <Labeled label="Full width">
          <EffortSelector value={effort} onChange={setEffort} levels={LONG_LEVELS} />
        </Labeled>
      </WideFrame>
      <div className="mx-auto w-[420px] max-w-full overflow-hidden rounded-lg border border-border bg-background p-4">
        <Labeled label="A 420px column: past the breakpoint, but the labels do not fit">
          <EffortSelector value={effort} onChange={setEffort} levels={LONG_LEVELS} />
        </Labeled>
      </div>
    </div>
  );
}

function Custom() {
  const [effort, setEffort] = useState<EffortLevelValue>("quick");
  return (
    <WideFrame className="p-4">
      <EffortSelector value={effort} onChange={setEffort} levels={CUSTOM_LEVELS} />
    </WideFrame>
  );
}

function Disabled() {
  return (
    <div className="flex w-full flex-col gap-6">
      <WideFrame className="p-4">
        <EffortSelector value="high" onChange={() => {}} thinking onThinkingChange={() => {}} disabled />
      </WideFrame>
      <WideFrame className="p-3">
        <Group justify="space-between" wrap="nowrap">
          <Text size="xs" c="dimmed">
            Composer toolbar while a reply streams
          </Text>
          <EffortSelector variant="inline" value="high" onChange={() => {}} disabled />
        </Group>
      </WideFrame>
    </div>
  );
}

export function renderEffortSelectorPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "EffortSelector":
      return <ModelSettingsCard />;
    case "EffortSelector/default":
      return <WideAndNarrow />;
    case "EffortSelector/inline":
      return <Inline />;
    case "EffortSelector/long":
      return <Long />;
    case "EffortSelector/custom":
      return <Custom />;
    case "EffortSelector/disabled":
      return <Disabled />;
    default:
      return undefined;
  }
}
