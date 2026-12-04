"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Box, Paper, SegmentedControl, Stack } from "@mantine/core";
import {
  ContextCompaction,
  type ContextCompactionEntry,
  type ContextCompactionFoldedEntry,
} from "@sinups/ai-kit";
import { NarrowFrame, PreviewControls, wait } from "@/app/components/previews/frames";

const LIMIT = 200_000;

const BASE: ContextCompactionEntry[] = [
  { id: "system", kind: "system", label: "System prompt", tokens: 3_400 },
  { id: "tools", kind: "tools", label: "12 tools", tokens: 8_900 },
];

const RUN: ContextCompactionEntry[] = [
  { id: "u1", kind: "user", label: "The upload test fails on CI every few runs – can you find out why?", tokens: 500 },
  { id: "a1", kind: "assistant", label: "Reading the test and the retry helper first", tokens: 700 },
  { id: "t1", kind: "tool", label: "grep · uploadWithRetry", tokens: 5_800 },
  { id: "f1", kind: "file", label: "src/upload/client.ts", tokens: 17_600 },
  { id: "t2", kind: "tool", label: "read_file · retry.ts", tokens: 12_900 },
  { id: "a2", kind: "assistant", label: "The backoff timer is not faked, so the test races the clock", tokens: 1_100 },
  { id: "f2", kind: "file", label: "src/upload/client.test.ts", tokens: 21_300 },
  { id: "t3", kind: "tool", label: "run_tests · 31 passed, 1 failed", tokens: 24_800 },
  { id: "a3", kind: "assistant", label: "Faking timers in the retry suite", tokens: 900 },
  { id: "t4", kind: "tool", label: "edit_file · client.test.ts", tokens: 8_200 },
  { id: "t5", kind: "tool", label: "run_tests · 32 passed", tokens: 26_100 },
  { id: "a4", kind: "assistant", label: "All 32 pass – the race is gone", tokens: 1_000 },
  { id: "u2", kind: "user", label: "Great. Does the download client have the same problem?", tokens: 300 },
  { id: "f3", kind: "file", label: "src/download/client.test.ts", tokens: 31_400 },
  { id: "a5", kind: "assistant", label: "Same pattern – applying the same fix there", tokens: 800 },
];

function fold(
  entries: ContextCompactionEntry[],
  keepLast: number,
  cycle = 0,
): ContextCompactionEntry[] {
  const body = entries.filter((entry) => entry.kind !== "system" && entry.kind !== "tools");
  const folding = body.slice(0, Math.max(0, body.length - keepLast));
  const folded: ContextCompactionFoldedEntry[] = folding.flatMap((entry) =>
    entry.kind === "summary"
      ? (entry.folded ?? [])
      : [{ id: entry.id, kind: entry.kind, label: entry.label, tokens: entry.tokens }],
  );
  const summary: ContextCompactionEntry = {
    id: `summary-${cycle}`,
    kind: "summary",
    label: "Summary – upload test race found and fixed, download next",
    tokens: 3_100,
    folded,
  };
  return [...BASE, summary, ...body.slice(body.length - keepLast)];
}

const FULL = [...BASE, ...RUN.slice(0, 12)];
const AFTER = fold(FULL, 2);
const NEAR = [...BASE, ...RUN.slice(0, 12), RUN[13]];

function LiveRun() {
  const [entries, setEntries] = useState<ContextCompactionEntry[]>(BASE);
  const [compacting, setCompacting] = useState<string[]>([]);
  const entriesRef = useRef(entries);
  const step = useRef(0);
  const cycle = useRef(0);
  const busy = useRef(false);

  const show = (next: ContextCompactionEntry[]) => {
    entriesRef.current = next;
    setEntries(next);
  };

  const compact = async () => {
    if (busy.current) return;
    busy.current = true;
    const current = entriesRef.current;
    const body = current.filter((entry) => entry.kind !== "system" && entry.kind !== "tools");
    setCompacting(body.slice(0, Math.max(0, body.length - 2)).map((entry) => entry.id));
    await wait(1_800);
    setCompacting([]);
    cycle.current += 1;
    show(fold(entriesRef.current, 2, cycle.current));
    busy.current = false;
  };

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (busy.current) return;
      const current = entriesRef.current;
      const used = current.reduce((sum, entry) => sum + entry.tokens, 0);
      if (used >= LIMIT * 0.8) {
        void compact();
        return;
      }
      if (step.current >= RUN.length) {
        step.current = 0;
        cycle.current += 1;
        show(BASE);
        return;
      }
      const next = RUN[step.current];
      step.current += 1;
      show([...current, { ...next, id: `${next.id}-${cycle.current}` }]);
    }, 1_100);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <ContextCompaction
      entries={entries}
      limit={LIMIT}
      title="Fix the flaky upload test"
      model="Claude Sonnet"
      compacting={compacting}
      onCompact={compact}
    />
  );
}

function StatesPreview() {
  const [state, setState] = useState("loading");
  return (
    <Stack gap="md" className="w-full">
      <PreviewControls justify="flex-start">
        <SegmentedControl
          size="xs"
          value={state}
          onChange={setState}
          data={[
            { value: "loading", label: "Loading" },
            { value: "empty", label: "Empty" },
            { value: "error", label: "Error" },
          ]}
        />
      </PreviewControls>
      <Box maw={460} mx="auto" w="100%">
        <ContextCompaction
          entries={state === "empty" ? [] : AFTER}
          limit={LIMIT}
          title="Fix the flaky upload test"
          model="Claude Sonnet"
          loading={state === "loading"}
          rows={5}
          error={
            state === "error" ? "Compaction failed: the model timed out. Try again." : undefined
          }
          onCompact={() => {}}
        />
      </Box>
    </Stack>
  );
}

function Card({ children }: { children: ReactNode }) {
  return (
    <Box maw={460} mx="auto" w="100%">
      {children}
    </Box>
  );
}

export function renderNewCompactionPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "ContextCompaction":
    case "ContextCompaction/live":
      return (
        <Card>
          <LiveRun />
        </Card>
      );
    case "ContextCompaction/summary":
      return (
        <Card>
          <ContextCompaction
            entries={AFTER}
            limit={LIMIT}
            title="Fix the flaky upload test"
            model="Claude Sonnet"
            onCompact={() => {}}
          />
        </Card>
      );
    case "ContextCompaction/near-limit":
      return (
        <Card>
          <ContextCompaction
            entries={NEAR}
            limit={LIMIT}
            title="Fix the flaky upload test"
            model="Claude Sonnet"
            onCompact={() => wait(1_500)}
          />
        </Card>
      );
    case "ContextCompaction/compacting":
      return (
        <Card>
          <ContextCompaction
            entries={FULL}
            limit={LIMIT}
            title="Fix the flaky upload test"
            model="Claude Sonnet"
            compacting={FULL.slice(2, 12).map((entry) => entry.id)}
            onCompact={() => {}}
          />
        </Card>
      );
    case "ContextCompaction/states":
      return <StatesPreview />;
    case "ContextCompaction/narrow":
      return (
        <NarrowFrame className="p-3">
          <ContextCompaction
            entries={AFTER}
            limit={LIMIT}
            title="Fix the flaky upload test in the download and upload clients"
            model="Claude Sonnet 4.5 (1M context)"
            rows={5}
            onCompact={() => {}}
          />
        </NarrowFrame>
      );
    case "ContextCompaction/in-panel":
      return (
        <NarrowFrame className="p-4">
          <Paper withBorder p="md" bg="var(--ae-bg-secondary)">
            <ContextCompaction
              entries={FULL.slice(0, 8)}
              limit={LIMIT}
              title="Context"
              withCard={false}
              rows={6}
            />
          </Paper>
        </NarrowFrame>
      );
    default:
      return undefined;
  }
}
