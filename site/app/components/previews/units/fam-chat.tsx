"use client";

import { useState, type ReactNode } from "react";
import { Stack, Text } from "@mantine/core";
import { IconBook2, IconBug, IconCode } from "@tabler/icons-react";
import { StarterCategories, TranscriptSearch, stepMatchIndex } from "@sinups/ai-kit";
import { NarrowFrame, ResultBlock, noop } from "@/app/components/previews/frames";

function SearchState({
  label,
  initial,
  total,
}: {
  label: string;
  initial: string;
  total: number;
}) {
  const [query, setQuery] = useState(initial);
  const [active, setActive] = useState(0);
  const count = query.trim() ? total : 0;
  const activeIndex = count === 0 ? -1 : Math.min(active, count - 1);
  return (
    <Stack gap={6}>
      <Text size="xs" c="dimmed">
        {label}
      </Text>
      <TranscriptSearch
        value={query}
        onChange={(value) => {
          setQuery(value);
          setActive(0);
        }}
        activeIndex={activeIndex}
        total={count}
        onNext={() => setActive(stepMatchIndex(activeIndex, count, 1))}
        onPrevious={() => setActive(stepMatchIndex(activeIndex, count, -1))}
        onClose={noop}
      />
    </Stack>
  );
}

function TranscriptSearchStates() {
  return (
    <NarrowFrame className="p-3">
      <Stack gap="md">
        <SearchState label="Matches" initial="retry" total={6} />
        <SearchState label="No matches" initial="timeout" total={0} />
        <SearchState label="Empty query" initial="" total={0} />
      </Stack>
    </NarrowFrame>
  );
}

const CATEGORIES = [
  {
    id: "code",
    label: "Code",
    icon: <IconCode size={14} />,
    starters: [
      { id: "tests", label: "Write tests for a file", value: "Write tests for " },
      { id: "review", label: "Review my branch" },
    ],
  },
  {
    id: "bugs",
    label: "Bugs",
    icon: <IconBug size={14} />,
    starters: [{ id: "flaky", label: "Find a flaky test" }],
  },
  {
    id: "docs",
    label: "Docs",
    icon: <IconBook2 size={14} />,
    starters: [{ id: "readme", label: "Draft a README" }],
  },
];

function StarterCategoriesNone() {
  const [picked, setPicked] = useState<unknown>(null);
  return (
    <Stack gap="md" className="w-full max-w-xl">
      <StarterCategories
        categories={CATEGORIES}
        defaultValue={null}
        align="center"
        onSelect={(item) => setPicked(item)}
      />
      <ResultBlock value={picked} />
    </Stack>
  );
}

export function renderFamChatPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "TranscriptSearch/states":
      return <TranscriptSearchStates />;
    case "StarterCategories/none":
      return <StarterCategoriesNone />;
    default:
      return undefined;
  }
}
