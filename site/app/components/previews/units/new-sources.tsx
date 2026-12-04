"use client";

import { useState, type ReactNode } from "react";
import { SegmentedControl, Stack, Text } from "@mantine/core";
import {
  CitationChip,
  CitedText,
  MessageActions,
  SourceList,
  getMessageSources,
  type CitedSegment,
  type Source,
} from "@sinups/ai-kit";
import { NarrowFrame, PreviewControls } from "@/app/components/previews/frames";

const OFFSITE: Source[] = [
  {
    id: "notion",
    title: "Offsite plan – shortlist and budget",
    site: "Notion",
    url: "https://www.notion.so/offsite-plan",
    snippet: "Twelve people, three nights, a budget of €3,600 for the stay.",
  },
  {
    id: "slack",
    title: "#team-offsite – who can make which dates",
    site: "Slack",
    url: "https://app.slack.com/client/team-offsite",
  },
  {
    id: "wiki",
    title: "Alfama – the oldest district of Lisbon",
    site: "Wikipedia",
    url: "https://en.wikipedia.org/wiki/Alfama",
    snippet:
      "Alfama is the oldest district of Lisbon, on the slope between the castle and the river.",
  },
  {
    id: "airbnb",
    title: "Two linked houses in Alfama, sleeps 12",
    site: "Airbnb",
    url: "https://www.airbnb.com/rooms/alfama",
    date: "May 2026",
  },
  {
    id: "flights",
    title: "Direct flights from Berlin and Munich to Lisbon",
    site: "Google Flights",
    url: "https://www.google.com/travel/flights",
  },
  {
    id: "hotel",
    title: "Hotel Memmo Alfama – group rates",
    site: "memmohotels.com",
    url: "https://www.memmohotels.com/alfama",
  },
];

const OFFSITE_ANSWER: CitedSegment[] = [
  {
    text: "Alfama is the best fit for the 12-person offsite: walkable, quiet in the mornings and inside the budget you set.",
    cite: ["notion", "wiki"],
  },
  { text: " 14–16 May works for everyone, Jonas joins on day two.", cite: ["slack"] },
  {
    text: " Two linked houses come to €2,880 for three nights, about 20% less than the hotel.",
    cite: ["airbnb", "hotel"],
    paragraph: true,
  },
  { text: " Book the houses this week – only one May weekend is still free." },
];

const CACHING: Source[] = [
  {
    id: "tokenwise",
    title: "Prompt caching, explained: what gets stored and for how long",
    site: "Tokenwise",
    url: "https://tokenwise.dev/prompt-caching",
    date: "Sep 18, 2026",
    snippet:
      "A cached prefix is read instead of recomputed. On prompts over 10,000 tokens this cut time to first token by up to 80% in our tests.",
  },
  {
    id: "latency",
    title: "Ordering a prompt for cache hits",
    site: "Latency Notes",
    url: "https://latencynotes.io/ordering",
  },
  {
    id: "inference",
    title: "Semantic caches in production",
    site: "Inference Weekly",
    url: "https://inferenceweekly.com/semantic-cache",
  },
];

const CACHING_TEXT =
  "The biggest win is prompt caching: the provider reuses the processed start of your prompt, so a long system prompt isn't recomputed on every call [1]. It only works while that start stays identical, so put the system prompt and tools first and anything that changes per request last [2, 1].\n\nFor repeated questions, add a semantic cache in front of the model: close matches get a stored answer in about 40 ms [3]. Stream the rest, so people see the first words early.";

const LONG: Source[] = [
  {
    id: "long",
    title:
      "A very long report title that keeps going: quarterly infrastructure spend by region, team and provider with notes",
    url: "https://reports.internal.example.com/infrastructure/quarterly-spend-by-region-team-provider",
  },
  { id: "pdf", title: "board-minutes-2026-11-final-final-v3.pdf", site: "Drive" },
  { id: "short", title: "Q3", site: "Sheets" },
];

const MESSAGE_PARTS = [
  { type: "text", text: "Here is what I found." },
  {
    type: "source-url",
    sourceId: "s1",
    url: "https://arxiv.org/abs/2401.00001",
    title: "Long-context retrieval at scale",
  },
  {
    type: "source-url",
    sourceId: "s2",
    url: "https://www.anthropic.com/research",
    title: "Research overview",
  },
  {
    type: "source-document",
    sourceId: "d1",
    mediaType: "application/pdf",
    title: "Internal benchmark",
    filename: "benchmark.pdf",
  },
];

function Frame({ children, narrow = false }: { children: ReactNode; narrow?: boolean }) {
  return (
    <div className="flex w-full flex-col px-4 py-4">
      <div className={narrow ? "mx-auto w-full max-w-[360px]" : "mx-auto w-full max-w-[640px]"}>
        {children}
      </div>
    </div>
  );
}

function ControlledCitedText() {
  const [active, setActive] = useState<string | null>(null);
  return (
    <>
      <PreviewControls justify="flex-start">
        <SegmentedControl
          size="xs"
          value={active ?? "none"}
          onChange={(value) => setActive(value === "none" ? null : value)}
          data={[
            { value: "none", label: "None" },
            ...CACHING.map((source) => ({ value: source.id, label: source.site ?? source.title })),
          ]}
        />
      </PreviewControls>
      <Frame>
        <CitedText
          sources={CACHING}
          text={CACHING_TEXT}
          activeSourceId={active}
          onActiveSourceChange={setActive}
          sourcesPosition="none"
        />
      </Frame>
    </>
  );
}

export function renderNewSourcesPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "SourceList":
      return (
        <Frame>
          <SourceList sources={OFFSITE} withSummary pagesRead={14} />
        </Frame>
      );
    case "SourceList/list":
      return (
        <Frame>
          <SourceList sources={OFFSITE} layout="list" withSummary />
        </Frame>
      );
    case "SourceList/narrow":
      return (
        <NarrowFrame className="p-4">
          <SourceList sources={OFFSITE} />
        </NarrowFrame>
      );
    case "SourceList/states":
      return (
        <Frame>
          <Stack gap="lg">
            <SourceList sources={[]} loading />
            <SourceList sources={[]} />
            <SourceList sources={OFFSITE} error="Search failed. Try again in a minute." />
          </Stack>
        </Frame>
      );
    case "SourceList/long":
      return (
        <Frame narrow>
          <SourceList sources={LONG} />
        </Frame>
      );
    case "SourceList/chips":
      return (
        <Frame>
          <SourceList sources={OFFSITE} layout="chips" maxVisible={4} activeIds={["slack"]} />
        </Frame>
      );
    case "SourceList/from-message":
      return (
        <Frame>
          <SourceList sources={getMessageSources(MESSAGE_PARTS)} layout="list" />
        </Frame>
      );
    case "CitationChip":
      return (
        <Frame>
          <Text size="sm" component="div">
            Alfama fits the budget you{" "}
            <span className="whitespace-nowrap">
              set <CitationChip sources={OFFSITE} ids={["notion", "wiki"]} />
            </span>
            . Jonas joins on day{" "}
            <span className="whitespace-nowrap">
              two <CitationChip sources={OFFSITE} ids={["slack"]} />
            </span>
            .
          </Text>
        </Frame>
      );
    case "CitationChip/numbers":
      return (
        <Frame>
          <Text size="sm" component="div">
            Caching cuts time to first token by up to{" "}
            <span className="whitespace-nowrap">
              80%.
              <CitationChip sources={CACHING} ids={["tokenwise", "latency"]} display="number" />
            </span>{" "}
            Semantic caches answer close matches in 40{" "}
            <span className="whitespace-nowrap">
              ms.
              <CitationChip sources={CACHING} ids={["inference"]} display="number" />
            </span>
          </Text>
        </Frame>
      );
    case "CitedText":
      return (
        <Frame>
          <CitedText sources={CACHING} text={CACHING_TEXT} withSummary pagesRead={12} />
        </Frame>
      );
    case "CitedText/answer":
      return (
        <Frame>
          <Stack gap="md">
            <Text size="sm" fw={500}>
              Where should we hold the team offsite in Lisbon?
            </Text>
            <CitedText
              sources={OFFSITE}
              segments={OFFSITE_ANSWER}
              display="name"
              sourcesPosition="top"
              sourcesLayout="row"
            />
            <MessageActions
              messageRole="assistant"
              text={OFFSITE_ANSWER.map((segment) => segment.text).join("")}
              visibility="always"
              onFeedback={() => undefined}
            />
          </Stack>
        </Frame>
      );
    case "CitedText/controlled":
      return <ControlledCitedText />;
    default:
      return undefined;
  }
}
