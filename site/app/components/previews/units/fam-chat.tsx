"use client";

import { useState, type ReactNode } from "react";
import { ActionIcon, Badge, Box, Group, Paper, Stack, Text } from "@mantine/core";
import {
  IconBook2,
  IconBug,
  IconCode,
  IconLayoutSidebar,
  IconLayoutSidebarRight,
  IconSparkles,
} from "@tabler/icons-react";
import {
  AgentChat,
  ChatHeader,
  ContextUsage,
  MicButton,
  StarterCategories,
  Suggestions,
  TranscriptSearch,
  stepMatchIndex,
  type ChatMessage,
  type ChatStatus,
  type MicState,
} from "@sinups/ai-kit";
import { NarrowFrame, ResultBlock, WideFrame, noop } from "@/app/components/previews/frames";

function ChatHeaderPreview({ narrow }: { narrow?: boolean }) {
  const [inspector, setInspector] = useState(true);
  const header = (
    <ChatHeader
      title="Flaky upload test in the release pipeline"
      subtitle="claude-opus-5 · acme workspace"
      leftSection={
        <ActionIcon variant="subtle" color="gray" aria-label="Toggle the sidebar">
          <IconLayoutSidebar size={18} />
        </ActionIcon>
      }
      secondarySection={<Badge size="sm">3 servers</Badge>}
      rightSection={
        <Group gap="sm" wrap="nowrap">
          <ContextUsage used={128_000} total={200_000} />
          <ActionIcon
            variant={inspector ? "light" : "subtle"}
            color="gray"
            aria-label="Toggle the inspector"
            onClick={() => setInspector((open) => !open)}
          >
            <IconLayoutSidebarRight size={18} />
          </ActionIcon>
        </Group>
      }
    />
  );
  return narrow ? <NarrowFrame>{header}</NarrowFrame> : <WideFrame>{header}</WideFrame>;
}

function SearchState({ label, initial, total }: { label: string; initial: string; total: number }) {
  const [query, setQuery] = useState(initial);
  const [active, setActive] = useState(0);
  const count = query.trim() ? total : 0;
  const activeIndex = count === 0 ? -1 : Math.min(active, count - 1);
  return (
    <Stack gap={6}>
      <Text size="xs" c="dimmed">
        {label}
      </Text>
      <TranscriptSearch
        value={query}
        onChange={(value) => {
          setQuery(value);
          setActive(0);
        }}
        activeIndex={activeIndex}
        total={count}
        onNext={() => setActive(stepMatchIndex(activeIndex, count, 1))}
        onPrevious={() => setActive(stepMatchIndex(activeIndex, count, -1))}
        onClose={noop}
      />
    </Stack>
  );
}

function TranscriptSearchStates() {
  return (
    <NarrowFrame className="p-3">
      <Stack gap="md">
        <SearchState label="Matches" initial="retry" total={6} />
        <SearchState label="No matches" initial="timeout" total={0} />
        <SearchState label="Empty query" initial="" total={0} />
      </Stack>
    </NarrowFrame>
  );
}

const CATEGORIES = [
  {
    id: "code",
    label: "Code",
    icon: <IconCode size={14} />,
    starters: [
      { id: "tests", label: "Write tests for a file", value: "Write tests for " },
      { id: "review", label: "Review my branch" },
    ],
  },
  {
    id: "bugs",
    label: "Bugs",
    icon: <IconBug size={14} />,
    starters: [{ id: "flaky", label: "Find a flaky test" }],
  },
  {
    id: "docs",
    label: "Docs",
    icon: <IconBook2 size={14} />,
    starters: [{ id: "readme", label: "Draft a README" }],
  },
];

function StarterCategoriesNone() {
  const [picked, setPicked] = useState<unknown>(null);
  return (
    <Stack gap="md" className="w-full max-w-xl">
      <StarterCategories
        categories={CATEGORIES}
        defaultValue={null}
        align="center"
        onSelect={(item) => setPicked(item)}
      />
      <ResultBlock value={picked} />
    </Stack>
  );
}

const WRITING_STARTERS = [
  { id: "polish", label: "Polish my email", value: "Polish this email: " },
  { id: "shorter", label: "Make it shorter", value: "Make this shorter: " },
  { id: "tone", label: "Fix the tone", value: "Fix the tone of: " },
  { id: "reply", label: "Draft a reply", value: "Draft a reply to: " },
];

const WASH =
  "bg-[radial-gradient(45%_35%_at_30%_100%,color-mix(in_srgb,var(--ae-glow-3)_16%,transparent),transparent),radial-gradient(50%_45%_at_60%_85%,color-mix(in_srgb,var(--ae-glow-1)_14%,transparent),transparent)]";

function WritingAssistantCard() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [status, setStatus] = useState<ChatStatus>("ready");
  const [draft, setDraft] = useState("");
  const [mic, setMic] = useState<MicState>("idle");
  const send = ({ content }: { role: "user"; content: string }) => {
    setMessages((current) => [
      ...current,
      { id: `u${current.length}`, role: "user", parts: [{ type: "text", text: content }] },
      {
        id: `a${current.length}`,
        role: "assistant",
        parts: [{ type: "text", text: "Here is a tighter version, same meaning, half the words." }],
      },
    ]);
    setStatus("ready");
  };
  return (
    <div className="flex h-full w-full items-center justify-center p-4">
      <Paper withBorder radius="lg" w={380} maw="100%" h={420} className="overflow-hidden">
        <Stack gap={0} h="100%">
          <ChatHeader
            title="Quill"
            subtitle="Your writing companion."
            titleOrder={3}
            collapseSecondary={false}
            leftSection={<IconSparkles size={16} aria-hidden />}
          />
          <Box flex={1} mih={0} className={WASH}>
            <AgentChat
              messages={messages}
              status={status}
              onSend={send}
              onStop={() => setStatus("ready")}
              draft={draft}
              onDraftChange={setDraft}
              contentWidth="100%"
              emptyState={{
                layout: "welcome",
                title: "What should we write?",
                content: (
                  <Suggestions
                    items={WRITING_STARTERS}
                    onSelect={(item) => setDraft(item.value ?? item.label)}
                  />
                ),
              }}
              inputBarProps={{
                placeholder: "Ask anything...",
                collapsible: true,
                collapsedAction: (
                  <MicButton
                    state={mic}
                    onToggle={() =>
                      setMic((state) => (state === "listening" ? "idle" : "listening"))
                    }
                  />
                ),
              }}
            />
          </Box>
        </Stack>
      </Paper>
    </div>
  );
}

export function renderFamChatPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "AgentChat":
    case "AgentChat/writing-assistant":
      return <WritingAssistantCard />;
    case "TranscriptSearch/states":
      return <TranscriptSearchStates />;
    case "ChatHeader":
    case "ChatHeader/wide":
      return <ChatHeaderPreview />;
    case "ChatHeader/narrow":
      return <ChatHeaderPreview narrow />;
    case "StarterCategories/none":
      return <StarterCategoriesNone />;
    default:
      return undefined;
  }
}
