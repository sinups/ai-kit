"use client";

import { useState, type ReactNode } from "react";
import { Stack } from "@mantine/core";
import { IconBolt } from "@tabler/icons-react";
import { RecommendationCard, type RecommendationOption } from "@sinups/ai-kit";
import { NarrowFrame, noop, wait } from "@/app/components/previews/frames";

const SYNC: RecommendationOption[] = [
  {
    id: "incremental",
    label: "Incremental sync",
    signal: 3,
    reason: (
      <>
        Only 4% of rows changed since yesterday – switching to <strong>Incremental sync</strong> saves about 40
        minutes.
      </>
    ),
  },
  {
    id: "full",
    label: "Full refresh",
    signal: 1,
    reason: (
      <>
        A <strong>Full refresh</strong> rebuilds every table. Safest after schema changes, but takes about 50
        minutes.
      </>
    ),
  },
  {
    id: "skip",
    label: "Skip tonight",
    signal: 0,
    reason: (
      <>
        <strong>Skip tonight</strong> keeps yesterday&apos;s numbers. Pick it only if nobody needs fresh data
        tomorrow morning.
      </>
    ),
  },
];

const PLAN: RecommendationOption[] = [
  {
    id: "team",
    label: "Team plan",
    signal: 2,
    reason: (
      <>
        Your workspace used 82% of its runs in 3 weeks. The <strong>Team plan</strong> doubles them for $12 more a
        month.
      </>
    ),
  },
  {
    id: "stay",
    label: "Stay on Pro",
    signal: 1,
    reason: (
      <>
        <strong>Stay on Pro</strong> and runs pause for 4 days at the end of most months.
      </>
    ),
  },
];

function Column({ children }: { children: ReactNode }) {
  return <div className="mx-auto w-full max-w-[472px] px-4 py-6 max-sm:px-3">{children}</div>;
}

function SyncRecommendation() {
  const [acceptedId, setAcceptedId] = useState<string | null>(null);
  const [accepting, setAccepting] = useState(false);
  return (
    <RecommendationCard
      options={SYNC}
      acceptedId={acceptedId}
      accepting={accepting}
      onAccept={async (option) => {
        setAccepting(true);
        await wait(700);
        setAccepting(false);
        setAcceptedId(option.id);
      }}
      onUndo={() => setAcceptedId(null)}
    />
  );
}

export function renderNewRecommendationPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "RecommendationCard":
      return (
        <Column>
          <div className="pt-24">
            <SyncRecommendation />
          </div>
        </Column>
      );
    case "RecommendationCard/alternative":
      return (
        <Column>
          <RecommendationCard options={SYNC} defaultValue="full" />
        </Column>
      );
    case "RecommendationCard/accepted":
      return (
        <Column>
          <RecommendationCard
            options={PLAN}
            title="Plan suggestion"
            icon={<IconBolt />}
            defaultAcceptedId="team"
            onUndo={noop}
          />
        </Column>
      );
    case "RecommendationCard/folded":
      return (
        <Column>
          <RecommendationCard options={SYNC} defaultOpen={false} />
        </Column>
      );
    case "RecommendationCard/narrow":
      return (
        <div className="py-6">
          <NarrowFrame className="p-3">
            <RecommendationCard options={SYNC} defaultValue="full" />
          </NarrowFrame>
        </div>
      );
    case "RecommendationCard/states":
      return (
        <Column>
          <Stack gap="lg">
            <RecommendationCard options={[]} loading />
            <RecommendationCard options={[]} />
            <RecommendationCard options={[]} error="Could not load the recommendation." onRetry={noop} />
          </Stack>
        </Column>
      );
    default:
      return undefined;
  }
}
