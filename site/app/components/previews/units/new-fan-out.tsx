"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Stack } from "@mantine/core";
import { FanOutGrid, type FanOutTask, type FanOutTaskStatus } from "@sinups/ai-kit";
import { ClientOnly, NarrowFrame, ResultBlock } from "@/app/components/previews/frames";

const NAMES = [
  "silverwind", "bluewind", "northpeak", "lumen", "brightfield", "oakline", "copperhill", "redfern",
  "atlas", "harbor", "quartz", "meadow", "ember", "pinecrest", "tidal", "summit", "cobalt", "willow",
  "granite", "aurora", "falcon", "cedar", "orbit", "maple",
];
const DOMAINS = [".co", ".com", ".io", ".dev", ".ai"];
const FINDINGS = [
  "Series A · 62 people · Head of Data found",
  "Seed · 18 people · founder email found",
  "Series B · 140 people · VP Sales found",
  "Bootstrapped · 9 people · no contact yet",
  "Series C · 410 people · RevOps lead found",
];
const WORKERS = 12;
const TICK = 120;

function noise(seed: number) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

interface Plan {
  title: string;
  duration: number;
  retries: boolean;
  fails: boolean;
}

function plan(total: number, failing: number[]): Plan[] {
  return Array.from({ length: total }, (_, index) => ({
    title: `${NAMES[index % NAMES.length]}${index >= NAMES.length ? Math.floor(index / NAMES.length) + 1 : ""}${DOMAINS[index % DOMAINS.length]}`,
    duration: 600 + Math.round(noise(index + 1) * 900),
    retries: noise(index * 7 + 3) < 0.06,
    fails: failing.includes(index),
  }));
}

interface Run {
  now: number;
  tasks: FanOutTask[];
  retryAt: Map<string, number>;
}

function start(plans: Plan[]): Run {
  return {
    now: 0,
    tasks: plans.map((item, index) => ({ id: `t${index}`, title: item.title, status: "queued" })),
    retryAt: new Map(),
  };
}

function advance(run: Run, plans: Plan[], dt: number, workers: number): Run {
  const now = run.now + dt;
  const retryAt = new Map(run.retryAt);
  const tasks = run.tasks.map((task, index): FanOutTask => {
    const item = plans[index];
    if (task.status === "retrying" && now >= (retryAt.get(task.id) ?? 0)) {
      retryAt.delete(task.id);
      return { ...task, status: "running", startedAt: now, attempts: (task.attempts ?? 1) + 1 };
    }
    if (task.status !== "running" || task.startedAt === undefined || now - Number(task.startedAt) < item.duration) {
      return task;
    }
    if (item.retries && (task.attempts ?? 1) === 1) {
      retryAt.set(task.id, now + 900);
      return { ...task, status: "retrying" };
    }
    if (item.fails) {
      return {
        ...task,
        status: "failed",
        endedAt: now,
        cost: 0.004,
        error: "The site answered 403 three times – the crawler is blocked",
      };
    }
    return {
      ...task,
      status: "completed",
      endedAt: now,
      cost: Math.round((0.008 + noise(index + 11) * 0.01) * 1000) / 1000,
      result: FINDINGS[index % FINDINGS.length],
    };
  });
  let active = tasks.filter((task) => task.status === "running" || task.status === "retrying").length;
  for (let index = 0; index < tasks.length && active < workers; index += 1) {
    if (tasks[index].status === "queued") {
      tasks[index] = {
        ...tasks[index],
        status: "running",
        startedAt: now,
        attempts: tasks[index].attempts ?? 1,
        worker: `Researcher ${(index % workers) + 1}`,
      };
      active += 1;
    }
  }
  return { now, tasks, retryAt };
}

function simulate(plans: Plan[], until: number, workers = WORKERS): Run {
  let run = start(plans);
  while (run.now < until) {
    run = advance(run, plans, TICK, workers);
  }
  return run;
}

function requeue(run: Run, ids: string[]): Run {
  return {
    ...run,
    tasks: run.tasks.map((task) =>
      ids.includes(task.id)
        ? { ...task, status: "queued", endedAt: undefined, error: undefined, attempts: (task.attempts ?? 1) + 1 }
        : task,
    ),
  };
}

const LEADS = plan(240, [9, 57, 163]);

function useLiveRun(plans: Plan[], warm: number) {
  const [run, setRun] = useState(() => simulate(plans, warm));
  const pause = useRef(0);
  useEffect(() => {
    const timer = window.setInterval(() => {
      setRun((current) => {
        const busy = current.tasks.some(
          (task) => task.status === "queued" || task.status === "running" || task.status === "retrying",
        );
        if (busy) {
          pause.current = 0;
          return advance(current, plans, TICK, WORKERS);
        }
        pause.current += TICK;
        return pause.current > 6000 ? simulate(plans, warm) : current;
      });
    }, TICK);
    return () => window.clearInterval(timer);
  }, [plans, warm]);
  return [run, setRun] as const;
}

function MainPreview() {
  const [run, setRun] = useLiveRun(LEADS, 3600);
  return (
    <FanOutGrid
      tasks={run.tasks}
      now={run.now}
      workers={WORKERS}
      job="Enrich 240 leads"
      onRetryFailed={(ids) => setRun((current) => requeue(current, ids))}
    />
  );
}

const MID_RUN = simulate(LEADS, 9000);

function OpenTaskPreview() {
  const [selected, setSelected] = useState<FanOutTask | null>(MID_RUN.tasks[3]);
  return (
    <Stack gap="md">
      <FanOutGrid
        tasks={MID_RUN.tasks}
        now={MID_RUN.now}
        workers={WORKERS}
        job="Enrich 240 leads"
        selectedId={selected?.id ?? null}
        onSelect={setSelected}
      />
      <ResultBlock value={selected ? `Open the run of ${selected.title}` : undefined} />
    </Stack>
  );
}

const PAGES = plan(120, [41]).map((item, index) => ({
  ...item,
  title: `help/${["billing", "export", "sso", "webhooks", "teams", "api-keys"][index % 6]}-${index + 1}.md`,
}));
const PAGES_RUN = simulate(PAGES, 6000, 8);

const credits = (amount: number) => `${Math.round(amount * 1000).toLocaleString("en-US")} credits`;

function CreditsPreview() {
  return (
    <FanOutGrid
      tasks={PAGES_RUN.tasks}
      now={PAGES_RUN.now}
      workers={8}
      title="Translate"
      job="Translate 120 help pages to German"
      formatCost={credits}
    />
  );
}

const FINISHED = simulate(LEADS, 40_000);

function FinishedPreview() {
  const [retried, setRetried] = useState<string[] | null>(null);
  const [filter, setFilter] = useState<FanOutTaskStatus | null>("failed");
  return (
    <Stack gap="md">
      <FanOutGrid
        tasks={FINISHED.tasks}
        job="Enrich 240 leads"
        filter={filter}
        onFilterChange={setFilter}
        onRetryFailed={(ids) => setRetried(ids)}
      />
      <ResultBlock value={retried ? { retry: retried.map((id) => FINISHED.tasks.find((task) => task.id === id)?.title) } : undefined} />
    </Stack>
  );
}

const EVALS = plan(64, [12, 40]).map((item, index) => ({ ...item, title: `eval-${String(index + 1).padStart(3, "0")}` }));

function NarrowPreview() {
  const [run] = useLiveRun(EVALS, 2400);
  return (
    <NarrowFrame className="p-3">
      <FanOutGrid tasks={run.tasks} now={run.now} workers={WORKERS} title="Evals" job="Run 64 evals on the new prompt" />
    </NarrowFrame>
  );
}

const LONG: FanOutTask[] = [
  {
    id: "long-1",
    title: "enterprise-customer-success-and-onboarding-knowledge-base-migration-batch-0001.example-corporation.com",
    status: "completed",
    worker: "Knowledge base migration worker with a very long name 7",
    startedAt: 0,
    endedAt: 2400,
    cost: 0.21,
    result:
      "Moved 48 articles, rewrote 112 internal links, flagged 6 articles whose screenshots show the old navigation, and left a note for the docs team about three articles that contradict each other on refund windows. Nothing was published yet.",
  },
  ...Array.from({ length: 29 }, (_, index): FanOutTask => ({
    id: `long-${index + 2}`,
    title: `knowledge-base-article-${index + 2}-with-a-long-slug-that-does-not-wrap`,
    status: index < 12 ? "completed" : index < 15 ? "failed" : index < 20 ? "running" : "queued",
    startedAt: index * 100,
    endedAt: index < 15 ? index * 100 + 1800 : undefined,
    cost: index < 15 ? 0.12 : undefined,
    error: index >= 12 && index < 15 ? "The article links to a page that no longer exists" : undefined,
  })),
];

function LongPreview() {
  return (
    <FanOutGrid
      tasks={LONG}
      job="Migrate every article of the customer success and onboarding knowledge base to the new help center"
      defaultSelectedId="long-1"
    />
  );
}

function StatesPreview() {
  return (
    <Stack gap="xl">
      <FanOutGrid tasks={[]} job="Enrich 240 leads" loading />
      <FanOutGrid tasks={[]} job="Enrich 240 leads" />
      <FanOutGrid
        tasks={[]}
        job="Enrich 240 leads"
        error="Could not load the tasks: the run service did not answer."
        onRetry={() => {}}
      />
    </Stack>
  );
}

export function renderNewFanOutPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "FanOutGrid":
      return (
        <ClientOnly>
          <MainPreview />
        </ClientOnly>
      );
    case "FanOutGrid/open-task":
      return <OpenTaskPreview />;
    case "FanOutGrid/credits":
      return <CreditsPreview />;
    case "FanOutGrid/finished":
      return <FinishedPreview />;
    case "FanOutGrid/narrow":
      return (
        <ClientOnly>
          <NarrowPreview />
        </ClientOnly>
      );
    case "FanOutGrid/long":
      return <LongPreview />;
    case "FanOutGrid/states":
      return <StatesPreview />;
    default:
      return undefined;
  }
}
