"use client";

import { useState, type ReactNode } from "react";
import { Badge, Divider, Group, Paper, SegmentedControl, Stack, Text, ThemeIcon } from "@mantine/core";
import {
  IconAlertOctagon,
  IconAlertTriangle,
  IconBrandGithub,
  IconFileText,
  IconFlask,
  IconLock,
  IconPencil,
  IconRocket,
  IconSparkles,
  IconTerminal2,
  IconTrash,
} from "@tabler/icons-react";
import {
  HooksPanel,
  PermissionModeSelector,
  PermissionRulesPanel,
  type PermissionMode,
} from "@sinups/ai-kit";
import { noop, PreviewControls, WideFrame } from "@/app/components/previews/frames";

type PanelState = "loading" | "error" | "empty";

const STATES = [
  { value: "loading", label: "Loading" },
  { value: "error", label: "Error" },
  { value: "empty", label: "Empty" },
];

function StateSwitch({ value, onChange }: { value: PanelState; onChange: (value: PanelState) => void }) {
  return (
    <PreviewControls justify="flex-start">
      <SegmentedControl
        size="xs"
        data={STATES}
        value={value}
        onChange={(next) => onChange(next as PanelState)}
        aria-label="Panel state"
      />
    </PreviewControls>
  );
}

function RulesStatesPreview() {
  const [state, setState] = useState<PanelState>("loading");
  return (
    <div className="flex w-full flex-col gap-3">
      <StateSwitch value={state} onChange={setState} />
      <WideFrame>
        <div className="p-3">
          <PermissionRulesPanel
            rules={[]}
            denials={[]}
            loading={state === "loading"}
            error={state === "error" ? "Could not read .agent/settings.json" : undefined}
            onRetry={noop}
            onSaveRule={noop}
          />
        </div>
      </WideFrame>
    </div>
  );
}

function HooksStatesPreview() {
  const [state, setState] = useState<PanelState>("loading");
  return (
    <div className="flex w-full flex-col gap-3">
      <StateSwitch value={state} onChange={setState} />
      <WideFrame>
        <div className="p-3">
          <HooksPanel
            hooks={[]}
            loading={state === "loading"}
            error={state === "error" ? "Could not read the hooks settings" : undefined}
            onRetry={noop}
            onSave={noop}
          />
        </div>
      </WideFrame>
    </div>
  );
}

type Capability = {
  id: string;
  label: string;
  icon: ReactNode;
  risk?: "risky" | "destructive";
  locked?: boolean;
};

const CAPABILITIES: Capability[] = [
  { id: "read", label: "Read files and docs", icon: <IconFileText size={16} /> },
  { id: "edit", label: "Edit files", icon: <IconPencil size={16} /> },
  { id: "test", label: "Run the tests", icon: <IconFlask size={16} /> },
  { id: "shell", label: "Run shell commands", icon: <IconTerminal2 size={16} />, risk: "risky" },
  { id: "push", label: "Push to the remote", icon: <IconBrandGithub size={16} />, risk: "risky" },
  { id: "delete", label: "Delete files", icon: <IconTrash size={16} />, risk: "destructive" },
  { id: "deploy", label: "Deploy to production", icon: <IconRocket size={16} />, risk: "destructive", locked: true },
];

const RUNS_ON_ITS_OWN: Record<PermissionMode, string[]> = {
  default: ["read"],
  acceptEdits: ["read", "edit"],
  plan: ["read"],
  bypass: ["read", "edit", "test", "shell", "push", "delete"],
};

function CapabilityRow({ capability }: { capability: Capability }) {
  return (
    <Group gap="xs" wrap="nowrap" mih={28}>
      <ThemeIcon variant="transparent" color="gray" size="sm" aria-hidden>
        {capability.icon}
      </ThemeIcon>
      <Text size="sm" truncate>
        {capability.label}
      </Text>
      {capability.risk && (
        <Badge
          size="sm"
          variant="light"
          color={capability.risk === "risky" ? "yellow" : "red"}
          leftSection={
            capability.risk === "risky" ? (
              <IconAlertTriangle size={12} aria-hidden />
            ) : (
              <IconAlertOctagon size={12} aria-hidden />
            )
          }
          className="shrink-0"
        >
          {capability.risk === "risky" ? "Risky" : "Destructive"}
        </Badge>
      )}
      {capability.locked && (
        <IconLock size={14} className="ml-auto shrink-0 text-muted-foreground" aria-label="Managed by policy" role="img" />
      )}
    </Group>
  );
}

function CapabilityGroup({ title, items }: { title: string; items: Capability[] }) {
  if (items.length === 0) return null;
  return (
    <Stack gap={4} component="section" aria-label={title}>
      <Group gap={6}>
        <Text size="xs" c="dimmed">
          {title}
        </Text>
        <Badge size="xs" variant="default" aria-hidden>
          {items.length}
        </Badge>
      </Group>
      {items.map((capability) => (
        <CapabilityRow key={capability.id} capability={capability} />
      ))}
    </Stack>
  );
}

function AgentAutonomyPreview() {
  const [mode, setMode] = useState<PermissionMode>("acceptEdits");
  const runs = new Set(RUNS_ON_ITS_OWN[mode]);
  return (
    <div className="flex w-full justify-center">
      <Paper variant="card" p="md" w={470} maw="100%">
        <Stack gap="md">
          <Group gap="sm" wrap="nowrap" align="flex-start">
            <ThemeIcon variant="light" size="md" aria-hidden>
              <IconSparkles size={16} />
            </ThemeIcon>
            <div className="min-w-0">
              <Text size="sm" fw={500}>
                Coding agent
              </Text>
              <Text size="xs" c="dimmed">
                What it may do without asking you
              </Text>
            </div>
          </Group>
          <PermissionModeSelector value={mode} onChange={setMode} breakpoint={400} />
          <Divider />
          <CapabilityGroup
            title="Runs on its own"
            items={CAPABILITIES.filter((capability) => runs.has(capability.id))}
          />
          <CapabilityGroup
            title="Asks you first"
            items={CAPABILITIES.filter((capability) => !runs.has(capability.id))}
          />
        </Stack>
      </Paper>
    </div>
  );
}

const DIAL_LABELS = {
  modes: {
    default: { label: "Always ask", description: "Asks before each tool that no rule allows." },
    acceptEdits: {
      label: "If risky",
      description: "Edits files on its own and asks before commands and other tools.",
    },
    bypass: {
      label: "Full auto",
      description: "Runs every tool without asking. Deny rules still apply.",
      dangerous: false,
    },
  },
};

function AutonomyDialPreview() {
  const [mode, setMode] = useState<PermissionMode>("bypass");
  return (
    <div className="flex w-full justify-center">
      <Paper variant="card" p="md" w={440} maw="100%">
        <Stack gap="md">
          <Group gap="sm" wrap="nowrap" align="flex-start">
            <ThemeIcon variant="transparent" size="sm" aria-hidden>
              <IconSparkles size={16} />
            </ThemeIcon>
            <div className="min-w-0">
              <Text size="sm" fw={500}>
                Sales agent
              </Text>
              <Text size="xs" c="dimmed">
                What it may do without asking you
              </Text>
            </div>
          </Group>
          <PermissionModeSelector
            variant="pills"
            value={mode}
            onChange={setMode}
            modes={["default", "acceptEdits", "bypass"]}
            label="Autonomy"
            withLabel={false}
            withDescription={false}
            labels={DIAL_LABELS}
          />
        </Stack>
      </Paper>
    </div>
  );
}

function DangerPillsPreview() {
  const [mode, setMode] = useState<PermissionMode>("bypass");
  return (
    <div className="flex w-full justify-center">
      <Paper variant="card" p="md" w={440} maw="100%">
        <PermissionModeSelector
          variant="pills"
          value={mode}
          onChange={setMode}
          modes={["default", "acceptEdits", "bypass"]}
          label="Autonomy"
          withLabel={false}
        />
      </Paper>
    </div>
  );
}

function ModeSelectorPreview({ initial }: { initial: PermissionMode }) {
  const [mode, setMode] = useState<PermissionMode>(initial);
  return (
    <WideFrame>
      <div className="p-4">
        <PermissionModeSelector value={mode} onChange={setMode} />
      </div>
    </WideFrame>
  );
}

export function renderFamPermissionsPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "PermissionRulesPanel/states":
      return <RulesStatesPreview />;
    case "HooksPanel/states":
      return <HooksStatesPreview />;
    case "PermissionModeSelector":
      return <AgentAutonomyPreview />;
    case "PermissionModeSelector/pills":
      return <AutonomyDialPreview />;
    case "PermissionModeSelector/pills-danger":
      return <DangerPillsPreview />;
    case "PermissionModeSelector/bypass":
      return <ModeSelectorPreview initial="bypass" />;
    default:
      return undefined;
  }
}
