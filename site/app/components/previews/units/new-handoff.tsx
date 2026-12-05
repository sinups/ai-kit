"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Button, Stack, Text } from "@mantine/core";
import {
  IconAsterisk,
  IconBrandGithub,
  IconBrandGoogle,
  IconBrandNotion,
  IconBrandOpenai,
  IconBrandSlack,
} from "@tabler/icons-react";
import { HandoffTrail, type Handoff, type HandoffAgent } from "@sinups/ai-kit";
import { ClientOnly, NarrowFrame, PreviewControls } from "@/app/components/previews/frames";

const STEP_MS = 1600;

const SLACK = <IconBrandSlack color="var(--mantine-color-grape-6)" />;
const GITHUB = <IconBrandGithub color="var(--ae-fg)" />;
const NOTION = <IconBrandNotion color="var(--ae-fg)" />;

const RESEARCHER: HandoffAgent = {
  id: "researcher",
  name: "Researcher",
  model: "Opus 5.5",
  cost: 1.27,
  description: "Finds the sources, pulls the facts and decides the angle.",
  icon: <IconAsterisk color="var(--mantine-color-orange-7)" />,
};

const WRITER: HandoffAgent = {
  id: "writer",
  name: "Writer",
  model: "GPT-5",
  cost: 0.57,
  description: "Turns the brief into a first draft in the team’s voice.",
  icon: <IconBrandOpenai color="var(--ae-fg)" />,
};

const REVIEWER: HandoffAgent = {
  id: "reviewer",
  name: "Reviewer",
  model: "Gemini Pro",
  cost: 0.3,
  description: "Checks every claim against its source before it ships.",
  icon: <IconBrandGoogle color="var(--mantine-color-blue-6)" />,
};

const MACRO_IN: Handoff = {
  id: "macro-in",
  from: "researcher",
  to: "writer",
  title: "Support macro for refunds",
  icon: SLACK,
  note: "Looks good",
  items: [
    { id: "replies", label: "50 good replies", kind: "source" },
    { id: "policy", label: "refund-policy.md", kind: "file" },
    {
      id: "edge",
      label: "2 edge cases",
      kind: "fact",
      lost: true,
      reason: "Left out to stay inside the context budget of the writer.",
    },
  ],
};

const NOTES_IN: Handoff = {
  id: "notes-in",
  from: "researcher",
  to: "writer",
  title: "API release notes",
  icon: GITHUB,
  note: "Looks good",
  items: [
    { id: "endpoints", label: "endpoints.yaml", kind: "file" },
    { id: "examples", label: "3 examples", kind: "source" },
    { id: "audience", label: "Write for integrators", kind: "decision" },
  ],
};

const MACRO_OUT: Handoff = {
  id: "macro-out",
  from: "writer",
  to: "reviewer",
  title: "Support macro for refunds",
  icon: SLACK,
  note: "Looks good",
  items: [
    { id: "draft", label: "Macro draft", kind: "file" },
    { id: "tone", label: "Tone: warm", kind: "decision" },
  ],
};

const REPLY_IN: Handoff = {
  id: "reply-in",
  from: "researcher",
  to: "writer",
  title: "Reply to churned team",
  icon: SLACK,
  status: "running",
  items: [
    { id: "brief", label: "reply-brief.md", kind: "file" },
    { id: "sources", label: "12 sources", kind: "source" },
    { id: "lead", label: "Lead with the fallback", kind: "decision" },
    {
      id: "history",
      label: "Support ticket history",
      kind: "source",
      lost: true,
      reason: "The ticket export timed out, the writer got the summary only.",
    },
  ],
};

const REPLY_OUT: Handoff = {
  id: "reply-out",
  from: "writer",
  to: "reviewer",
  title: "Reply to churned team",
  icon: SLACK,
  status: "running",
  items: [
    { id: "draft", label: "Reply draft v1", kind: "file" },
    { id: "tone", label: "Tone: candid", kind: "decision" },
  ],
};

type Relay = { agents: HandoffAgent[]; handoffs: Handoff[] };

const STEPS: Relay[] = [
  {
    agents: [
      { ...RESEARCHER, status: "working", task: { title: "Reply to churned team", icon: SLACK, note: "Reading sources" } },
      WRITER,
      REVIEWER,
    ],
    handoffs: [MACRO_IN, MACRO_OUT],
  },
  {
    agents: [
      { ...RESEARCHER, cost: 1.33, queue: [{ title: "Changelog v2", icon: GITHUB }, { title: "Pricing FAQ", icon: NOTION }] },
      { ...WRITER, status: "working", task: { title: "Reply to churned team", icon: SLACK, note: "Drafting" } },
      REVIEWER,
    ],
    handoffs: [REPLY_IN, MACRO_IN, MACRO_OUT],
  },
  {
    agents: [
      { ...RESEARCHER, cost: 1.33, queue: [{ title: "Changelog v2", icon: GITHUB }, { title: "Pricing FAQ", icon: NOTION }] },
      { ...WRITER, cost: 0.72 },
      { ...REVIEWER, status: "working", task: { title: "Reply to churned team", icon: SLACK, note: "Checking claims" } },
    ],
    handoffs: [{ ...REPLY_IN, status: "done", note: "Looks good" }, MACRO_IN, REPLY_OUT, MACRO_OUT],
  },
  {
    agents: [
      { ...RESEARCHER, cost: 1.33, queue: [{ title: "Changelog v2", icon: GITHUB }, { title: "Pricing FAQ", icon: NOTION }] },
      { ...WRITER, cost: 0.72 },
      { ...REVIEWER, cost: 0.37, status: "blocked", task: { title: "Reply to churned team", icon: SLACK, note: "Waiting for you" } },
    ],
    handoffs: [
      { ...REPLY_IN, status: "done", note: "Looks good" },
      MACRO_IN,
      { ...REPLY_OUT, status: "warning", note: "2 claims unchecked" },
      MACRO_OUT,
    ],
  },
];

function LivePreview() {
  const [step, setStep] = useState(0);
  const finished = step === STEPS.length - 1;

  useEffect(() => {
    if (finished) return;
    const id = window.setTimeout(() => setStep((current) => current + 1), STEP_MS);
    return () => window.clearTimeout(id);
  }, [finished, step]);

  return (
    <Stack gap={0}>
      <PreviewControls justify="flex-start">
        <Button size="xs" variant="default" onClick={() => setStep(0)} disabled={!finished}>
          Run again
        </Button>
      </PreviewControls>
      <div className="mx-auto w-full max-w-[820px] p-4 max-sm:p-3">
        <HandoffTrail {...STEPS[step]} />
      </div>
    </Stack>
  );
}

function DroppedPreview() {
  const [handoffs, setHandoffs] = useState<Handoff[]>([REPLY_IN, MACRO_IN]);
  const [restored, setRestored] = useState<string | null>(null);
  return (
    <Stack gap="sm" className="mx-auto w-full max-w-[560px] p-4 max-sm:p-3">
      <HandoffTrail
        agents={[RESEARCHER, { ...WRITER, status: "working", task: { title: "Reply to churned team", icon: SLACK, note: "Drafting" } }]}
        handoffs={handoffs}
        defaultExpandedIds={["reply-in"]}
        onRestore={(handoff, item) => {
          setHandoffs((current) =>
            current.map((entry) =>
              entry.id === handoff.id
                ? {
                    ...entry,
                    items: entry.items.map((other) =>
                      other.id === item.id ? { ...other, lost: false } : other,
                    ),
                  }
                : entry,
            ),
          );
          setRestored(item.label);
        }}
      />
      <Text size="xs" c="var(--ae-fg-muted)" aria-live="polite">
        {restored ? `“${restored}” goes to the writer again` : "Open a crossed-out item to see why it was dropped"}
      </Text>
    </Stack>
  );
}

const PIPELINE: HandoffAgent[] = [
  { id: "planner", name: "Planner", model: "Opus 5.5", cost: 0.42, status: "done", description: "Splits the migration into steps." },
  { id: "coder", name: "Coder", model: "Sonnet 5", cost: 2.1, status: "done", description: "Writes the change for each step." },
  { id: "tester", name: "Tester", model: "GPT-5 mini", cost: 0.38, status: "failed", description: "Runs the suite and reads the failures.", task: { title: "Auth middleware", note: "4 tests failing" } },
  { id: "shipper", name: "Shipper", model: "Haiku 5", description: "Opens the pull request." },
];

const PIPELINE_HANDOFFS: Handoff[] = [
  {
    id: "plan",
    from: "planner",
    to: "coder",
    title: "Auth middleware",
    note: "Looks good",
    items: [
      { id: "steps", label: "6 steps", kind: "note" },
      { id: "routes", label: "routes.ts", kind: "file" },
    ],
  },
  {
    id: "code",
    from: "coder",
    to: "tester",
    title: "Auth middleware",
    status: "failed",
    note: "Tests failing",
    items: [
      { id: "diff", label: "Diff of 9 files", kind: "file" },
      { id: "why", label: "Why sessions moved", kind: "decision", lost: true },
    ],
  },
];

function PipelinePreview() {
  return (
    <div className="mx-auto w-full max-w-[1000px] p-4 max-sm:p-3">
      <HandoffTrail agents={PIPELINE} handoffs={PIPELINE_HANDOFFS} />
    </div>
  );
}

function StatesPreview() {
  return (
    <Stack gap="xl" className="mx-auto w-full max-w-[720px] p-4 max-sm:p-3">
      <HandoffTrail agents={[]} loading />
      <HandoffTrail agents={[]} />
      <HandoffTrail agents={[]} error="Could not load the relay of this run." onRetry={() => undefined} />
    </Stack>
  );
}

function NarrowPreview() {
  return (
    <NarrowFrame>
      <div className="p-3">
        <HandoffTrail
          agents={[
            { ...RESEARCHER, queue: [{ title: "Changelog v2", icon: GITHUB }] },
            { ...WRITER, status: "working", task: { title: "Reply to churned team", icon: SLACK, note: "Drafting" } },
          ]}
          handoffs={[REPLY_IN, NOTES_IN]}
        />
      </div>
    </NarrowFrame>
  );
}

export function renderNewHandoffPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "HandoffTrail":
      return (
        <ClientOnly>
          <LivePreview />
        </ClientOnly>
      );
    case "HandoffTrail/dropped":
      return <DroppedPreview />;
    case "HandoffTrail/pipeline":
      return <PipelinePreview />;
    case "HandoffTrail/states":
      return <StatesPreview />;
    case "HandoffTrail/narrow":
      return <NarrowPreview />;
    default:
      return undefined;
  }
}
