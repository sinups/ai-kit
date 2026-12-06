"use client";

import { useState, type ReactNode } from "react";
import { Button, Group, Text } from "@mantine/core";
import {
  IconBrandGmail,
  IconBrandNotion,
  IconBrandSlack,
  IconFolder,
  IconFolderFilled,
  IconHandStop,
  IconPlug,
  IconSparkles,
} from "@tabler/icons-react";
import {
  ContextUsage,
  EffortSelector,
  InputBar,
  MicButton,
  ModeSelector,
  ModelPicker,
  type EffortLevelValue,
  type MicState,
  type ModeOption,
  type ModelOption,
} from "@sinups/ai-kit";
import { noop } from "@/app/components/previews/frames";

const LONG_DRAFT =
  "Refactor the billing module so that every invoice is recalculated when a plan changes, keep the audit log intact, add tests for proration, and write a short migration note for the support team that explains what customers will see on their next statement and why the totals may differ. Then open a pull request against the release branch and ask the billing team for a review.";

function Bottom({ children }: { children: ReactNode }) {
  return <div className="flex h-full w-full flex-col justify-end gap-3">{children}</div>;
}

function LongPreview() {
  const [draft, setDraft] = useState(LONG_DRAFT);
  return (
    <Bottom>
      <InputBar
        value={draft}
        onChange={setDraft}
        status="ready"
        onSend={() => setDraft("")}
        onStop={noop}
        onAttach={noop}
      />
    </Bottom>
  );
}

function FooterPreview() {
  return (
    <Bottom>
      <InputBar
        status="ready"
        onSend={noop}
        onStop={noop}
        onAttach={noop}
        footer={
          <Group gap={4} wrap="nowrap" miw={0}>
            <Button
              variant="subtle"
              color="gray"
              size="compact-sm"
              c="inherit"
              fw={400}
              leftSection={<IconFolder size={14} />}
            >
              Work in a folder
            </Button>
            <Button
              variant="subtle"
              color="gray"
              size="compact-sm"
              c="inherit"
              fw={400}
              leftSection={<IconPlug size={14} />}
            >
              Connect apps
            </Button>
          </Group>
        }
      />
    </Bottom>
  );
}

const APPROVAL_MODES: ModeOption[] = [
  {
    id: "ask",
    label: "Request approval",
    icon: IconHandStop,
    description: "Asks before every edit and command",
  },
  { id: "edits", label: "Accept edits", description: "Edits files, asks before commands" },
  { id: "auto", label: "Full access", description: "Runs without asking" },
];

const COMPOSER_MODELS: ModelOption[] = [
  { id: "auto", name: "Auto", description: "Picks per message", icon: <IconSparkles /> },
  { id: "llama-3.3-70b", name: "Llama 3.3", version: "70B" },
  { id: "qwen-2.5-coder-32b", name: "Qwen 2.5 Coder", version: "32B" },
];

function FullToolbarPreview() {
  const [mic, setMic] = useState<MicState>("idle");
  const [effort, setEffort] = useState<EffortLevelValue>("medium");
  return (
    <div className="flex h-full w-full flex-col justify-center [--composer-width:560px] [.ae-look-modern_&]:[--composer-width:680px]">
      <InputBar
        contentWidth="var(--composer-width)"
        placeholder="Ask, / for commands, @ to mention"
        status="ready"
        onSend={noop}
        onStop={noop}
        onAttach={noop}
        leftActions={<ModeSelector modes={APPROVAL_MODES} defaultValue="ask" />}
        rightActions={
          <>
            <Group gap={4} wrap="nowrap" visibleFrom="xs">
              <ContextUsage used={128_000} total={200_000} />
              <EffortSelector variant="inline" value={effort} onChange={setEffort} />
            </Group>
            <ModelPicker models={COMPOSER_MODELS} defaultValue="auto" />
            <MicButton
              state={mic}
              onToggle={() => setMic((state) => (state === "listening" ? "idle" : "listening"))}
            />
          </>
        }
      />
    </div>
  );
}

function ComposerPreview() {
  const [mic, setMic] = useState<MicState>("idle");
  return (
    <div className="flex h-full w-full flex-col justify-center [--composer-width:560px] [.ae-look-modern_&]:[--composer-width:680px]">
      <InputBar
        contentWidth="var(--composer-width)"
        placeholder="Start by typing..."
        status="ready"
        onSend={noop}
        onStop={noop}
        onAttach={noop}
        leftActions={<ModeSelector modes={APPROVAL_MODES} defaultValue="ask" />}
        rightActions={
          <>
            <ModelPicker models={COMPOSER_MODELS} defaultValue="auto" />
            <MicButton
              state={mic}
              onToggle={() => setMic((state) => (state === "listening" ? "idle" : "listening"))}
            />
          </>
        }
        footer={
          <Group justify="space-between" gap={0} wrap="nowrap" w="100%" miw={0}>
            <Button
              variant="subtle"
              color="gray"
              size="compact-sm"
              c="inherit"
              fw={400}
              leftSection={<IconFolderFilled size={14} />}
            >
              <Text span inherit truncate="end" miw={0}>
                Work in a folder
              </Text>
            </Button>
            <Button
              variant="subtle"
              color="gray"
              size="compact-sm"
              c="inherit"
              fw={400}
              rightSection={
                <Group gap={4} wrap="nowrap" aria-hidden visibleFrom="xs">
                  <IconBrandGmail size={14} />
                  <IconBrandSlack size={14} />
                  <IconBrandNotion size={14} />
                </Group>
              }
            >
              <Text span inherit truncate="end" miw={0}>
                Connect apps
              </Text>
            </Button>
          </Group>
        }
      />
    </div>
  );
}

export function renderInputBarPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "InputBar":
    case "InputBar/composer":
      return <ComposerPreview />;
    case "InputBar/full-toolbar":
      return <FullToolbarPreview />;
    case "InputBar/running":
      return (
        <Bottom>
          <InputBar status="streaming" onSend={noop} onStop={noop} onAttach={noop} />
        </Bottom>
      );
    case "InputBar/long":
      return <LongPreview />;
    case "InputBar/upload-error":
      return (
        <Bottom>
          <InputBar
            status="ready"
            onSend={noop}
            onStop={noop}
            onAttach={noop}
            attachedFiles={[
              {
                id: "report",
                filename: "quarterly-report.pdf",
                size: 482000,
                status: "error",
                error: "Upload failed",
              },
            ]}
            onRetryFile={noop}
            onRemoveFile={noop}
          />
        </Bottom>
      );
    case "InputBar/disabled":
      return (
        <Bottom>
          <InputBar
            disabled
            placeholder="Sign in to send messages"
            status="ready"
            onSend={noop}
            onStop={noop}
            onAttach={noop}
            leftActions={<ModeSelector modes={APPROVAL_MODES} defaultValue="ask" />}
            rightActions={<ModelPicker models={COMPOSER_MODELS} defaultValue="auto" />}
          />
        </Bottom>
      );
    case "InputBar/footer":
      return <FooterPreview />;
    default:
      return undefined;
  }
}
