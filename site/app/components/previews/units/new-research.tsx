"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@mantine/core";
import {
  IconBrandFigma,
  IconBrandGithub,
  IconBrandGoogle,
  IconBrandIntercom,
  IconBrandMedium,
  IconBrandNotion,
  IconBrandOpenai,
  IconBrandStripe,
  IconBrandVercel,
  IconBrandYcombinator,
  IconFileTypePdf,
} from "@tabler/icons-react";
import {
  ResearchProgress,
  type ResearchSection,
  type ResearchSource,
  type ResearchStatus,
} from "@sinups/ai-kit";
import { ClientOnly, noop, PreviewControls } from "@/app/components/previews/frames";

const QUESTION = "How are SaaS companies pricing AI agents in 2026?";
const AGENT = { name: "research-agent", displayName: "Research agent", color: "blue" };
const MODEL = { id: "opus", name: "Claude Opus", version: "5.5" };

const SOURCES: Omit<ResearchSource, "status">[] = [
  {
    id: "stripe",
    title: "Billing for AI products",
    url: "https://stripe.com/blog/billing-for-ai",
    icon: <IconBrandStripe />,
    quote:
      "Most AI companies we work with now combine a platform fee with usage – credits that roll over keep customers from rationing the product.",
    highlight: "a platform fee with usage",
  },
  {
    id: "github",
    title: "Premium requests in Copilot",
    domain: "github.blog",
    icon: <IconBrandGithub />,
    quote: "Every plan includes a monthly allowance of premium requests; more can be bought as you go.",
    highlight: "monthly allowance",
  },
  { id: "figma", title: "AI credits on every plan", domain: "figma.com", icon: <IconBrandFigma /> },
  { id: "vercel", title: "v0 moves to credits", domain: "vercel.com", icon: <IconBrandVercel /> },
  { id: "notion", title: "Notion AI in Business", domain: "notion.com", icon: <IconBrandNotion /> },
  { id: "intercom", title: "Fin's price per resolution", domain: "intercom.com", icon: <IconBrandIntercom /> },
  { id: "gartner", title: "Agentic pricing report 2026", domain: "gartner.com · PDF", icon: <IconFileTypePdf /> },
  { id: "medium", title: "10 pricing hacks for AI", domain: "medium.com", icon: <IconBrandMedium /> },
  { id: "openai", title: "API pricing", domain: "openai.com", icon: <IconBrandOpenai /> },
  { id: "gemini", title: "Gemini API pricing", domain: "ai.google.dev", icon: <IconBrandGoogle /> },
  { id: "yc", title: "Pricing AI agents like labor", domain: "ycombinator.com", icon: <IconBrandYcombinator /> },
];

const SKIPPED = "medium";

const SECTIONS: (Omit<ResearchSection, "status"> & { summary: string; words: number; cites: string[] })[] = [
  {
    id: "models",
    title: "Pricing models in use",
    summary: "Seats give way to included credits plus usage",
    words: 580,
    cites: ["stripe", "github", "figma", "vercel"],
  },
  {
    id: "platforms",
    title: "What the big platforms charge",
    summary: "Agents bundled into business plans, credits on top",
    words: 520,
    cites: ["github", "notion", "intercom"],
  },
  {
    id: "outcome",
    title: "Paying per outcome",
    summary: "Per resolved task, still rare but growing",
    words: 350,
    cites: ["intercom", "gartner"],
  },
  {
    id: "costs",
    title: "Model costs and margins",
    summary: "Caching and batching keep model costs in check",
    words: 360,
    cites: ["openai", "gemini", "stripe", "gartner"],
  },
  {
    id: "recommend",
    title: "What to recommend",
    summary: "A base fee, credits included, outcomes on top",
    words: 240,
    cites: ["gartner", "yc"],
  },
];

const LAST_STEP = SECTIONS.length * 2 + 2;

function snapshot(step: number): { sources: ResearchSource[]; sections: ResearchSection[] } {
  const sources = SOURCES.map((source, index): ResearchSource => {
    if (index < step) return { ...source, status: source.id === SKIPPED ? "skipped" : "read" };
    if (index === step) return { ...source, status: "reading" };
    return { ...source, status: "queued" };
  });
  const sections = SECTIONS.map((section, index): ResearchSection => {
    const writingFrom = index * 2 + 1;
    const doneAt = index * 2 + 3;
    if (step >= doneAt) return { ...section, status: "done" };
    if (step >= writingFrom) {
      return { ...section, status: "writing", summary: undefined, words: 0, cites: section.cites.slice(0, 1) };
    }
    return { ...section, status: "queued", summary: undefined, words: 0, cites: [] };
  });
  return { sources, sections };
}

const READING = snapshot(4);
const FINISHED = snapshot(LAST_STEP);
const STOPPED = snapshot(6);

function Frame({ children, narrow = false }: { children: ReactNode; narrow?: boolean }) {
  return (
    <div className="flex w-full flex-col p-4 max-sm:p-3">
      <div className={narrow ? "mx-auto w-full max-w-[360px]" : "mx-auto w-full max-w-[760px]"}>
        {children}
      </div>
    </div>
  );
}

function LiveRun() {
  const [run, setRun] = useState(() => ({ step: 0, startedAt: Date.now() - 76_000 }));
  const [endedAt, setEndedAt] = useState<number | undefined>(undefined);
  const [stopped, setStopped] = useState(false);
  const done = run.step >= LAST_STEP;

  useEffect(() => {
    if (done || stopped) return undefined;
    const timer = window.setTimeout(() => setRun((current) => ({ ...current, step: current.step + 1 })), 1800);
    return () => window.clearTimeout(timer);
  }, [run.step, done, stopped]);

  useEffect(() => {
    if ((done || stopped) && endedAt === undefined) setEndedAt(Date.now());
  }, [done, stopped, endedAt]);

  const { sources, sections } = snapshot(run.step);
  const status: ResearchStatus = stopped ? "stopped" : done ? "done" : "running";
  const replay = () => {
    setRun({ step: 0, startedAt: Date.now() - 76_000 });
    setEndedAt(undefined);
    setStopped(false);
  };

  return (
    <div className="flex w-full flex-col">
      <PreviewControls justify="flex-start">
        <Button variant="default" size="xs" onClick={replay}>
          Replay
        </Button>
      </PreviewControls>
      <Frame>
        <ResearchProgress
          question={QUESTION}
          agent={AGENT}
          model={MODEL}
          sources={sources}
          sections={sections}
          status={status}
          startedAt={run.startedAt}
          endedAt={endedAt}
          onStop={() => setStopped(true)}
          onDeeper={noop}
          onOpen={noop}
        />
      </Frame>
    </div>
  );
}

const LONG_SOURCES: ResearchSource[] = [
  {
    id: "long",
    title: "A very long title of a research paper about usage-based pricing of autonomous agents in enterprise software",
    url: "https://papers.example.org/2026/usage-based-pricing-of-autonomous-agents",
    status: "read",
    quote: "Customersprefercreditsthatrolloverbecausetheyremovethefearofrunningoutmidmonth.",
  },
  { id: "broken", title: "Pricing page that would not load", domain: "example.com", status: "failed" },
  ...FINISHED.sources,
];

const LONG_SECTIONS: ResearchSection[] = [
  ...FINISHED.sections.slice(0, 2),
  {
    id: "long-section",
    title: "Why outcome-based pricing is hard to forecast for buyers with seasonal demand",
    status: "done",
    summary: "Buyers want a cap; vendors want a floor; both agree on a monthly true-up that nobody reads",
    words: 12_480,
    cites: ["long", "stripe", "github", "figma", "vercel", "notion", "openai"],
  },
  { id: "failed-section", title: "Regional price differences", status: "failed" },
];

export function renderNewResearchPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "ResearchProgress":
      return (
        <ClientOnly>
          <LiveRun />
        </ClientOnly>
      );
    case "ResearchProgress/reading":
      return (
        <ClientOnly>
          <Frame>
            <ResearchProgress
              question={QUESTION}
              agent={AGENT}
              model={MODEL}
              sources={READING.sources}
              sections={READING.sections}
              startedAt={Date.now() - 76_000}
              onStop={noop}
              onDeeper={noop}
              defaultOpenSource="stripe"
            />
          </Frame>
        </ClientOnly>
      );
    case "ResearchProgress/finished":
      return (
        <Frame>
          <ResearchProgress
            question={QUESTION}
            agent={AGENT}
            model={MODEL}
            sources={FINISHED.sources}
            sections={FINISHED.sections}
            status="done"
            startedAt={0}
            endedAt={252_000}
            onOpen={noop}
          />
        </Frame>
      );
    case "ResearchProgress/planning":
      return (
        <ClientOnly>
          <Frame>
            <ResearchProgress
              question={QUESTION}
              agent={AGENT}
              model={MODEL}
              sources={[]}
              sections={[]}
              startedAt={Date.now() - 4_000}
              onStop={noop}
            />
          </Frame>
        </ClientOnly>
      );
    case "ResearchProgress/stopped":
      return (
        <Frame>
          <ResearchProgress
            question={QUESTION}
            agent={AGENT}
            model={MODEL}
            sources={STOPPED.sources}
            sections={STOPPED.sections}
            status="stopped"
            startedAt={0}
            endedAt={131_000}
          />
        </Frame>
      );
    case "ResearchProgress/error":
      return (
        <Frame>
          <ResearchProgress
            question={QUESTION}
            agent={AGENT}
            model={MODEL}
            sources={STOPPED.sources}
            sections={STOPPED.sections}
            status="error"
            error="The search provider stopped answering after 3 retries."
            onRetry={noop}
            startedAt={0}
            endedAt={98_000}
          />
        </Frame>
      );
    case "ResearchProgress/long":
      return (
        <Frame>
          <ResearchProgress
            question={QUESTION}
            agent={{ ...AGENT, displayName: "Competitive intelligence research agent" }}
            model={MODEL}
            sources={LONG_SOURCES}
            sections={LONG_SECTIONS}
            status="done"
            startedAt={0}
            endedAt={1_384_000}
            onOpen={noop}
            rows={6}
          />
        </Frame>
      );
    case "ResearchProgress/narrow":
      return (
        <ClientOnly>
          <Frame narrow>
            <ResearchProgress
              question={QUESTION}
              agent={AGENT}
              model={MODEL}
              sources={READING.sources}
              sections={READING.sections}
              startedAt={Date.now() - 76_000}
              onStop={noop}
              onDeeper={noop}
            />
          </Frame>
        </ClientOnly>
      );
    default:
      return undefined;
  }
}
