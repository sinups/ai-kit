"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Stack } from "@mantine/core";
import {
  IconAsterisk,
  IconBrandChrome,
  IconBrandGithub,
  IconBrandGoogle,
  IconBrandNotion,
  IconBrandOpenai,
  IconBrandVercel,
  IconShieldCheck,
} from "@tabler/icons-react";
import { AgentLoop, type AgentLoopBack, type AgentLoopProps, type AgentLoopStep } from "@sinups/ai-kit";
import { ClientOnly, NarrowFrame } from "@/app/components/previews/frames";

const TICK_MS = 1600;
const REST_TICKS = 3;

const CLAUDE = <IconAsterisk color="var(--mantine-color-orange-7)" />;
const OPENAI = <IconBrandOpenai color="var(--ae-fg)" />;
const GEMINI = <IconBrandGoogle color="var(--mantine-color-blue-6)" />;
const GITHUB = { name: "GitHub", icon: <IconBrandGithub color="var(--ae-fg)" /> };
const VERCEL = { name: "Vercel", icon: <IconBrandVercel color="var(--ae-fg)" /> };
const CHROME = { name: "Chrome", icon: <IconBrandChrome color="var(--mantine-color-blue-6)" /> };
const NOTION = { name: "Notion", icon: <IconBrandNotion color="var(--ae-fg)" /> };
const SCANNER = { name: "Scanner", icon: <IconShieldCheck color="var(--ae-fg)" /> };

const BASE: AgentLoopStep[] = [
  { id: "plan", label: "Plan", agent: "Planner", model: "Opus 5.5", icon: CLAUDE, tools: [NOTION, GITHUB] },
  { id: "build", label: "Build", agent: "Builder", model: "GPT-5.1 Codex", icon: OPENAI, tools: [GITHUB, VERCEL] },
  { id: "qa", label: "QA", agent: "Tester", model: "Gemini 3 Pro", icon: GEMINI, tools: [CHROME, VERCEL] },
  { id: "review", label: "Review", agent: "Reviewer", model: "Opus 5.5", icon: CLAUDE, tools: [GITHUB] },
  { id: "security", label: "Security", agent: "Auditor", model: "Opus 5.5", icon: CLAUDE, tools: [SCANNER, GITHUB] },
];

const REASONS = {
  qa: ["Pay button overlaps the sticky footer at 375px", "Coupon total is off by one cent"],
  review: ["Asked for an error state when the code has expired"],
};

type Frame = {
  at: Partial<Record<string, Partial<AgentLoopStep>>>;
  counts: [number, number, number];
  durationMs: number;
};

const DONE = { status: "done" as const };

const FRAMES: Frame[] = [
  { at: { plan: { status: "running", summary: "Reading the issue and the spec", tokens: 9000, progress: 0.5 } }, counts: [0, 0, 0], durationMs: 41000 },
  { at: { plan: { ...DONE, summary: "Split the coupon feature into 4 changes", tokens: 15000, durationMs: 66000 }, build: { status: "running", summary: "Writing the coupon field and its API route", tokens: 25000 } }, counts: [0, 0, 0], durationMs: 113000 },
  { at: { build: { ...DONE, summary: "Coupon field and API route", tokens: 48000, durationMs: 140000 }, qa: { status: "running", summary: "Running 6 checks in the browser", tokens: 12000, progress: 0.4 } }, counts: [0, 0, 0], durationMs: 212000 },
  { at: { build: { status: "running", summary: "Moving the pay button above the footer", tokens: 61000 }, qa: { status: "queued", summary: "1 of 6 checks failed", tokens: 21000 } }, counts: [1, 0, 0], durationMs: 268000 },
  { at: { build: { status: "running", summary: "Rounding the coupon total", tokens: 84000 }, qa: { status: "queued", summary: "2 of 6 checks failed", tokens: 37000 } }, counts: [2, 0, 0], durationMs: 351000 },
  { at: { build: { ...DONE, summary: "Rounding fixed", tokens: 92000 }, qa: { ...DONE, summary: "6 of 6 checks passed", tokens: 53000, durationMs: 190000 }, review: { status: "running", summary: "Reading the diff", tokens: 6000, progress: 0.6 } }, counts: [2, 0, 0], durationMs: 412000 },
  { at: { build: { status: "running", summary: "Adding an error state for expired codes", tokens: 104000 }, review: { status: "queued", summary: "Asked for an error state", tokens: 13000 } }, counts: [2, 1, 0], durationMs: 505000 },
  { at: { build: { ...DONE, summary: "Added the error state", tokens: 130000, durationMs: 380000 }, review: { ...DONE, summary: "Approved – 2 small notes", tokens: 24000, durationMs: 95000 }, security: { status: "running", summary: "Scanning the new routes", tokens: 4200 } }, counts: [2, 1, 0], durationMs: 679000 },
  { at: { security: { ...DONE, summary: "No issues found", tokens: 11000, durationMs: 41000 } }, counts: [2, 1, 0], durationMs: 720000 },
];

function stepsAt(index: number): AgentLoopStep[] {
  const merged = BASE.map((step) => ({ ...step }) as AgentLoopStep);
  FRAMES.slice(0, index + 1).forEach((frame, position) => {
    merged.forEach((step, stepIndex) => {
      const change = frame.at[step.id];
      if (change) {
        merged[stepIndex] = { ...step, ...change, progress: position === index ? change.progress : undefined };
      }
    });
  });
  return merged;
}

function loopsAt(counts: [number, number, number]): AgentLoopBack[] {
  return [
    { from: "qa", to: "build", count: counts[0], label: "checks failed", reasons: REASONS.qa.slice(0, counts[0]) },
    { from: "review", to: "build", count: counts[1], label: "changes requested", reasons: REASONS.review.slice(0, counts[1]) },
    { from: "security", to: "build", count: counts[2], label: "vulnerability" },
  ];
}

type Artifacts = NonNullable<AgentLoopProps["artifacts"]>;

function artifactsAt(steps: AgentLoopStep[]): Artifacts {
  const status = (id: string) => steps.find((step) => step.id === id)?.status;
  const state = (id: string, label: string) => `${status(id) === "done" ? "Ready" : "Pending"} · ${label}`;
  return [
    { id: "mobile", title: "Checkout · 375px", caption: state("qa", "QA"), icon: CHROME.icon },
    { id: "desktop", title: "Checkout · 1440px", caption: state("qa", "QA"), icon: CHROME.icon },
    { id: "coupon", title: "Coupon applied", caption: state("qa", "QA"), icon: CHROME.icon },
    { id: "build-log", title: "Build log", caption: state("build", "Build"), icon: VERCEL.icon },
    { id: "scan", title: "Security scan", caption: state("security", "Security"), icon: GITHUB.icon },
  ];
}

function LiveLoop() {
  const [tick, setTick] = useState(1);
  useEffect(() => {
    const timer = window.setInterval(
      () => setTick((current) => (current >= FRAMES.length - 1 + REST_TICKS ? 0 : current + 1)),
      TICK_MS,
    );
    return () => window.clearInterval(timer);
  }, []);
  const frame = Math.min(tick, FRAMES.length - 1);
  const current = FRAMES[frame];
  const steps = stepsAt(frame);
  return (
    <AgentLoop
      title="Dev loop"
      subtitle="shop · feat/coupons"
      icon={<IconBrandGithub color="var(--ae-fg)" />}
      steps={steps}
      loops={loopsAt(current.counts)}
      durationMs={current.durationMs}
      artifacts={artifactsAt(steps)}
    />
  );
}

const FINISHED_STEPS = stepsAt(FRAMES.length - 1);
const FINISHED_LOOPS = loopsAt([2, 1, 0]);

const FAILED_STEPS: AgentLoopStep[] = stepsAt(7).map((step) =>
  step.id === "security"
    ? { ...step, status: "failed", summary: "Token leaks into the client bundle", tokens: 9100, progress: undefined }
    : step,
);

export function renderNewLoopPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "AgentLoop":
      return (
        <ClientOnly>
          <LiveLoop />
        </ClientOnly>
      );
    case "AgentLoop/finished":
      return (
        <AgentLoop
          title="Dev loop"
          subtitle="shop · feat/coupons"
          icon={<IconBrandGithub color="var(--ae-fg)" />}
          steps={FINISHED_STEPS}
          loops={FINISHED_LOOPS}
          durationMs={720000}
          artifacts={artifactsAt(FINISHED_STEPS)}
        />
      );
    case "AgentLoop/failed":
      return (
        <AgentLoop
          title="Dev loop"
          subtitle="shop · feat/coupons"
          steps={FAILED_STEPS}
          loops={[...FINISHED_LOOPS.slice(0, 2), { from: "security", to: "build", count: 0, label: "vulnerability" }]}
          durationMs={688000}
        />
      );
    case "AgentLoop/narrow":
      return (
        <NarrowFrame>
          <AgentLoop
            title="Dev loop"
            subtitle="shop · feat/coupons"
            steps={stepsAt(6)}
            loops={loopsAt([2, 1, 0])}
            durationMs={505000}
          />
        </NarrowFrame>
      );
    case "AgentLoop/states":
      return (
        <Stack gap="lg" w="100%">
          <AgentLoop title="Dev loop" steps={[]} loading />
          <AgentLoop title="Dev loop" steps={[]} />
          <AgentLoop
            title="Dev loop"
            steps={[]}
            error="Could not load the run of this branch."
            onRetry={() => undefined}
          />
        </Stack>
      );
    default:
      return undefined;
  }
}
