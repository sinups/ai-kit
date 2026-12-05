"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Button, Stack, Text } from "@mantine/core";
import { IconAsterisk, IconBrandGoogle, IconBrandMeta, IconBrandOpenai } from "@tabler/icons-react";
import { ParallelAttempts, type ParallelAttempt } from "@sinups/ai-kit";
import { ClientOnly, NarrowFrame, PreviewControls } from "@/app/components/previews/frames";

const TICK = 300;
const TIME_SCALE = 20;

type Plan = {
  attempt: Omit<ParallelAttempt, "status" | "progress" | "step" | "score" | "note" | "cost" | "startedAt" | "endedAt">;
  duration: number;
  outcome: "done" | "failed";
  stopAt?: number;
  score?: number;
  note: string;
  cost: number;
  steps: string[];
};

const OPUS = { id: "opus", name: "Opus", version: "5.5", icon: <IconAsterisk color="var(--mantine-color-orange-6)" /> };
const GPT = { id: "gpt", name: "GPT-6 Sol", icon: <IconBrandOpenai /> };
const GEMINI = { id: "gemini", name: "Gemini 3.8 Pro", icon: <IconBrandGoogle color="var(--mantine-color-blue-6)" /> };
const LLAMA = { id: "llama", name: "Llama 5", icon: <IconBrandMeta color="var(--mantine-color-indigo-6)" /> };

const PLANS: Plan[] = [
  {
    attempt: { id: "opus", model: OPUS, approach: "Add a retry with backoff" },
    duration: 7800,
    outcome: "done",
    score: 78,
    note: "20/20 runs green · adds 1.4s per test",
    cost: 0.31,
    steps: ["Reading checkout.spec.ts", "Writing the retry", "Running tests 12/20"],
  },
  {
    attempt: { id: "gpt", model: GPT, approach: "Mock the payment API" },
    duration: 6600,
    outcome: "done",
    score: 94,
    note: "20/20 runs green · suite 30% faster",
    cost: 0.27,
    steps: ["Reading payment.ts", "Writing the mock", "Running tests 17/20"],
  },
  {
    attempt: { id: "gemini", model: GEMINI, approach: "Wait for the network to settle" },
    duration: 9000,
    outcome: "failed",
    stopAt: 0.62,
    note: "Still flaky – 3 of 20 runs failed",
    cost: 0.18,
    steps: ["Reading checkout.spec.ts", "Adding the wait", "Running tests 2/20"],
  },
];

function endOf(plan: Plan) {
  return plan.outcome === "failed" ? plan.duration * (plan.stopAt ?? 1) : plan.duration;
}

function attemptAt(plan: Plan, start: number, elapsed: number): ParallelAttempt {
  const end = endOf(plan);
  const share = Math.min(1, elapsed / plan.duration);
  if (elapsed < end) {
    const step = plan.steps[Math.min(plan.steps.length - 1, Math.floor(share * plan.steps.length))];
    return {
      ...plan.attempt,
      status: "running",
      progress: Math.round(share * 100),
      step,
      cost: Math.round(plan.cost * share * 100) / 100,
      startedAt: start,
    };
  }
  return {
    ...plan.attempt,
    status: plan.outcome,
    progress: plan.outcome === "failed" ? Math.round((plan.stopAt ?? 1) * 100) : 100,
    score: plan.score,
    note: plan.note,
    cost: plan.cost,
    startedAt: start,
    endedAt: start + end * TIME_SCALE,
  };
}

function settledAttempts(start: number): ParallelAttempt[] {
  return PLANS.map((plan) => attemptAt(plan, start, plan.duration));
}

function useRace() {
  const [start, setStart] = useState(() => Date.now());
  const [now, setNow] = useState(start);
  const finished = now - start >= Math.max(...PLANS.map(endOf));

  useEffect(() => {
    if (finished) return;
    const id = window.setInterval(() => setNow(Date.now()), TICK);
    return () => window.clearInterval(id);
  }, [finished, start]);

  const restart = () => {
    const next = Date.now();
    setStart(next);
    setNow(next);
  };

  return { attempts: PLANS.map((plan) => attemptAt(plan, start, now - start)), finished, restart };
}

function LivePreview() {
  const { attempts, finished, restart } = useRace();
  return (
    <Stack gap={0}>
      <PreviewControls justify="flex-start">
        <Button size="xs" variant="default" onClick={restart} disabled={!finished}>
          Run again
        </Button>
      </PreviewControls>
      <div className="p-4 max-sm:p-3">
        <ParallelAttempts attempts={attempts} task="Fix the flaky checkout test" />
      </div>
    </Stack>
  );
}

function SettledPreview() {
  const [attempts] = useState(() => settledAttempts(Date.now() - 200_000));
  return (
    <div className="p-4 max-sm:p-3">
      <ParallelAttempts attempts={attempts} task="Fix the flaky checkout test" />
    </div>
  );
}

function ControlledPreview() {
  const [attempts] = useState(() => settledAttempts(Date.now() - 200_000));
  const [picked, setPicked] = useState<string | null>(null);
  const chosen = attempts.find((attempt) => attempt.id === picked);
  return (
    <Stack gap="sm" className="p-4 max-sm:p-3">
      <ParallelAttempts
        attempts={attempts}
        task="Fix the flaky checkout test"
        picked={picked}
        onPick={(attempt) => setPicked(attempt.id)}
      />
      <Text size="xs" c="var(--ae-fg-muted)" aria-live="polite">
        {chosen ? `Applying the patch from ${chosen.model.name}` : "Pick the attempt to apply"}
      </Text>
    </Stack>
  );
}

function StatesPreview() {
  return (
    <Stack gap="xl" className="p-4 max-sm:p-3">
      <ParallelAttempts attempts={[]} loading task="Draft the release notes" />
      <ParallelAttempts attempts={[]} task="Draft the release notes" />
      <ParallelAttempts
        attempts={[]}
        task="Draft the release notes"
        error="Could not load the attempts of this run."
        onRetry={() => undefined}
      />
    </Stack>
  );
}

function NarrowPreview() {
  const [attempts] = useState<ParallelAttempt[]>(() => {
    const start = Date.now() - 90_000;
    return [
      {
        id: "opus",
        model: OPUS,
        approach: "Rewrite the parser as a streaming state machine with recovery",
        status: "running",
        progress: 64,
        step: "Running the parser fixtures in tests/parser/streaming-recovery.spec.ts",
        cost: 0.42,
        startedAt: start,
      },
      {
        id: "gpt",
        model: GPT,
        approach: "Patch the tokenizer",
        status: "done",
        score: 81,
        note: "All 214 fixtures pass · 12% slower on large files",
        cost: 0.19,
        startedAt: start,
        endedAt: start + 71_000,
      },
      {
        id: "llama",
        model: LLAMA,
        approach: "Port the grammar",
        status: "cancelled",
        progress: 22,
        note: "Stopped after the budget ran out",
        cost: 0.05,
        startedAt: start,
        endedAt: start + 30_000,
      },
      {
        id: "gemini",
        model: GEMINI,
        approach: "Add a fallback",
        status: "queued",
      },
    ];
  });
  return (
    <NarrowFrame>
      <div className="p-3">
        <ParallelAttempts
          attempts={attempts}
          task="Make the config parser handle partial input without crashing"
        />
      </div>
    </NarrowFrame>
  );
}

function ReadOnlyPreview() {
  const [attempts] = useState(() => settledAttempts(Date.now() - 86_400_000));
  return (
    <div className="p-4 max-sm:p-3">
      <ParallelAttempts
        attempts={attempts}
        title="Run report"
        task="Fix the flaky checkout test"
        defaultPicked="opus"
        readOnly
      />
    </div>
  );
}

export function renderNewAttemptsPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "ParallelAttempts":
      return (
        <ClientOnly>
          <LivePreview />
        </ClientOnly>
      );
    case "ParallelAttempts/settled":
      return (
        <ClientOnly>
          <SettledPreview />
        </ClientOnly>
      );
    case "ParallelAttempts/controlled":
      return (
        <ClientOnly>
          <ControlledPreview />
        </ClientOnly>
      );
    case "ParallelAttempts/states":
      return <StatesPreview />;
    case "ParallelAttempts/narrow":
      return (
        <ClientOnly>
          <NarrowPreview />
        </ClientOnly>
      );
    case "ParallelAttempts/read-only":
      return (
        <ClientOnly>
          <ReadOnlyPreview />
        </ClientOnly>
      );
    default:
      return undefined;
  }
}
