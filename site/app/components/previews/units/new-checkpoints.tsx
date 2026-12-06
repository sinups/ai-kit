"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Button, Stack, Text } from "@mantine/core";
import {
  IconBrandFigma,
  IconBrandGithub,
  IconBrandNotion,
  IconBrandSlack,
  IconBrandStripe,
  IconTerminal2,
  IconWorldSearch,
} from "@tabler/icons-react";
import {
  buildRewindPoints,
  CheckpointTrail,
  checkpointsFromRewindPoints,
  RewindDialog,
  type ChatMessage,
  type Checkpoint,
} from "@sinups/ai-kit";
import { ClientOnly, NarrowFrame, PreviewControls } from "@/app/components/previews/frames";

const STEP_MS = 1400;

const SLACK = <IconBrandSlack color="var(--mantine-color-grape-6)" />;
const GITHUB = <IconBrandGithub color="var(--ae-fg)" />;
const NOTION = <IconBrandNotion color="var(--ae-fg)" />;
const FIGMA = <IconBrandFigma color="var(--mantine-color-orange-6)" />;
const STRIPE = <IconBrandStripe color="var(--mantine-color-indigo-6)" />;

type Step = Omit<Checkpoint, "id" | "parentId" | "status">;

const FIRST_ATTEMPT: Step[] = [
  { title: "Read the brief", icon: SLACK, at: 9_000, cost: 0.02 },
  { title: "Scaffolded the pricing page", icon: GITHUB, at: 30_000, files: 4, cost: 0.06 },
  { title: "Wrote the plan copy", icon: NOTION, at: 47_000, files: 1, cost: 0.04 },
  { title: "Built the pricing table", icon: FIGMA, at: 81_000, files: 3, cost: 0.07 },
  { title: "Added Stripe checkout", icon: STRIPE, at: 122_000, files: 5, cost: 0.08 },
  { title: "Tests failing – 4 of 12", icon: GITHUB, at: 148_000, cost: 0.05 },
];

const SECOND_ATTEMPT: Step[] = [
  { title: "Switched to Stripe Elements", icon: STRIPE, files: 3, cost: 0.09 },
  { title: "Tests pass – 12 of 12", icon: GITHUB, cost: 0.03 },
  { title: "Opened the pull request", icon: GITHUB, files: 1, cost: 0.02 },
];

const FORKED: Checkpoint[] = [
  { id: "brief", ...FIRST_ATTEMPT[0] },
  { id: "scaffold", ...FIRST_ATTEMPT[1] },
  { id: "copy", ...FIRST_ATTEMPT[2] },
  { id: "table", ...FIRST_ATTEMPT[3] },
  { id: "checkout", ...FIRST_ATTEMPT[4] },
  { id: "failing", ...FIRST_ATTEMPT[5], status: "stopped" },
  { id: "elements", ...SECOND_ATTEMPT[0], parentId: "scaffold", at: 186_000 },
  { id: "pass", ...SECOND_ATTEMPT[1], at: 210_000 },
  { id: "pr", ...SECOND_ATTEMPT[2], at: 221_000, status: "failed" },
];

type Run = { checkpoints: Checkpoint[]; queue: Step[]; fork?: string; head?: string };

const START: Run = { checkpoints: [], queue: FIRST_ATTEMPT };

function advance(run: Run): Run {
  const settled = run.checkpoints.map((checkpoint) =>
    checkpoint.status === "running" ? { ...checkpoint, status: "done" as const } : checkpoint,
  );
  const [next, ...rest] = run.queue;
  if (!next) return { ...run, checkpoints: settled };
  const previous = settled[settled.length - 1]?.at ?? 0;
  return {
    checkpoints: [
      ...settled,
      {
        ...next,
        id: `checkpoint-${settled.length + 1}`,
        parentId: run.fork,
        at: next.at ?? previous + 24_000,
        status: "running",
      },
    ],
    queue: rest,
  };
}

function useRun() {
  const [run, setRun] = useState<Run>(START);
  const running = run.checkpoints.some((checkpoint) => checkpoint.status === "running");
  const finished = !running && run.queue.length === 0;

  useEffect(() => {
    if (finished) return;
    const id = window.setTimeout(() => setRun(advance), run.checkpoints.length === 0 ? 300 : STEP_MS);
    return () => window.clearTimeout(id);
  }, [finished, run]);

  const rewind = (checkpoint: Checkpoint) =>
    setRun((current) => ({
      checkpoints: current.checkpoints.map((item) =>
        item.status === "running" ? { ...item, status: "stopped" as const } : item,
      ),
      queue: SECOND_ATTEMPT,
      fork: checkpoint.id,
      head: checkpoint.id,
    }));

  const restart = () => setRun(START);

  return { checkpoints: run.checkpoints, head: run.head, rewind, restart, finished };
}

function LivePreview({ withControls = false }: { withControls?: boolean }) {
  const { checkpoints, head, rewind, restart, finished } = useRun();
  return (
    <Stack gap={0}>
      {withControls && (
        <PreviewControls justify="flex-start">
          <Button size="xs" variant="default" onClick={restart} disabled={!finished}>
            Run again
          </Button>
        </PreviewControls>
      )}
      <div className="mx-auto w-full max-w-[480px] p-4 max-sm:p-3">
        <CheckpointTrail
          checkpoints={checkpoints}
          head={head}
          task="Ship the pricing page"
          maxRows={8}
          onRewind={rewind}
        />
      </div>
    </Stack>
  );
}

function ForkedPreview() {
  const [picked, setPicked] = useState<Checkpoint | null>(null);
  return (
    <Stack gap="sm" className="mx-auto w-full max-w-[480px] p-4 max-sm:p-3">
      <CheckpointTrail checkpoints={FORKED} task="Ship the pricing page" onRewind={setPicked} />
      <Text size="xs" c="var(--ae-fg-muted)" aria-live="polite">
        {picked ? `Rewind to “${picked.title}” requested` : "Point at a checkpoint and press Rewind"}
      </Text>
    </Stack>
  );
}

const T0 = Date.parse("2026-12-05T09:00:00Z");

const CONVERSATION: ChatMessage[] = [
  { id: "u1", role: "user", createdAt: new Date(T0), parts: [{ type: "text", text: "Add a pricing page with three plans" }] },
  { id: "a1", role: "assistant", parts: [{ type: "text", text: "Scaffolded /pricing with three plan cards." }] },
  { id: "u2", role: "user", createdAt: new Date(T0 + 95_000), parts: [{ type: "text", text: "Use the copy from the Notion brief" }] },
  { id: "a2", role: "assistant", parts: [{ type: "text", text: "Copied the plan texts in." }] },
  { id: "u3", role: "user", createdAt: new Date(T0 + 260_000), parts: [{ type: "text", text: "Wire the buttons to Stripe checkout" }] },
  { id: "a3", role: "assistant", parts: [{ type: "text", text: "Checkout works in test mode." }] },
  { id: "u4", role: "user", createdAt: new Date(T0 + 410_000), parts: [{ type: "text", text: "Now add a yearly toggle" }] },
  { id: "a4", role: "assistant", parts: [{ type: "text", text: "Added the toggle, two tests fail." }] },
];

function ConversationPreview() {
  const checkpoints = useMemo(() => checkpointsFromRewindPoints(buildRewindPoints(CONVERSATION)), []);
  const [head, setHead] = useState<string | undefined>();
  const [pending, setPending] = useState<Checkpoint | null>(null);
  return (
    <div className="mx-auto w-full max-w-[480px] p-4 max-sm:p-3">
      <CheckpointTrail
        checkpoints={checkpoints}
        head={head}
        title="Conversation"
        task="Pricing page"
        onRewind={setPending}
      />
      <RewindDialog
        opened={pending !== null}
        onClose={() => setPending(null)}
        messages={CONVERSATION}
        defaultMessageId={pending?.id}
        onRewind={({ messageId }) => setHead(messageId)}
      />
    </div>
  );
}

const RESEARCH: Checkpoint[] = [
  { id: "q", title: "Framed the question", icon: <IconWorldSearch color="var(--mantine-color-blue-6)" />, at: 4_000 },
  { id: "s", title: "Searched 24 sources", icon: <IconWorldSearch color="var(--mantine-color-blue-6)" />, at: 52_000, cost: 0.11 },
  { id: "n", title: "Took notes on 9 papers", icon: <IconTerminal2 color="var(--ae-fg)" />, at: 131_000, files: 9, cost: 0.31 },
  { id: "d", title: "Drafted the summary", icon: NOTION, at: 204_000, files: 1, cost: 0.18 },
];

function ReadOnlyPreview() {
  return (
    <div className="mx-auto w-full max-w-[480px] p-4 max-sm:p-3">
      <CheckpointTrail checkpoints={RESEARCH} task="Literature review: retrieval for code" />
    </div>
  );
}

function StatesPreview() {
  return (
    <Stack gap="xl" className="mx-auto w-full max-w-[480px] p-4 max-sm:p-3">
      <CheckpointTrail checkpoints={[]} loading task="Ship the pricing page" />
      <CheckpointTrail checkpoints={[]} task="Ship the pricing page" />
      <CheckpointTrail
        checkpoints={[]}
        task="Ship the pricing page"
        error="Could not load the checkpoints of this run."
        onRetry={() => undefined}
      />
    </Stack>
  );
}

const LONG: Checkpoint[] = Array.from({ length: 12 }, (_, index) => ({
  id: `long-${index}`,
  title:
    index === 2
      ? "Refactored the authentication middleware so every route checks the session token"
      : `Step ${index + 1} of the migration`,
  icon: index % 2 ? GITHUB : <IconTerminal2 color="var(--ae-fg)" />,
  at: (index + 1) * 37_000,
  files: index % 3 === 0 ? undefined : index + 1,
  status: index === 11 ? "running" : undefined,
}));

function NarrowPreview() {
  return (
    <NarrowFrame>
      <div className="p-3">
        <CheckpointTrail
          checkpoints={LONG}
          task="Move the API to the new auth middleware"
          maxRows={6}
          onRewind={() => undefined}
        />
      </div>
    </NarrowFrame>
  );
}

export function renderNewCheckpointsPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "CheckpointTrail":
      return (
        <ClientOnly>
          <LivePreview />
        </ClientOnly>
      );
    case "CheckpointTrail/live":
      return (
        <ClientOnly>
          <LivePreview withControls />
        </ClientOnly>
      );
    case "CheckpointTrail/forked":
      return <ForkedPreview />;
    case "CheckpointTrail/conversation":
      return (
        <ClientOnly>
          <ConversationPreview />
        </ClientOnly>
      );
    case "CheckpointTrail/read-only":
      return <ReadOnlyPreview />;
    case "CheckpointTrail/states":
      return <StatesPreview />;
    case "CheckpointTrail/narrow":
      return <NarrowPreview />;
    default:
      return undefined;
  }
}
