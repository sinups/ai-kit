"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Box, Stack } from "@mantine/core";
import {
  AgentCommentThread,
  CommentsPanel,
  type CommentAuthor,
  type CommentsFilter,
  type CommentsSort,
  type PanelComment,
  type ThreadMessage,
} from "@sinups/ai-kit";
import { ResultBlock, noop, wait } from "@/app/components/previews/frames";

const NOW = new Date("2026-12-05T12:00:00Z").getTime();
const minutesAgo = (n: number) => NOW - n * 60_000;

const ATLAS: CommentAuthor = { id: "atlas", name: "Atlas", agent: true, color: "blue" };
const LENA: CommentAuthor = { id: "lena", name: "Lena Lindqvist" };
const SOFIA: CommentAuthor = { id: "sofia", name: "Sofia Marin" };

const THREAD: ThreadMessage[] = [
  {
    id: "m1",
    author: LENA,
    createdAt: minutesAgo(3),
    text: "/edit Rename every “customers” to “members” on the pricing page.",
  },
  {
    id: "m2",
    author: ATLAS,
    createdAt: minutesAgo(1),
    report: {
      status: "success",
      label: "Edit completed",
      details: [
        "Renamed 12 mentions in 3 sections",
        "Kept “customer support” as it is",
        "Left the legal pages untouched",
      ],
    },
  },
];

const PEOPLE = {
  mara: { id: "mara", name: "Mara Lindqvist" },
  jonas: { id: "jonas", name: "Jonas Weber" },
  lena: { id: "lena-h", name: "Lena Hart" },
  theo: { id: "theo", name: "Theo Brandt" },
  sofia: { id: "sofia", name: "Sofia Marin" },
  noah: { id: "noah", name: "Noah Keller" },
} satisfies Record<string, CommentAuthor>;

const COMMENTS: PanelComment[] = [
  { id: "c1", author: PEOPLE.mara, createdAt: minutesAgo(2), text: "/edit Rename every “customers” to “members” on the pricing page." },
  { id: "c2", author: PEOPLE.jonas, createdAt: minutesAgo(5), text: "Should we mention the launch discount in the hero too?" },
  { id: "c3", author: PEOPLE.lena, createdAt: minutesAgo(11), text: "The new illustrations look great on mobile." },
  { id: "c4", author: PEOPLE.theo, createdAt: minutesAgo(18), text: "/edit Shorten every FAQ answer to two sentences." },
  { id: "c5", author: PEOPLE.sofia, createdAt: minutesAgo(26), text: "Can we ship this before Friday?" },
];

function Column({ children, width = 420 }: { children: ReactNode; width?: number }) {
  return (
    <Box maw={width} mx="auto" w="100%">
      {children}
    </Box>
  );
}

function LiveThread() {
  const [messages, setMessages] = useState(THREAD);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const reply = (text: string) => {
    const id = `r${Date.now()}`;
    setMessages((current) => [...current, { id, author: SOFIA, createdAt: NOW, text }]);
    if (!/@Atlas\b/i.test(text)) {
      return;
    }
    setMessages((current) => [...current, { id: `${id}-atlas`, author: ATLAS, pending: true }]);
    timer.current = window.setTimeout(() => {
      setMessages((current) =>
        current.map((message) =>
          message.id === `${id}-atlas`
            ? { ...message, pending: false, createdAt: NOW, text: "Done – I also updated the meta description." }
            : message,
        ),
      );
    }, 1600);
  };
  return (
    <Column>
      <AgentCommentThread messages={messages} assistant={ATLAS} now={NOW} onReply={reply} onClose={noop} />
    </Column>
  );
}

const WORKING: ThreadMessage[] = [
  {
    id: "w1",
    author: LENA,
    createdAt: minutesAgo(6),
    text: "@Atlas the links in the docs sidebar are broken, and the changelog still says “customers”.",
  },
  {
    id: "w3",
    author: ATLAS,
    createdAt: minutesAgo(4),
    text: "Changelog fixed:\n\n- **3** entries renamed\n- `v2.4` left as it was quoted",
    markdown: true,
  },
  { id: "w4", author: ATLAS, createdAt: minutesAgo(3), report: { status: "running", label: "Checking 48 links…" } },
  {
    id: "w2",
    author: ATLAS,
    createdAt: minutesAgo(1),
    text: "I could not change the sidebar.",
    report: {
      status: "error",
      label: "Edit failed",
      details: ["The docs sidebar is read-only for assistants", "Ask an editor to unlock docs/sidebar.json"],
    },
  },
  { id: "w5", author: ATLAS, pending: true },
];

function LivePanel() {
  const [comments, setComments] = useState(COMMENTS);
  const [log, setLog] = useState<string[]>([]);
  const note = (line: string) => setLog((current) => [line, ...current].slice(0, 3));
  return (
    <Stack gap="sm">
      <Column width={400}>
        <CommentsPanel
          comments={comments}
          currentUser={PEOPLE.noah}
          now={NOW}
          onClose={noop}
          onAdd={(text) => {
            setComments((current) => [
              ...current,
              { id: `n${Date.now()}`, author: PEOPLE.noah, createdAt: NOW, text },
            ]);
            note(`onAdd("${text}")`);
          }}
          onRunEdit={async (comment) => {
            note(`onRunEdit(${comment.id})`);
            await wait(1400);
          }}
          onUndoEdit={(comment) => note(`onUndoEdit(${comment.id})`)}
          onResolvedChange={(comment, resolved) => note(`onResolvedChange(${comment.id}, ${resolved})`)}
        />
      </Column>
      <ResultBlock value={log.length ? log.join("\n") : null} />
    </Stack>
  );
}

function HostStatus() {
  const [filter, setFilter] = useState<CommentsFilter>("edits");
  const [sort, setSort] = useState<CommentsSort>("oldest");
  const comments: PanelComment[] = [
    { id: "h1", author: PEOPLE.mara, createdAt: minutesAgo(2), text: "/edit Make the call to action green", editStatus: "applied" },
    {
      id: "h2",
      author: PEOPLE.theo,
      createdAt: minutesAgo(4),
      text: "/edit Translate the hero to German",
      editStatus: "failed",
      editError: "The page is locked by Jonas",
    },
    { id: "h3", author: PEOPLE.sofia, createdAt: minutesAgo(7), text: "/edit Add the Friday release date", editStatus: "running" },
    { id: "h4", author: PEOPLE.jonas, createdAt: minutesAgo(9), text: "Looks good to me", resolved: true },
  ];
  return (
    <Stack gap="sm">
      <Column width={400}>
        <CommentsPanel
          comments={comments}
          now={NOW}
          filter={filter}
          onFilterChange={setFilter}
          sort={sort}
          onSortChange={setSort}
          onRunEdit={noop}
          onUndoEdit={noop}
          onResolvedChange={noop}
        />
      </Column>
      <ResultBlock value={{ filter, sort }} />
    </Stack>
  );
}

export function renderNewCommentsPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "AgentCommentThread":
      return <LiveThread />;
    case "AgentCommentThread/working":
      return (
        <Column>
          <AgentCommentThread
            title="Docs review"
            messages={WORKING}
            now={NOW}
            defaultOpenReportIds={["w2"]}
            assistant={ATLAS}
            onReply={noop}
          />
        </Column>
      );
    case "AgentCommentThread/states":
      return (
        <Column>
          <Stack gap="lg">
            <AgentCommentThread messages={[]} loading />
            <AgentCommentThread messages={[]} error="The thread could not be loaded." onRetry={noop} />
            <AgentCommentThread messages={[]} assistant={ATLAS} onReply={noop} />
          </Stack>
        </Column>
      );
    case "CommentsPanel":
      return <LivePanel />;
    case "CommentsPanel/host-status":
      return <HostStatus />;
    case "CommentsPanel/states":
      return (
        <Column width={400}>
          <Stack gap="lg">
            <CommentsPanel comments={[]} loading />
            <CommentsPanel comments={[]} error="Comments could not be loaded." onRetry={noop} />
            <CommentsPanel comments={[]} currentUser={PEOPLE.noah} onAdd={noop} />
          </Stack>
        </Column>
      );
    default:
      return undefined;
  }
}
