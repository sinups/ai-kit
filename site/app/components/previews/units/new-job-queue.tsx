"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button, Stack, Text } from "@mantine/core";
import { IconAsterisk, IconBrandGoogle, IconBrandOpenai, IconSparkles } from "@tabler/icons-react";
import {
  JobQueue,
  type QueueJob,
  type QueueJobKind,
  type QueueRateLimit,
  type QueueWorker,
} from "@sinups/ai-kit";
import { ClientOnly, NarrowFrame, PreviewControls } from "@/app/components/previews/frames";

const ORANGE = "var(--mantine-color-orange-6)";

const POOL: QueueWorker[] = [
  { id: "sonnet", model: { id: "sonnet", name: "Sonnet", version: "5.5", icon: <IconAsterisk color={ORANGE} /> } },
  { id: "gpt", model: { id: "gpt", name: "GPT-6 Sol", icon: <IconBrandOpenai /> } },
  { id: "gemini", model: { id: "gemini", name: "Gemini 3.8 Flash", icon: <IconBrandGoogle /> } },
  { id: "haiku", model: { id: "haiku", name: "Haiku", version: "5", icon: <IconAsterisk color={ORANGE} /> } },
  { id: "sonnet-2", name: "Sonnet 5.5 · 2", model: { id: "sonnet", name: "Sonnet", version: "5.5", icon: <IconAsterisk color={ORANGE} /> } },
  { id: "flash-2", name: "Flash · 2", model: { id: "gemini", name: "Gemini 3.8 Flash", icon: <IconSparkles /> } },
  { id: "gpt-2", name: "GPT-6 Sol · 2", model: { id: "gpt", name: "GPT-6 Sol", icon: <IconBrandOpenai /> } },
  { id: "haiku-2", name: "Haiku 5 · 2", model: { id: "haiku", name: "Haiku", version: "5", icon: <IconAsterisk color={ORANGE} /> } },
];

const WORK: Array<{ name: string; kind: QueueJobKind; detail: string; ms: number }> = [
  { name: "Score lead – Tailspin", kind: "llm", detail: "HubSpot", ms: 5200 },
  { name: "Draft reply – Hooli", kind: "llm", detail: "Zendesk", ms: 4400 },
  { name: "Search docs: refunds", kind: "tool", detail: "Docs index", ms: 1800 },
  { name: "Summarize ticket #4964", kind: "llm", detail: "Zendesk", ms: 3600 },
  { name: "Extract invoice fields", kind: "tool", detail: "Billing", ms: 2600 },
  { name: "Embed 240 docs", kind: "tool", detail: "Vector store", ms: 3000 },
  { name: "Classify 12 support emails", kind: "llm", detail: "Gmail", ms: 4000 },
  { name: "Research competitor pricing", kind: "agent", detail: "Sub-agent", ms: 6800 },
  { name: "Approve refund over $500", kind: "human", detail: "Finance", ms: 7000 },
  { name: "Post digest to #support", kind: "tool", detail: "Slack", ms: 1400 },
  { name: "Open PR #500", kind: "agent", detail: "GitHub", ms: 5600 },
];

const TICK = 400;
const WINDOW = 96_000;
const BASE = Date.UTC(2026, 11, 5, 9, 0, 0);

type SimJob = QueueJob & { worked: number; ms: number };

type Sim = {
  now: number;
  seq: number;
  jobs: SimJob[];
  done: number;
  failed: number;
};

function random(seed: number) {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

function makeJob(seq: number, at: number): SimJob {
  const work = WORK[seq % WORK.length];
  return {
    id: `job-${seq}`,
    name: work.name,
    kind: work.kind,
    detail: work.detail,
    status: "queued",
    enqueuedAt: at,
    priority: seq % 13 === 7 ? "high" : "normal",
    attempt: 1,
    maxAttempts: 3,
    worked: 0,
    ms: work.ms * (0.7 + random(seq) * 0.6),
  };
}

type Limits = { every: number; length: number; phase: number };

const BACKLOG_CAP = 16;

function limitsFor(now: number, limits: Limits | undefined): QueueRateLimit[] {
  if (!limits) return [];
  const { every, length, phase } = limits;
  const stretches: QueueRateLimit[] = [];
  const first = BASE + (Math.floor((now - WINDOW - BASE) / every) - 1) * every;
  for (let start = first; start <= now; start += every) {
    const from = start + every * phase;
    if (from <= now && from + length > now - WINDOW) {
      stretches.push({ from, until: from + length, label: "Token limit 2M/min" });
    }
  }
  return stretches;
}

function heldBy(now: number, limits: Limits | undefined) {
  return limitsFor(now, limits).some((limit) => Number(limit.from) <= now && now < Number(limit.until));
}

function step(sim: Sim, workers: QueueWorker[], held: boolean, load: number): Sim {
  const now = sim.now + TICK;
  let { seq, done, failed } = sim;
  let jobs = sim.jobs.map((job) => ({ ...job }));
  const wave = 0.5 + 0.5 * Math.sin(now / 9000);
  const waiting = jobs.filter((job) => job.status === "queued").length;
  if (waiting < BACKLOG_CAP && random(seq + now / TICK) < load * (0.16 + wave * 0.36)) {
    jobs.push(makeJob(seq, now));
    seq += 1;
  }
  for (const job of jobs) {
    if (job.status !== "running") continue;
    if (!workers.some((worker) => worker.id === job.workerId)) {
      job.status = "queued";
      job.workerId = undefined;
      job.startedAt = undefined;
      job.worked = 0;
      continue;
    }
    if (held) continue;
    job.worked += TICK;
    job.progress = Math.min(100, (job.worked / job.ms) * 100);
    if (job.worked >= job.ms) {
      const broke = random(Number(job.id.slice(4)) * 7 + (job.attempt ?? 1)) < 0.06;
      if (broke && (job.attempt ?? 1) < (job.maxAttempts ?? 1)) {
        job.status = "queued";
        job.attempt = (job.attempt ?? 1) + 1;
        job.workerId = undefined;
        job.startedAt = undefined;
        job.enqueuedAt = now;
        job.worked = 0;
        job.progress = undefined;
      } else {
        job.status = broke ? "failed" : "done";
        job.endedAt = now;
        if (broke) failed += 1;
        else done += 1;
      }
    }
  }
  if (!held) {
    const queue = jobs
      .filter((job) => job.status === "queued")
      .sort((a, b) => (a.priority === "high" ? 0 : 1) - (b.priority === "high" ? 0 : 1) || Number(a.enqueuedAt) - Number(b.enqueuedAt));
    for (const worker of workers) {
      if (jobs.some((job) => job.status === "running" && job.workerId === worker.id)) continue;
      const next = queue.shift();
      if (!next) break;
      next.status = "running";
      next.workerId = worker.id;
      next.startedAt = now;
      next.progress = 0;
    }
  }
  jobs = jobs.filter((job) => job.status === "queued" || job.status === "running" || Number(job.endedAt) > now - WINDOW);
  return { now, seq, jobs, done, failed };
}

function seed(workers: QueueWorker[], load: number, limits?: Limits): Sim {
  let sim: Sim = { now: BASE - WINDOW, seq: 0, jobs: [], done: 120, failed: 2 };
  const ticks = WINDOW / TICK;
  for (let index = 0; index < ticks; index += 1) {
    sim = step(sim, workers, heldBy(sim.now, limits), load);
  }
  return sim;
}

function useQueue({ workerCount = 4, load = 1, limits }: { workerCount?: number; load?: number; limits?: Limits }) {
  const [count, setCount] = useState(workerCount);
  const workers = POOL.slice(0, count);
  const [paused, setPaused] = useState(false);
  const [sim, setSim] = useState(() => seed(POOL.slice(0, workerCount), load, limits));
  const live = useRef({ workers, paused });
  live.current = { workers, paused };

  useEffect(() => {
    const id = window.setInterval(() => {
      setSim((current) => {
        const held = live.current.paused || heldBy(current.now, limits);
        return step(current, live.current.workers, held, load);
      });
    }, TICK);
    return () => window.clearInterval(id);
  }, [load, limits]);

  const promote = (target: QueueJob) =>
    setSim((current) => ({
      ...current,
      jobs: current.jobs.map((job) => (job.id === target.id ? { ...job, priority: "high" } : job)),
    }));
  const cancel = (target: QueueJob) =>
    setSim((current) => ({ ...current, jobs: current.jobs.filter((job) => job.id !== target.id) }));

  return {
    jobs: sim.jobs as QueueJob[],
    workers,
    now: sim.now,
    rateLimits: limitsFor(sim.now, limits),
    totals: { done: sim.done, failed: sim.failed },
    paused,
    onPausedChange: setPaused,
    onConcurrencyChange: setCount,
    onPromote: promote,
    onCancel: cancel,
  };
}

const LIVE_LIMITS: Limits = { every: 32_000, length: 8000, phase: 0.3 };
const RATE_LIMITS: Limits = { every: 18_000, length: 9000, phase: 0.9 };

function LivePreview() {
  const queue = useQueue({ limits: LIVE_LIMITS });
  return (
    <div className="p-4 max-sm:p-3">
      <JobQueue name="agent-jobs" window={WINDOW} backpressure={12} maxConcurrency={POOL.length} {...queue} />
    </div>
  );
}

function RateLimitPreview() {
  const queue = useQueue({ workerCount: 4, load: 0.55, limits: RATE_LIMITS });
  return (
    <div className="p-4 max-sm:p-3">
      <JobQueue name="support-bot" window={WINDOW} backpressure={6} {...queue} />
    </div>
  );
}

const SNAPSHOT_NOW = BASE;

const SNAPSHOT_JOBS: QueueJob[] = [
  { id: "s1", name: "Score lead – Tailspin", kind: "llm", detail: "HubSpot", status: "running", workerId: "sonnet", enqueuedAt: SNAPSHOT_NOW - 7600, startedAt: SNAPSHOT_NOW - 5200, progress: 62, attempt: 1, maxAttempts: 3 },
  { id: "s2", name: "Draft reply – Hooli", kind: "llm", detail: "Zendesk", status: "running", workerId: "gpt", enqueuedAt: SNAPSHOT_NOW - 6100, startedAt: SNAPSHOT_NOW - 1900, progress: 24 },
  { id: "s3", name: "Research competitor pricing", kind: "agent", detail: "Sub-agent", status: "running", workerId: "gemini", enqueuedAt: SNAPSHOT_NOW - 9000, startedAt: SNAPSHOT_NOW - 4100, progress: 48 },
  { id: "s4", name: "Extract invoice fields", kind: "tool", detail: "Billing", status: "queued", enqueuedAt: SNAPSHOT_NOW - 3500, attempt: 2, maxAttempts: 3 },
  { id: "s5", name: "Approve refund over $500", kind: "human", detail: "Finance", status: "queued", enqueuedAt: SNAPSHOT_NOW - 2100, priority: "high" },
  { id: "s6", name: "Embed 240 docs", kind: "tool", detail: "Vector store", status: "queued", enqueuedAt: SNAPSHOT_NOW - 1500 },
  { id: "s7", name: "Summarize ticket #4964", kind: "llm", status: "queued", enqueuedAt: SNAPSHOT_NOW - 900 },
  { id: "s8", name: "Post digest to #support", kind: "tool", status: "queued", enqueuedAt: SNAPSHOT_NOW - 400 },
  { id: "s9", name: "Classify 12 support emails", kind: "llm", status: "done", enqueuedAt: SNAPSHOT_NOW - 40_000, startedAt: SNAPSHOT_NOW - 30_000, endedAt: SNAPSHOT_NOW - 26_000 },
];

const SNAPSHOT_DEPTH = Array.from({ length: 40 }, (_, index) => ({
  at: SNAPSHOT_NOW - WINDOW + (index * WINDOW) / 39,
  depth: Math.max(0, Math.round(6 + 5 * Math.sin(index / 4) + (index > 30 ? (index - 30) * 0.4 : 0))),
}));

function ControlledPreview() {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <Stack gap={0}>
      <PreviewControls justify="flex-start">
        {SNAPSHOT_JOBS.slice(0, 5).map((job) => (
          <Button key={job.id} size="xs" variant="default" onClick={() => setOpen(job.id)}>
            {job.name.split(" ")[0]}
          </Button>
        ))}
        <Text size="xs" c="var(--ae-fg-muted)" aria-live="polite">
          {open ? `Open: ${open}` : "No card open"}
        </Text>
      </PreviewControls>
      <div className="p-4 max-sm:p-3">
        <JobQueue
          name="agent-jobs"
          jobs={SNAPSHOT_JOBS}
          workers={POOL.slice(0, 4)}
          now={SNAPSHOT_NOW}
          window={WINDOW}
          depth={SNAPSHOT_DEPTH}
          totals={{ done: 137, failed: 3 }}
          throughput={83}
          openJobId={open}
          onOpenJobChange={(id) => setOpen(id)}
          onPromote={() => undefined}
          onCancel={() => undefined}
        />
      </div>
    </Stack>
  );
}

function StatesPreview() {
  const workers = POOL.slice(0, 2);
  return (
    <Stack gap="xl" className="p-4 max-sm:p-3">
      <JobQueue jobs={[]} workers={workers} now={SNAPSHOT_NOW} loading />
      <JobQueue jobs={[]} workers={workers} now={SNAPSHOT_NOW} name="nightly-evals" />
      <JobQueue jobs={[]} workers={[]} now={SNAPSHOT_NOW} name="nightly-evals" />
      <JobQueue
        jobs={[]}
        workers={workers}
        now={SNAPSHOT_NOW}
        error="Could not reach the queue broker."
        onRetry={() => undefined}
      />
    </Stack>
  );
}

function NarrowPreview() {
  return (
    <NarrowFrame>
      <div className="p-3">
        <JobQueue
          name="agent-jobs"
          jobs={SNAPSHOT_JOBS}
          workers={POOL.slice(0, 4)}
          now={SNAPSHOT_NOW}
          window={WINDOW}
          depth={SNAPSHOT_DEPTH}
          backpressure={8}
          totals={{ done: 137, failed: 3 }}
          throughput={83}
          paused
          onPausedChange={() => undefined}
          onConcurrencyChange={() => undefined}
        />
      </div>
    </NarrowFrame>
  );
}

export function renderNewJobQueuePreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "JobQueue":
      return (
        <ClientOnly>
          <LivePreview />
        </ClientOnly>
      );
    case "JobQueue/rate-limit":
      return (
        <ClientOnly>
          <RateLimitPreview />
        </ClientOnly>
      );
    case "JobQueue/controlled":
      return <ControlledPreview />;
    case "JobQueue/states":
      return <StatesPreview />;
    case "JobQueue/narrow":
      return <NarrowPreview />;
    default:
      return undefined;
  }
}
