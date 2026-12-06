"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Badge, Box, Button, Group, MantineThemeProvider, SegmentedControl, Select, Stack, Switch, Text } from "@mantine/core";
import { useMediaQuery } from "@mantine/hooks";
import { IconBrain, IconPlugConnected, IconRobot, IconSettings, IconShieldLock, IconSparkles } from "@tabler/icons-react";
import {
  AgentChat,
  AgentsSettingsPanel,
  BackgroundTasksPanel,
  ChatInspectorLayout,
  DiffReview,
  KeyValueEditor,
  McpSettingsPanel,
  SettingRow,
  SettingsModal,
  SettingsSection,
  SkillsSettingsPanel,
  ValidationErrorsList,
  headerKeyValidator,
  type FileDecision,
  type AgentDefinition,
  type KeyValuePair,
  type SettingsNavItem,
  type SettingsValidationError,
} from "@sinups/ai-kit";
import { AGENTS, CATALOG, MODELS } from "@/app/components/previews/agents";
import { DIFF_FIXTURES } from "@/app/components/previews/diff";
import { MCP_SERVERS } from "@/app/components/previews/mcp";
import { SKILLS } from "@/app/components/previews/units/fam-agents";
import { ResultBlock, WideFrame, noop } from "@/app/components/previews/frames";
import { SESSION_MESSAGES } from "@/app/components/previews/sessions";
import { createTasks } from "@/app/components/previews/tasks";

type KeyValueState = "empty" | "invalid" | "full" | "disabled";

const INVALID: KeyValuePair[] = [
  { id: "s-1", key: "Content-Type", value: "application/json" },
  { id: "s-2", key: "X Trace", value: "1" },
  { id: "s-3", key: "Content-Type", value: "text/plain" },
  { id: "s-4", key: "", value: "orphan value" },
];

const FULL: KeyValuePair[] = [
  { id: "f-1", key: "Authorization", value: "Bearer sk-live-123", secret: true },
  { id: "f-2", key: "Accept", value: "application/json" },
];

const STATE_PAIRS: Record<KeyValueState, KeyValuePair[]> = {
  empty: [],
  invalid: INVALID,
  full: FULL,
  disabled: FULL,
};

const STATE_NOTES: Record<KeyValueState, string> = {
  empty: "No rows yet: only the add action is shown.",
  invalid: "Invalid header name, a duplicate and a value without a key.",
  full: "maxRows reached: the add action is disabled.",
  disabled: "disabled: every field and button is off.",
};

function KeyValueStatesPreview() {
  const [state, setState] = useState<KeyValueState>("invalid");
  const [pairs, setPairs] = useState<Record<KeyValueState, KeyValuePair[]>>(STATE_PAIRS);

  return (
    <Stack gap="md" mx="auto" w="100%" maw={420}>
      <Group gap="xs">
        <SegmentedControl
          size="xs"
          value={state}
          onChange={(value) => setState(value as KeyValueState)}
          data={[
            { value: "empty", label: "Empty" },
            { value: "invalid", label: "Errors" },
            { value: "full", label: "Limit" },
            { value: "disabled", label: "Disabled" },
          ]}
        />
      </Group>
      <Stack gap="xs">
        <Text size="xs" c="dimmed">
          {STATE_NOTES[state]}
        </Text>
        <KeyValueEditor
          key={state}
          value={pairs[state]}
          onChange={(next) => setPairs((prev) => ({ ...prev, [state]: next }))}
          keyPlaceholder="Header"
          addLabel="Add header"
          validateKey={headerKeyValidator}
          allowSecrets
          maxRows={state === "full" ? 2 : undefined}
          disabled={state === "disabled"}
        />
      </Stack>
    </Stack>
  );
}

const SETTINGS_SECTIONS: SettingsNavItem[] = [
  { id: "general", label: "General", icon: <IconSettings size={16} /> },
  {
    id: "models",
    label: "Models",
    description: "Default model and limits",
    icon: <IconBrain size={16} />,
    group: "Agent",
  },
  { id: "permissions", label: "Permissions", icon: <IconShieldLock size={16} />, group: "Agent" },
  {
    id: "mcp",
    label: "MCP servers",
    description: "Connected tools",
    icon: <IconPlugConnected size={16} />,
    badge: (
      <Badge size="xs" variant="light">
        3
      </Badge>
    ),
    group: "Integrations",
  },
];

const SECTION_TITLES: Record<string, string> = {
  general: "Conversations",
  models: "Defaults",
  permissions: "Approvals",
  mcp: "Servers",
};

function SettingsModalPreview() {
  const [opened, setOpened] = useState(false);
  const [activeId, setActiveId] = useState("general");
  return (
    <Stack align="center" className="w-full">
      <Button onClick={() => setOpened(true)}>Open settings</Button>
      <SettingsModal
        opened={opened}
        onClose={() => setOpened(false)}
        sections={SETTINGS_SECTIONS}
        activeId={activeId}
        onActiveIdChange={setActiveId}
        withSearch
      >
        <SettingsSection title={SECTION_TITLES[activeId]}>
          <SettingRow
            label="Default model"
            description="Used for new conversations"
            control={
              <Select data={["Qwen3 Coder", "Llama 4 Scout", "DeepSeek V3"]} defaultValue="Qwen3 Coder" w={{ base: "100%", xs: 200 }} />
            }
          />
          <SettingRow label="Stream responses" control={<Switch defaultChecked />} />
        </SettingsSection>
      </SettingsModal>
    </Stack>
  );
}

const AREA_LIST_WIDTH = 300;

const AREA_SECTIONS: SettingsNavItem[] = [
  { id: "general", label: "General", icon: <IconSettings size={16} /> },
  { id: "agents", label: "Agents", icon: <IconRobot size={16} />, group: "Agent", fill: true },
  { id: "skills", label: "Skills", icon: <IconSparkles size={16} />, group: "Agent", fill: true },
  {
    id: "mcp",
    label: "MCP servers",
    icon: <IconPlugConnected size={16} />,
    badge: (
      <Badge size="xs" variant="light">
        {MCP_SERVERS.length}
      </Badge>
    ),
    group: "Integrations",
    fill: true,
  },
];

function SettingsAreaPreview() {
  const [opened, setOpened] = useState(false);
  const [activeId, setActiveId] = useState("agents");
  const [agents, setAgents] = useState(AGENTS);
  const [skills, setSkills] = useState(SKILLS);
  return (
    <Stack align="center" className="w-full">
      <Button onClick={() => setOpened(true)}>Open settings</Button>
      <SettingsModal
        opened={opened}
        onClose={() => setOpened(false)}
        sections={AREA_SECTIONS}
        activeId={activeId}
        onActiveIdChange={setActiveId}
      >
        {activeId === "general" && (
          <SettingsSection title="Conversations">
            <SettingRow label="Stream responses" control={<Switch aria-label="Stream responses" defaultChecked />} />
          </SettingsSection>
        )}
        {activeId === "agents" && (
          <AgentsSettingsPanel
            listWidth={AREA_LIST_WIDTH}
            agents={agents}
            catalog={CATALOG}
            models={MODELS}
            onCreate={(draft) => {
              const agent: AgentDefinition = { ...draft, id: `agent-${draft.name}`, source: "user" };
              setAgents((current) => [...current, agent]);
              return agent;
            }}
            onUpdate={(agent, draft) =>
              setAgents((current) => current.map((item) => (item.id === agent.id ? { ...item, ...draft } : item)))
            }
            onDelete={(agent) => setAgents((current) => current.filter((item) => item.id !== agent.id))}
          />
        )}
        {activeId === "skills" && (
          <SkillsSettingsPanel
            listWidth={AREA_LIST_WIDTH}
            skills={skills}
            onToggle={(skill, enabled) =>
              setSkills((current) => current.map((item) => (item.id === skill.id ? { ...item, enabled } : item)))
            }
          />
        )}
        {activeId === "mcp" && <McpSettingsPanel listWidth={AREA_LIST_WIDTH} servers={MCP_SERVERS} onAdd={noop} />}
      </SettingsModal>
    </Stack>
  );
}

const VALIDATION_ERRORS: SettingsValidationError[] = [
  {
    file: ".agent/settings.json",
    path: "permissions.allow[2]",
    message: 'Unknown tool "Shell(npm test)"',
    suggestion: 'Did you mean "Bash(npm test)"?',
    docsUrl: "https://example.com/docs/permissions",
  },
  { file: ".agent/settings.json", path: "model", message: "Expected a string, received a number" },
  {
    file: ".agent/settings.json",
    path: "hooks.PreToolUse[0].matcher",
    message: "The matcher is an invalid regular expression",
  },
  {
    file: ".agent/settings.local.json",
    path: "env.EDITOR",
    message: "Overrides the value from the project settings",
    severity: "warning",
  },
];

function ValidationErrorsListPreview({ narrow = false }: { narrow?: boolean }) {
  const [opened, setOpened] = useState<string | null>(null);
  return (
    <Box w="100%" maw={narrow ? 360 : undefined} mx="auto">
      <ValidationErrorsList errors={VALIDATION_ERRORS} maxItems={2} onOpenFile={setOpened} />
      <ResultBlock value={opened && `Open ${opened}`} />
    </Box>
  );
}

function ContainedOverlays({ children }: { children: ReactNode }) {
  const [target, setTarget] = useState<HTMLDivElement | null>(null);
  return (
    <Box pos="relative" h="100%" style={{ transform: "translateZ(0)", overflow: "hidden" }}>
      <MantineThemeProvider theme={{ components: { Portal: { defaultProps: { target: target ?? undefined } } } }}>
        {target && children}
      </MantineThemeProvider>
      <div ref={setTarget} />
    </Box>
  );
}

function ChatInspectorWidePreview({ compact = false }: { compact?: boolean }) {
  const phone = useMediaQuery("(max-width: 40em)");
  const [opened, setOpened] = useState(!compact);
  const [decisions, setDecisions] = useState<Record<string, FileDecision>>({});
  const [tasks] = useState(() => createTasks());
  useEffect(() => {
    if (phone) setOpened(false);
  }, [phone]);
  return (
    <Stack gap="sm" className="w-full">
      <Switch
        size="xs"
        label="Inspector opened"
        checked={opened}
        onChange={(event) => setOpened(event.currentTarget.checked)}
      />
      <WideFrame height={520}>
        <ContainedOverlays>
          <ChatInspectorLayout
            style={{ height: "100%" }}
            breakpoint={600}
            compact={compact}
            opened={opened}
            onOpenedChange={setOpened}
            minChatWidth="280px"
            minInspectorWidth="260px"
            panels={[
              {
                id: "changes",
                label: "Changes",
                content: (
                  <DiffReview
                    changes={DIFF_FIXTURES}
                    decisions={decisions}
                    onAccept={(change) => setDecisions((current) => ({ ...current, [change.path]: "accepted" }))}
                    onReject={(change) => setDecisions((current) => ({ ...current, [change.path]: "rejected" }))}
                    withHotkeys={false}
                  />
                ),
              },
              { id: "tasks", label: "Tasks", content: <BackgroundTasksPanel tasks={tasks} /> },
            ]}
          >
            <AgentChat
              messages={SESSION_MESSAGES}
              status="ready"
              onSend={noop}
              onStop={noop}
              contentWidth="100%"
              wrapLines
              alignComposer
            />
          </ChatInspectorLayout>
        </ContainedOverlays>
      </WideFrame>
    </Stack>
  );
}

export function renderFamPrimitivesPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "KeyValueEditor/states":
      return <KeyValueStatesPreview />;
    case "SettingsModal":
    case "SettingsModal/basic":
      return <SettingsModalPreview />;
    case "SettingsModal/area":
      return <SettingsAreaPreview />;
    case "ValidationErrorsList":
    case "ValidationErrorsList/wide":
      return <ValidationErrorsListPreview />;
    case "ValidationErrorsList/narrow":
      return <ValidationErrorsListPreview narrow />;
    case "ChatInspectorLayout":
    case "ChatInspectorLayout/wide":
      return <ChatInspectorWidePreview />;
    case "ChatInspectorLayout/compact":
      return <ChatInspectorWidePreview compact />;
    default:
      return undefined;
  }
}
