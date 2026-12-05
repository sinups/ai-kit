"use client";

import { useEffect, useState, type ReactNode } from "react";
import { SegmentedControl, Stack, ThemeIcon } from "@mantine/core";
import {
  IconBook,
  IconBrandGithub,
  IconBrandNotion,
  IconFileAlert,
  IconFileText,
  IconMessage,
  IconNews,
  IconWorld,
  type TablerIcon,
} from "@tabler/icons-react";
import { RerankList, type RerankChunk } from "@sinups/ai-kit";
import { ClientOnly, NarrowFrame, PreviewControls, ResultBlock } from "@/app/components/previews/frames";

const RERANKER = { name: "Reranker", description: "Cross-encoder" };

function SourceMark({ icon: Icon, color }: { icon: TablerIcon; color: string }) {
  return (
    <ThemeIcon variant="filled" color={color} size="100%" radius="xs">
      <Icon stroke={2} style={{ width: "88%", height: "88%" }} />
    </ThemeIcon>
  );
}

const DOCS = <SourceMark icon={IconFileText} color="blue" />;
const CHANGELOG = <SourceMark icon={IconNews} color="orange" />;
const THREAD = <SourceMark icon={IconMessage} color="violet" />;
const RUNBOOK = <SourceMark icon={IconFileAlert} color="red" />;
const WEBSITE = <SourceMark icon={IconWorld} color="teal" />;

const ROTATE: RerankChunk[] = [
  {
    id: "create",
    title: "API keys › Creating a key",
    snippet: "Create a key under Settings → API keys and copy it – it's shown only once.",
    site: "Docs",
    icon: DOCS,
    similarity: 0.82,
    relevance: 0.31,
  },
  {
    id: "rotate",
    title: "API keys › Rotating keys",
    snippet: "Create the new key first, deploy it, then revoke the old one – both work for 24 hours.",
    site: "Docs",
    icon: DOCS,
    similarity: 0.8,
    relevance: 0.96,
  },
  {
    id: "changelog",
    title: "Changelog 2.14",
    snippet: "Keys can now overlap: an old key stays valid for 24 hours after a new one is made.",
    site: "Changelog",
    icon: CHANGELOG,
    similarity: 0.79,
    relevance: 0.88,
  },
  {
    id: "peak",
    title: "Key rotation at peak",
    snippet: "We rotated during peak and got 401s – revoke only once the deploy is done.",
    site: "Support thread",
    icon: THREAD,
    similarity: 0.77,
    relevance: 0.74,
  },
  {
    id: "security",
    title: "Security overview",
    snippet: "All keys are stored hashed and encrypted at rest.",
    site: "Runbook",
    icon: RUNBOOK,
    similarity: 0.75,
    relevance: 0.12,
  },
  {
    id: "incident",
    title: "Runbook › Incident 412",
    snippet: "The live key was revoked before the new one was out: 9 minutes of failed calls.",
    site: "Runbook",
    icon: RUNBOOK,
    similarity: 0.68,
    relevance: 0.61,
  },
];

const REFUND: RerankChunk[] = [
  {
    id: "policy",
    title: "Billing › Refund policy",
    snippet: "Annual plans can be refunded within 30 days, monthly plans are not refunded.",
    site: "Docs",
    icon: DOCS,
    similarity: 0.86,
    relevance: 0.93,
  },
  {
    id: "pricing",
    title: "Pricing page",
    snippet: "Save 20% with an annual plan. Cancel any time from the billing settings.",
    site: "Website",
    icon: WEBSITE,
    similarity: 0.84,
    relevance: 0.22,
  },
  {
    id: "macro",
    title: "Support macro › Refund request",
    snippet: "Check the plan and the date of the last charge before you promise a refund.",
    site: "Support thread",
    icon: THREAD,
    similarity: 0.71,
    relevance: 0.81,
  },
  {
    id: "proration",
    title: "Billing › Proration",
    snippet: "Upgrades are prorated to the day; downgrades apply from the next period.",
    site: "Docs",
    icon: DOCS,
    similarity: 0.7,
    relevance: 0.57,
  },
  {
    id: "tax",
    title: "Invoices and tax",
    snippet: "VAT is added for customers in the EU unless a VAT number is given.",
    site: "Docs",
    icon: DOCS,
    similarity: 0.66,
    relevance: 0.08,
  },
];

const QUESTIONS = [
  { query: "How do I rotate an API key without downtime?", chunks: ROTATE },
  { query: "Can a customer on an annual plan get a refund?", chunks: REFUND },
];

const unscored = (chunks: RerankChunk[]) =>
  chunks.map(({ relevance: _relevance, ...chunk }) => chunk);

function scoredUpTo(chunks: RerankChunk[], count: number): RerankChunk[] {
  const order = [...chunks].sort((a, b) => b.similarity - a.similarity).map((chunk) => chunk.id);
  const scored = new Set(order.slice(0, count));
  return chunks.map((chunk) => (scored.has(chunk.id) ? chunk : { ...chunk, relevance: undefined }));
}

function useLiveRerank() {
  const [step, setStep] = useState(0);
  const [question, setQuestion] = useState(0);
  const { query, chunks } = QUESTIONS[question];
  const settle = chunks.length + 1 + 7;
  useEffect(() => {
    const timer = window.setTimeout(
      () => {
        if (step >= settle) {
          setStep(0);
          setQuestion((current) => (current + 1) % QUESTIONS.length);
          return;
        }
        setStep(step + 1);
      },
      step === 0 ? 1200 : 520,
    );
    return () => window.clearTimeout(timer);
  }, [step, settle]);
  return { query, chunks: step === 0 ? unscored(chunks) : scoredUpTo(chunks, step) };
}

function MainPreview() {
  const { query, chunks } = useLiveRerank();
  return <RerankList model={RERANKER} query={query} chunks={chunks} topK={3} />;
}

function TopKPreview() {
  const [topK, setTopK] = useState("3");
  return (
    <Stack gap="sm">
      <PreviewControls justify="flex-start">
        <SegmentedControl
          size="xs"
          value={topK}
          onChange={setTopK}
          data={["0", "1", "2", "3", "4", "6"]}
          aria-label="Chunks that go into the prompt"
        />
      </PreviewControls>
      <RerankList
        model={RERANKER}
        query="How do I rotate an API key without downtime?"
        chunks={ROTATE}
        topK={Number(topK)}
      />
    </Stack>
  );
}

function SelectPreview() {
  const [selected, setSelected] = useState<RerankChunk | null>(ROTATE[3]);
  return (
    <Stack gap="sm">
      <RerankList
        model={{ name: "Cohere Rerank 3.5", description: "Hosted reranker" }}
        query="How do I rotate an API key without downtime?"
        chunks={ROTATE}
        selectedId={selected?.id ?? null}
        onSelect={setSelected}
      />
      <ResultBlock value={selected ? { open: selected.title, snippet: selected.snippet } : "Nothing selected"} />
    </Stack>
  );
}

const LOGOS: RerankChunk[] = [
  { ...REFUND[0], icon: <IconBook />, site: "Docs" },
  { ...REFUND[1], icon: <IconBrandNotion />, site: "Notion" },
  { ...REFUND[2], icon: <IconMessage />, site: "Intercom" },
  { ...REFUND[3], icon: <IconBrandGithub />, site: "GitHub" },
  { ...REFUND[4], icon: undefined, site: "Help center" },
];

function LogosPreview() {
  return (
    <RerankList
      model={{ name: "bge-reranker-v2", description: "Self-hosted" }}
      query="Can a customer on an annual plan get a refund?"
      chunks={LOGOS}
      topK={2}
    />
  );
}

function NarrowPreview() {
  const { query, chunks } = useLiveRerank();
  return (
    <NarrowFrame className="p-3">
      <RerankList model={RERANKER} query={query} chunks={chunks} />
    </NarrowFrame>
  );
}

const MANY: RerankChunk[] = Array.from({ length: 16 }, (_, index) => {
  const similarity = Number((0.9 - index * 0.03).toFixed(2));
  const relevance = Number(((Math.sin(index * 2.3 + 1) + 1) / 2).toFixed(2));
  return {
    id: `chunk-${index + 1}`,
    title:
      index === 2
        ? "Engineering handbook › Deployments › Zero-downtime releases with blue-green environments and key overlap"
        : `Knowledge base › Article ${index + 1}`,
    snippet:
      index === 2
        ? "A very long paragraph about switching traffic between two environments, draining connections, warming caches and rotating every secret twice so nothing breaks."
        : `Passage ${index + 1} of the knowledge base that the vector search returned.`,
    site: index % 3 === 0 ? "Handbook" : "Docs",
    similarity,
    relevance: index === 2 ? 0.97 : relevance,
  };
});

function ManyPreview() {
  return (
    <RerankList
      model={RERANKER}
      query="What does the handbook say about deploying without downtime, including secrets, caches and the order of steps?"
      chunks={MANY}
      topK={5}
      maxRows={6}
    />
  );
}

function StatesPreview() {
  return (
    <Stack gap="xl">
      <RerankList model={RERANKER} query="How do I rotate an API key without downtime?" chunks={[]} loading />
      <RerankList model={RERANKER} query="What is our policy on pets in the office?" chunks={[]} />
      <RerankList
        model={RERANKER}
        query="How do I rotate an API key without downtime?"
        chunks={[]}
        error="The vector store did not answer in 10 seconds."
        onRetry={() => {}}
      />
    </Stack>
  );
}

export function renderNewRerankPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "RerankList":
      return (
        <ClientOnly>
          <MainPreview />
        </ClientOnly>
      );
    case "RerankList/top-k":
      return <TopKPreview />;
    case "RerankList/select":
      return <SelectPreview />;
    case "RerankList/logos":
      return <LogosPreview />;
    case "RerankList/narrow":
      return (
        <ClientOnly>
          <NarrowPreview />
        </ClientOnly>
      );
    case "RerankList/many":
      return <ManyPreview />;
    case "RerankList/states":
      return <StatesPreview />;
    default:
      return undefined;
  }
}
