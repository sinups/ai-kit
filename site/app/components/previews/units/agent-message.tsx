'use client';

import { useState, type ReactNode } from 'react';
import { Badge, Box, Group, ScrollArea, SegmentedControl, Stack, Text } from '@mantine/core';
import { IconBrandFigma, IconBrandNotion, IconCode, IconFile } from '@tabler/icons-react';
import {
  AgentMessage,
  InputBar,
  StatusBadge,
  type AgentMessageData,
} from '@sinups/ai-kit';
import { NarrowFrame, WideFrame } from '@/app/components/previews/frames';

const MODERN_STAGE = '[.ae-look-modern_&]:border-transparent [.ae-look-modern_&]:bg-transparent';

const AT = Date.UTC(2026, 8, 17, 11, 59);
const MINUTE = 60_000;

const formatTime = (date: Date) => date.toISOString().slice(11, 16);

const FEED: AgentMessageData[] = [
  {
    id: 'm1',
    from: { name: 'planner', color: 'violet' },
    to: { name: 'test-runner', color: 'teal' },
    summary: 'Run the upload queue tests after the retry change',
    content:
      'The retry logic moved into upload-queue.ts. Run `yarn jest upload-queue` and report failing cases with the first assertion message only.',
    timestamp: AT - 3 * MINUTE,
  },
  {
    id: 'm2',
    from: { name: 'test-runner', color: 'teal' },
    to: { name: 'planner', color: 'violet' },
    summary: '12 passed, 1 failed: backoff exceeds the limit',
    timestamp: AT - MINUTE,
  },
  {
    id: 'm3',
    from: { name: 'planner', color: 'violet' },
    summary: 'Pausing edits until the failing test is fixed',
    content: 'All agents: do not touch upload-queue.ts until the backoff test is green.',
    timestamp: AT,
  },
];

const LONG: AgentMessageData[] = [
  {
    id: 'l1',
    from: { name: 'competitor-pricing-researcher', color: 'orange' },
    to: { name: 'pricing-launch-orchestrator', color: 'blue' },
    summary: 'Saved to research/competitors/linear-notion-figma-per-seat-pricing-2026-final-v3.csv',
    content:
      'Linear $10, Notion $12, Figma $15 per seat.\nAll three keep a free tier; none of them caps seats on it.\nSources are in the second sheet.',
    timestamp: AT - 2 * MINUTE,
  },
  {
    id: 'l2',
    from: { name: 'copywriter', color: 'grape' },
    summary: 'Draft for Free, Pro and Team is ready – one line per plan, no prices in the copy',
    timestamp: AT,
  },
];

const GLYPH_CELLS = [0, 1, 2, 3, 4, 5, 6, 7, 8];

export function AgentGlyph({
  pattern,
  color,
  size = 12,
}: {
  pattern: string;
  color: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 12 12"
      fill="currentColor"
      aria-hidden
      className="block shrink-0"
      color={color}
    >
      {GLYPH_CELLS.filter((cell) => pattern[cell] === "1").map((cell) => (
        <rect
          key={cell}
          x={(cell % 3) * 4.4 + 0.4}
          y={Math.floor(cell / 3) * 4.4 + 0.4}
          width={2.4}
          height={2.4}
          rx={0.5}
        />
      ))}
    </svg>
  );
}

type StreamAgent = { name: string; color: string; pattern: string };

const YOU: StreamAgent = { name: "You", color: "dark", pattern: "111111111" };
const RESEARCHER: StreamAgent = { name: "Researcher", color: "violet", pattern: "101010101" };
const WRITER: StreamAgent = { name: "Writer", color: "cyan", pattern: "111000111" };
const ORCHESTRATOR: StreamAgent = { name: "Orchestrator", color: "blue", pattern: "000111111" };
const STREAM_AGENTS = [YOU, RESEARCHER, WRITER, ORCHESTRATOR];

const glyphColor = (agent: { color?: string }) =>
  agent.color === "dark" ? "var(--ae-fg)" : `var(--mantine-color-${agent.color ?? "gray"}-6)`;

function glyphOf(name: string, size?: number) {
  const agent = STREAM_AGENTS.find((candidate) => candidate.name === name);
  return agent ? <AgentGlyph pattern={agent.pattern} color={glyphColor(agent)} size={size} /> : null;
}

const identity = ({ name, color }: StreamAgent) => ({ name, color });

function AppLogo({ children }: { children: ReactNode }) {
  return <span className="mx-0.5 inline-block align-[-2px]">{children}</span>;
}

type StreamItem =
  | { kind: "system"; id: string; text: string; agent: string }
  | {
      kind: "message";
      message: AgentMessageData;
      quote?: string;
      rich?: ReactNode;
      chips?: { icon: ReactNode; label: string }[];
    };

const STREAM: StreamItem[] = [
  { kind: "system", id: "s1", text: "Orchestrator started", agent: "Researcher" },
  { kind: "system", id: "s2", text: "Orchestrator started", agent: "Writer" },
  {
    kind: "message",
    message: {
      id: "c1",
      from: identity(RESEARCHER),
      to: identity(ORCHESTRATOR),
      summary: "Linear $10, Notion $12, Figma $15 per seat. All three keep a free tier.",
      timestamp: AT - 3 * MINUTE,
    },
    quote:
      "Find out what Linear, Notion and Figma charge per seat, and what their free tiers allow.",
    rich: (
      <>
        Linear $10,{" "}
        <AppLogo>
          <IconBrandNotion size={14} aria-hidden />
        </AppLogo>{" "}
        Notion $12,{" "}
        <AppLogo>
          <IconBrandFigma size={14} aria-hidden color="var(--mantine-color-red-6)" />
        </AppLogo>{" "}
        Figma $15 per seat. All three keep a free tier.
      </>
    ),
    chips: [
      { icon: <IconCode size={12} />, label: "web_search ×6" },
      { icon: <IconFile size={12} />, label: "pricing-table.csv" },
    ],
  },
  {
    kind: "message",
    message: {
      id: "c2",
      from: identity(WRITER),
      to: identity(ORCHESTRATOR),
      summary: "Do any of them cap seats on the free tier? I'd like to say ours doesn't.",
      timestamp: AT - 2 * MINUTE,
    },
    quote: "Draft the copy for Free, Pro and Team – short, one line per plan.",
  },
  {
    kind: "message",
    message: {
      id: "c3",
      from: identity(RESEARCHER),
      to: identity(WRITER),
      summary: "None cap seats – Notion limits guests to 10, Linear caps issues at 250.",
      timestamp: AT - MINUTE,
    },
    rich: (
      <>
        None cap seats –{" "}
        <AppLogo>
          <IconBrandNotion size={14} aria-hidden />
        </AppLogo>{" "}
        Notion limits guests to 10, Linear caps issues at 250.
      </>
    ),
  },
  {
    kind: "message",
    message: {
      id: "c4",
      from: identity(WRITER),
      to: identity(ORCHESTRATOR),
      summary: "Copy for the three plans is ready in Notion – Free says “no seat limit”.",
      timestamp: AT,
    },
    quote: "Draft the copy for Free, Pro and Team – short, one line per plan.",
    rich: (
      <>
        Copy for the three plans is ready in{" "}
        <AppLogo>
          <IconBrandNotion size={14} aria-hidden />
        </AppLogo>{" "}
        Notion – Free says “no seat limit”.
      </>
    ),
    chips: [{ icon: <IconFile size={12} />, label: "plans-copy.md" }],
  },
];

const FILTERS = [
  { value: "Everyone", label: "Everyone" },
  ...[YOU, RESEARCHER, WRITER].map((agent) => ({
    value: agent.name,
    label: (
      <Group gap={6} wrap="nowrap">
        {glyphOf(agent.name)}
        {agent.name}
      </Group>
    ),
  })),
];

const markOf = (agent: { name: string }, role: "sender" | "recipient") =>
  role === "recipient" ? glyphOf(agent.name, 10) : null;

function Stream() {
  const [filter, setFilter] = useState("Everyone");
  const [draft, setDraft] = useState("");
  const items = STREAM.filter(
    (item) =>
      filter === "Everyone" ||
      (item.kind === "message" &&
        (item.message.from.name === filter || item.message.to?.name === filter))
  );
  return (
    <Stack gap="sm" p="sm" w="100%" maw={760} mx="auto">
      <Group justify="space-between" wrap="nowrap" gap="sm" px="sm">
        <ScrollArea type="never" miw={0} flex={1}>
          <SegmentedControl size="xs" data={FILTERS} value={filter} onChange={setFilter} />
        </ScrollArea>
        <StatusBadge status="running" variant="dot" size="xs" label="Live" className="shrink-0" />
      </Group>
      <Stack gap="xs" role="log" aria-live="polite" px="sm">
        {items.length === 0 && (
          <Text size="xs" c="dimmed" pl={28}>
            No messages to or from {filter} yet
          </Text>
        )}
        {items.map((item) =>
          item.kind === "system" ? (
            <Text key={item.id} size="xs" c="dimmed" pl={28}>
              {item.text}{" "}
              <Text span size="xs" fw={500} c="var(--ae-fg)">
                {item.agent}
              </Text>
            </Text>
          ) : (
            <Group key={item.message.id} align="flex-start" wrap="nowrap" gap="sm">
              <Box w={16} className="pt-1 [.ae-look-modern_&]:pt-[13px]">
                {glyphOf(item.message.from.name, 14)}
              </Box>
              <Box miw={0} flex={1}>
                <AgentMessage
                  message={item.message}
                  formatTime={formatTime}
                  quote={item.quote}
                  renderAgentMark={markOf}
                  recipientPrefix="label"
                  renderSummary={item.rich ? () => item.rich : undefined}
                  withSurface
                >
                  {item.chips?.map((chip) => (
                    <Badge key={chip.label} leftSection={chip.icon}>
                      {chip.label}
                    </Badge>
                  ))}
                </AgentMessage>
              </Box>
            </Group>
          )
        )}
      </Stack>
      <InputBar
        value={draft}
        onChange={setDraft}
        status="ready"
        contentWidth="100%"
        placeholder="Message the agents – @ to name one"
        leftActions={
          <Text size="xs" c="dimmed" px={4}>
            to everyone
          </Text>
        }
        onSend={() => setDraft("")}
        onStop={() => {}}
      />
    </Stack>
  );
}

function Feed({ messages, openId }: { messages: AgentMessageData[]; openId?: string }) {
  return (
    <Stack gap="xs" p="sm">
      {messages.map((message) => (
        <AgentMessage
          key={message.id}
          message={message}
          formatTime={formatTime}
          defaultExpanded={message.id === openId}
          withSurface
        />
      ))}
    </Stack>
  );
}

function OneOpen() {
  const [openId, setOpenId] = useState<string | null>('m1');
  return (
    <Stack gap="xs" p="sm">
      {[...FEED, LONG[0]].map((message) => (
        <AgentMessage
          key={message.id}
          message={message}
          formatTime={formatTime}
          withSurface
          expanded={openId === message.id}
          onExpandedChange={(open: boolean) => setOpenId(open ? message.id : null)}
        />
      ))}
    </Stack>
  );
}

export function renderAgentMessagePreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case 'AgentMessage':
      return (
        <WideFrame className={MODERN_STAGE}>
          <Stream />
        </WideFrame>
      );
    case 'AgentMessage/wide':
      return (
        <WideFrame className={MODERN_STAGE}>
          <Feed messages={FEED} />
        </WideFrame>
      );
    case 'AgentMessage/open':
      return (
        <WideFrame className={MODERN_STAGE}>
          <Feed messages={FEED} openId="m1" />
        </WideFrame>
      );
    case 'AgentMessage/controlled':
      return (
        <WideFrame className={MODERN_STAGE}>
          <OneOpen />
        </WideFrame>
      );
    case 'AgentMessage/long':
      return (
        <WideFrame className={MODERN_STAGE}>
          <Feed messages={LONG} openId="l1" />
        </WideFrame>
      );
    case 'AgentMessage/narrow':
      return (
        <NarrowFrame className={MODERN_STAGE}>
          <Feed messages={[...FEED, LONG[0]]} />
        </NarrowFrame>
      );
    default:
      return undefined;
  }
}
