"use client";

import { useId, useState, type ReactNode, type Ref } from "react";
import { Group, SegmentedControl, Stack, Switch, Text } from "@mantine/core";
import { IconBulb, IconSparkles, IconWorld } from "@tabler/icons-react";
import { InputBar, ModelBadge, ModelPicker, type ModelOption } from "@sinups/ai-kit";
import { NarrowFrame, noop, useOpenWhenSeen } from "@/app/components/previews/frames";

const PLAIN_MODELS: ModelOption[] = [
  { id: "llama-3.3-70b", name: "Llama 3.3", version: "70B" },
  { id: "qwen-2.5-coder-32b", name: "Qwen 2.5 Coder", version: "32B" },
  { id: "mistral-small-24b", name: "Mistral Small", version: "24B" },
];

const RATED_MODELS: ModelOption[] = [
  {
    id: "llama-3.3-70b",
    name: "Llama 3.3",
    description: "Hardest problems",
    speed: 2,
    quality: 5,
    cost: 4,
  },
  {
    id: "qwen-2.5-coder-32b",
    name: "Qwen Coder",
    description: "Everyday coding",
    speed: 4,
    quality: 4,
    cost: 2,
  },
  {
    id: "mistral-small-24b",
    name: "Mistral Small",
    description: "Quick and light",
    speed: 5,
    quality: 3,
    cost: 1,
  },
  {
    id: "auto",
    name: "Auto",
    description: "Picks per message",
    icon: <IconSparkles />,
  },
];

const MODEL_FACTS: Record<string, { latency: string; price: string }> = {
  "llama-3.3-70b": { latency: "1.8s", price: "$0.88" },
  "qwen-2.5-coder-32b": { latency: "0.9s", price: "$0.40" },
  "mistral-small-24b": { latency: "0.4s", price: "$0.10" },
};

const MANY_MODELS: ModelOption[] = [
  ...RATED_MODELS.slice(0, 3),
  {
    id: "llama-3.1-8b",
    name: "Llama 3.1",
    version: "8B",
    description: "Short answers",
    speed: 5,
    quality: 2,
    cost: 1,
  },
  {
    id: "qwen-2.5-72b",
    name: "Qwen 2.5",
    version: "72B",
    description: "Long documents",
    speed: 2,
    quality: 4,
    cost: 3,
  },
  {
    id: "mistral-large",
    name: "Mistral Large",
    version: "123B",
    description: "Careful reasoning",
    speed: 2,
    quality: 5,
    cost: 5,
  },
  {
    id: "gemma-2-27b",
    name: "Gemma 2",
    version: "27B",
    description: "Summaries and rewrites",
    speed: 4,
    quality: 3,
    cost: 2,
  },
  {
    id: "phi-4",
    name: "Phi 4",
    version: "14B",
    description: "Runs on a laptop",
    speed: 5,
    quality: 2,
    cost: 1,
  },
  {
    id: "deepseek-r1",
    name: "DeepSeek R1",
    version: "70B",
    description: "Step by step reasoning",
    speed: 1,
    quality: 5,
    cost: 3,
  },
  RATED_MODELS[3],
];

const LONG_MODELS: ModelOption[] = [
  {
    id: "long",
    name: "Qwen 2.5 Coder Instruct Turbo Preview With Extended Context Window",
    version: "32B-Q4",
    description: "A fine-tune for the monorepo with a description that does not fit either",
    speed: 3,
    quality: 4,
    cost: 2,
  },
  RATED_MODELS[2],
];

function modelFooter(model: ModelOption): ReactNode {
  const facts = MODEL_FACTS[model.id];
  if (!facts) {
    return "Latency and price depend on the routed model";
  }
  return (
    <>
      <b>~{facts.latency}</b> first token · <b>{facts.price}</b> / M tokens
    </>
  );
}

function Stage({
  children,
  height,
  stageRef,
}: {
  children: ReactNode;
  height: number;
  stageRef?: Ref<HTMLDivElement>;
}) {
  return (
    <div
      ref={stageRef}
      data-preview-open
      className="flex w-full items-start justify-center pt-2"
      style={{ height }}
    >
      {children}
    </div>
  );
}

const SETTING_TEXT = "var(--ae-model-picker-font-size, var(--ae-font-size-xs))";

const EFFORT_OPTIONS = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
];

function SettingSwitch({
  icon,
  label,
  checked,
  onChange,
}: {
  icon: ReactNode;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <Switch
      size="xs"
      labelPosition="left"
      checked={checked}
      onChange={(event) => onChange(event.currentTarget.checked)}
      label={
        <Group gap={10} wrap="nowrap">
          {icon}
          {label}
        </Group>
      }
      classNames={{
        root: "w-full px-2",
        body: "min-h-8 items-center pointer-coarse:min-h-10",
        labelWrapper: "flex-1 self-stretch",
        label: "flex h-full items-center",
      }}
      styles={{ label: { fontSize: SETTING_TEXT } }}
    />
  );
}

function RichPicker({
  open,
  onOpenChange,
  trapFocus,
}: {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trapFocus?: boolean;
}) {
  const [model, setModel] = useState("qwen-2.5-coder-32b");
  const [thinking, setThinking] = useState(false);
  const [search, setSearch] = useState(true);
  const [effort, setEffort] = useState("medium");
  const effortLabelId = useId();
  return (
    <ModelPicker
      models={RATED_MODELS}
      value={model}
      onChange={setModel}
      side="bottom"
      open={open}
      onOpenChange={onOpenChange}
      trapFocus={trapFocus}
      footer={modelFooter}
      settings={
        <Stack gap={0}>
          <SettingSwitch
            icon={<IconBulb size={16} />}
            label="Extended thinking"
            checked={thinking}
            onChange={setThinking}
          />
          {thinking && (
            <Group
              justify="space-between"
              wrap="nowrap"
              gap="sm"
              ps={34}
              pe={8}
              className="min-h-8 pointer-coarse:min-h-10"
            >
              <Text id={effortLabelId} fz={SETTING_TEXT}>
                Effort
              </Text>
              <SegmentedControl
                size="xs"
                aria-labelledby={effortLabelId}
                data={EFFORT_OPTIONS}
                value={effort}
                onChange={setEffort}
              />
            </Group>
          )}
          <SettingSwitch
            icon={<IconWorld size={16} />}
            label="Web search"
            checked={search}
            onChange={setSearch}
          />
        </Stack>
      }
    />
  );
}

function RichPreview() {
  const { ref, open, onOpenChange, trapFocus } = useOpenWhenSeen();
  return (
    <Stage height={410} stageRef={ref}>
      <RichPicker open={open} onOpenChange={onOpenChange} trapFocus={trapFocus} />
    </Stage>
  );
}

function ManyPreview() {
  const { ref, open, onOpenChange, trapFocus } = useOpenWhenSeen();
  return (
    <Stage height={450} stageRef={ref}>
      <ModelPicker
        models={MANY_MODELS}
        defaultValue="mistral-small-24b"
        side="bottom"
        open={open}
        onOpenChange={onOpenChange}
        trapFocus={trapFocus}
        footer={modelFooter}
      />
    </Stage>
  );
}

function ComposerPreview() {
  const { ref, open, onOpenChange, trapFocus } = useOpenWhenSeen();
  return (
    <div ref={ref} className="flex h-[480px] w-[440px] max-w-[calc(100vw-6rem)] flex-col">
      <InputBar
        contentWidth="100%"
        placeholder="Ask anything..."
        status="ready"
        onSend={noop}
        onStop={noop}
        leftActions={
          <span data-preview-open className="contents">
            <RichPicker open={open} onOpenChange={onOpenChange} trapFocus={trapFocus} />
          </span>
        }
      />
    </div>
  );
}

export function renderModelPickerPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "ModelPicker":
    case "ModelPicker/composer":
      return <ComposerPreview />;
    case "ModelPicker/basic":
      return <RichPreview />;
    case "ModelPicker/plain":
      return (
        <Stage height={130}>
          <ModelPicker models={PLAIN_MODELS} defaultValue="llama-3.3-70b" side="bottom" />
        </Stage>
      );
    case "ModelPicker/in-input-bar":
      return (
        <div className="flex w-full justify-center pt-28">
          <div className="w-full max-w-[520px]">
            <InputBar
              onSend={noop}
              status="ready"
              onStop={noop}
              leftActions={
                <span data-preview-open className="contents">
                  <ModelPicker models={PLAIN_MODELS} defaultValue="llama-3.3-70b" />
                </span>
              }
            />
          </div>
        </div>
      );
    case "ModelPicker/many":
      return <ManyPreview />;
    case "ModelPicker/long":
      return (
        <NarrowFrame height={240} className="w-[260px] p-3">
          <Group wrap="nowrap" gap="xs" data-preview-open>
            <ModelPicker models={LONG_MODELS} defaultValue="long" side="bottom" />
            <Text size="xs" c="dimmed" className="shrink-0">
              260px
            </Text>
          </Group>
        </NarrowFrame>
      );
    case "ModelPicker/empty":
      return (
        <Stage height={90}>
          <ModelPicker models={[]} side="bottom" />
        </Stage>
      );
    case "ModelPicker/badge":
      return <ModelBadge models={PLAIN_MODELS} value="qwen-2.5-coder-32b" />;
    default:
      return undefined;
  }
}
