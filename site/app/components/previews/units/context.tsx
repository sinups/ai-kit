"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Box, Group, Paper, Stack } from "@mantine/core";
import { IconArrowsMinimize, IconSparkles } from "@tabler/icons-react";
import {
  ContextBreakdown,
  ContextUsage,
  getGroupTokens,
  InputBar,
  type ContextBreakdownGroup,
  type ContextSuggestion,
} from "@sinups/ai-kit";
import {
  ClientOnly,
  NarrowFrame,
  WideFrame,
  noop,
  useOpenWhenSeen,
  wait,
} from "@/app/components/previews/frames";

const GROUPS: ContextBreakdownGroup[] = [
  { id: "system", label: "System prompt", tokens: 6_200 },
  {
    id: "tools",
    label: "Tools",
    items: [
      { id: "bash", label: "Bash", tokens: 2_900 },
      { id: "edit", label: "Edit", tokens: 2_100 },
      { id: "grep", label: "Grep", tokens: 1_400 },
    ],
  },
  {
    id: "mcpTools",
    label: "MCP tools",
    items: [
      { id: "postgres", label: "postgres", tokens: 11_800, description: "14 tools" },
      { id: "issues", label: "issues", tokens: 9_600, description: "22 tools" },
      { id: "git", label: "git", tokens: 4_300, description: "9 tools" },
      { id: "filesystem", label: "filesystem", tokens: 3_100, description: "11 tools" },
    ],
  },
  {
    id: "memory",
    label: "Memory files",
    items: [
      { id: "project", label: "AGENTS.md", tokens: 2_400, description: "./AGENTS.md" },
      { id: "user", label: "AGENTS.md", tokens: 900, description: "~/.config/agent/AGENTS.md" },
    ],
  },
  { id: "skills", label: "Skills", tokens: 1_700 },
  { id: "messages", label: "Messages", tokens: 71_500 },
];

const USED = 117_900;

const SUGGESTIONS: ContextSuggestion[] = [
  {
    severity: "warning",
    title: "Disable unused MCP servers",
    description: "postgres and issues were not called in this session.",
    savings: 21_400,
    action: { label: "Review", onClick: noop },
  },
  {
    severity: "info",
    title: "Compact the conversation",
    description: "Older messages are replaced with a summary.",
    savings: 52_000,
    action: { label: "Compact", onClick: noop },
  },
];

const WINDOW_GROUPS: ContextBreakdownGroup[] = [
  { id: "system", label: "System prompt", tokens: 4_200 },
  { id: "tools", label: "Tools", tokens: 12_800 },
  {
    id: "files",
    label: "Files",
    items: [
      { id: "schema", label: "schema.prisma", tokens: 9_400 },
      { id: "billing", label: "billing.ts", tokens: 21_300 },
      { id: "notes", label: "meeting-notes.md", tokens: 15_400 },
    ],
  },
  { id: "conversation", label: "Conversation", tokens: 108_600 },
  { id: "memory", label: "Memory", tokens: 3_900 },
];

const LONG_GROUPS: ContextBreakdownGroup[] = [
  { id: "system", label: "System prompt with the organisation policy and the style guide", tokens: 18_400 },
  {
    id: "files",
    label: "Files attached to this conversation by the reviewer",
    items: [
      {
        id: "a",
        label: "packages/billing/src/invoices/recurring-invoice-generator.service.ts",
        tokens: 31_200,
        description: "attached 2 turns ago",
      },
      {
        id: "b",
        label: "docs/architecture/2026-billing-migration-decision-record.md",
        tokens: 12_750,
      },
    ],
  },
  { id: "messages", label: "Messages", tokens: 1_204_300 },
];

const formatK = (tokens: number) =>
  tokens < 1000
    ? String(Math.round(tokens))
    : tokens < 1_000_000
      ? `${Number((tokens / 1000).toFixed(1))}K`
      : `${Number((tokens / 1_000_000).toFixed(1))}M`;

const MODEL_ICON = <IconSparkles size={12} aria-hidden />;

function Card({ children }: { children: ReactNode }) {
  return (
    <Paper variant="card" p="md" w={360} maw="100%" mx="auto">
      {children}
    </Paper>
  );
}

function WindowCard({ children }: { children: ReactNode }) {
  return (
    <Paper
      variant="card"
      p="md"
      pb={0}
      w={420}
      maw="100%"
      mx="auto"
      style={{ "--ae-context-breakdown-tray-bleed": "var(--mantine-spacing-md)" } as CSSProperties}
    >
      {children}
    </Paper>
  );
}

function BreakdownPreview({ narrow = false }: { narrow?: boolean }) {
  const content = (
    <div className="p-4">
      <ContextBreakdown
        groups={GROUPS}
        total={200_000}
        suggestions={SUGGESTIONS}
        defaultExpanded={["mcpTools"]}
      />
    </div>
  );
  return narrow ? <NarrowFrame>{content}</NarrowFrame> : <WideFrame>{content}</WideFrame>;
}

function useWindowGroups() {
  const [groups, setGroups] = useState(WINDOW_GROUPS);
  const compact = async () => {
    await wait(1600);
    setGroups((current) =>
      current.map((group) => (group.id === "conversation" ? { ...group, tokens: 33_600 } : group)),
    );
  };
  const withAction = groups.map((group) =>
    group.id === "conversation" && (group.tokens ?? 0) > 40_000
      ? {
          ...group,
          action: { label: "Compact", icon: <IconArrowsMinimize size={12} />, onClick: compact },
        }
      : group,
  );
  const removeItem = (groupId: string, itemId: string) =>
    setGroups((current) =>
      current.map((group) =>
        group.id === groupId
          ? { ...group, items: group.items?.filter((item) => item.id !== itemId) }
          : group,
      ),
    );
  return { groups: withAction, removeItem, reset: () => setGroups(WINDOW_GROUPS) };
}

function WindowPreview({ expanded = false }: { expanded?: boolean }) {
  const { groups, removeItem, reset } = useWindowGroups();
  return (
    <WindowCard>
      <ContextBreakdown
        title="Context window"
        model="claude-sonnet-4-5"
        modelIcon={MODEL_ICON}
        groups={groups}
        total={200_000}
        defaultExpanded={expanded ? ["files"] : []}
        onRemoveItem={removeItem}
        formatTokens={formatK}
        action={{ label: "New chat", onClick: reset }}
      />
    </WindowCard>
  );
}

const DETAILS_OFFSET = 6;
const WINDOW_STAGE_HEIGHT = 470;
const BREAKDOWN_STAGE_HEIGHT = 550;
const WINDOW_DETAILS_ROOM = 310;
const BREAKDOWN_DETAILS_ROOM = 505;

function useRoomForDetails(stage: HTMLElement | null, open: boolean, initialRoom: number): number {
  const [room, setRoom] = useState(initialRoom);
  const frozen = useRef(false);
  useEffect(() => {
    if (!stage || !open || frozen.current) {
      return undefined;
    }
    let observer: ResizeObserver | undefined;
    let frame = 0;
    const measure = () => {
      const trigger = stage.querySelector<HTMLElement>('[aria-haspopup="dialog"][aria-expanded="true"]');
      const details = trigger && document.getElementById(trigger.getAttribute("aria-controls") ?? "");
      const content = stage.lastElementChild;
      if (!trigger || !details || !content) {
        frame = window.requestAnimationFrame(measure);
        return;
      }
      const fit = () => {
        const lift = trigger.getBoundingClientRect().top - content.getBoundingClientRect().top;
        setRoom(Math.max(0, Math.ceil(details.offsetHeight + DETAILS_OFFSET - lift)));
      };
      fit();
      if (!frozen.current) {
        observer = new ResizeObserver(fit);
        observer.observe(details);
      }
    };
    const freeze = () => {
      frozen.current = true;
      observer?.disconnect();
    };
    measure();
    document.addEventListener("pointerdown", freeze, true);
    document.addEventListener("keydown", freeze, true);
    return () => {
      window.cancelAnimationFrame(frame);
      observer?.disconnect();
      document.removeEventListener("pointerdown", freeze, true);
      document.removeEventListener("keydown", freeze, true);
    };
  }, [stage, open]);
  return room;
}

function useCenteredDetails(initialRoom: number) {
  const { ref, open, onOpenChange } = useOpenWhenSeen();
  const [stage, setStage] = useState<HTMLDivElement | null>(null);
  const attach = useCallback(
    (element: HTMLDivElement | null) => {
      ref(element);
      setStage(element);
    },
    [ref],
  );
  const room = useRoomForDetails(stage, open, initialRoom);
  return { attach, open, onOpenChange, room };
}

function RingWindowPreview() {
  const { groups, removeItem, reset } = useWindowGroups();
  const used = groups.reduce((sum, group) => sum + getGroupTokens(group), 0);
  const { attach, open, onOpenChange, room } = useCenteredDetails(WINDOW_DETAILS_ROOM);
  return (
    <ClientOnly>
      <Stack
        ref={attach}
        data-preview-open
        justify="center"
        gap={0}
        w="100%"
        maw={560}
        mx="auto"
        px="md"
        h={WINDOW_STAGE_HEIGHT}
      >
        <Box h={room} />
        <InputBar
          status="ready"
          onSend={noop}
          onStop={noop}
          contentWidth="100%"
          rightActions={
            <ContextUsage
              used={used}
              total={200_000}
              breakdown={groups}
              title="Context window"
              model="claude-sonnet-4-5"
              modelIcon={MODEL_ICON}
              onRemoveItem={removeItem}
              action={{ label: "New chat", onClick: reset }}
              formatTokens={formatK}
              withLabel
              opened={open}
              onOpenChange={onOpenChange}
            />
          }
        />
      </Stack>
    </ClientOnly>
  );
}

function FullPreview() {
  return (
    <Card>
      <ContextBreakdown
        title="Context window"
        groups={WINDOW_GROUPS.map((group) =>
          group.id === "conversation" ? { ...group, tokens: 127_000 } : group,
        )}
        total={200_000}
        action={{ label: "New chat", onClick: noop }}
      />
    </Card>
  );
}

function EmptyPreview() {
  return (
    <Card>
      <ContextBreakdown title="Context window" groups={[]} total={200_000} />
    </Card>
  );
}

function LongPreview() {
  return (
    <Card>
      <ContextBreakdown
        title="Context window of the long-running migration agent"
        model="sonnet-4-extended-1m"
        groups={LONG_GROUPS}
        total={1_000_000}
        defaultExpanded={["files"]}
        onRemoveItem={noop}
      />
    </Card>
  );
}

function RingLevelsPreview() {
  return (
    <Group justify="center" gap="xl">
      <ContextUsage
        used={45_200}
        total={200_000}
        segments={[
          { label: "System prompt", value: 4200 },
          { label: "Tools", value: 18_600 },
          { label: "Messages", value: 22_400 },
        ]}
        withLabel
      />
      <ContextUsage used={168_000} total={200_000} withLabel onCompact={noop} />
      <ContextUsage used={194_000} total={200_000} withLabel onCompact={noop} />
      <ContextUsage used={0} total={200_000} withLabel />
    </Group>
  );
}

function RingBreakdownPreview() {
  const { attach, open, onOpenChange, room } = useCenteredDetails(BREAKDOWN_DETAILS_ROOM);
  return (
    <Stack
      ref={attach}
      data-preview-open
      justify="center"
      align="center"
      gap={0}
      className="w-full"
      h={BREAKDOWN_STAGE_HEIGHT}
    >
      <Box h={room} />
      <ContextUsage
        used={USED}
        total={200_000}
        breakdown={GROUPS}
        suggestions={SUGGESTIONS}
        title="Context window"
        model="sonnet-4"
        withLabel
        opened={open}
        onOpenChange={onOpenChange}
      />
    </Stack>
  );
}

function RingCompactPreview() {
  const [used, setUsed] = useState(176_000);
  return (
    <Group justify="center" className="w-full py-6">
      <ContextUsage
        used={used}
        total={200_000}
        withLabel
        onCompact={async () => {
          await wait(1600);
          setUsed(48_000);
        }}
      />
    </Group>
  );
}

function RingInputBarPreview() {
  const [used, setUsed] = useState(168_000);
  return (
    <div className="w-full">
      <InputBar
        status="ready"
        onSend={noop}
        onStop={noop}
        contentWidth="100%"
        rightActions={
          <ContextUsage
            used={used}
            total={200_000}
            segments={[
              { label: "System prompt", value: 4200 },
              { label: "Tools", value: 18_600 },
              { label: "Messages", value: Math.max(0, used - 22_800) },
            ]}
            onCompact={() => setUsed(24_000)}
          />
        }
      />
    </div>
  );
}

export function renderContextPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "ContextBreakdown":
      return <WindowPreview />;
    case "ContextBreakdown/window":
      return <WindowPreview expanded />;
    case "ContextBreakdown/wide":
      return <BreakdownPreview />;
    case "ContextBreakdown/narrow":
      return <BreakdownPreview narrow />;
    case "ContextBreakdown/full":
      return <FullPreview />;
    case "ContextBreakdown/empty":
      return <EmptyPreview />;
    case "ContextBreakdown/long":
      return <LongPreview />;
    case "ContextBreakdown/in-context-usage":
    case "ContextUsage/breakdown":
      return <RingBreakdownPreview />;
    case "ContextUsage":
    case "ContextUsage/window":
      return <RingWindowPreview />;
    case "ContextUsage/levels":
      return <RingLevelsPreview />;
    case "ContextUsage/compacting":
      return <RingCompactPreview />;
    case "ContextUsage/in-input-bar":
      return <RingInputBarPreview />;
    default:
      return undefined;
  }
}
