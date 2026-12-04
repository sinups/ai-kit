"use client";

import { useState, type ReactNode } from "react";
import { Button, SegmentedControl } from "@mantine/core";
import {
  DiffFileList,
  type DiffFileListView,
  type FileChange,
} from "@sinups/ai-kit";
import { DIFF_FIXTURES } from "@/app/components/previews/diff";
import { NarrowFrame, PreviewControls } from "@/app/components/previews/frames";

const DECISIONS = {
  [DIFF_FIXTURES[4].path]: "accepted",
  [DIFF_FIXTURES[3].path]: "rejected",
} as const;

const DEEP_CHANGES: FileChange[] = [
  {
    path: "apps/web/src/features/billing/components/InvoiceSummaryCardWithDiscountBreakdown.tsx",
    status: "modified",
    additions: 84,
    deletions: 31,
  },
  {
    path: "apps/web/src/features/billing/hooks/use-invoice-totals-with-taxes-and-discounts.ts",
    status: "modified",
    additions: 22,
    deletions: 9,
  },
  {
    path: "apps/web/src/features/billing/hooks/use-discounts.ts",
    status: "added",
    additions: 41,
    deletions: 0,
  },
  {
    path: "packages/ui/src/primitives/overlay/dialog/internal/focus-trap/FocusTrapBoundary.tsx",
    status: "renamed",
    previousPath: "packages/ui/src/dialog/FocusTrap.tsx",
    additions: 3,
    deletions: 3,
  },
  {
    path: "packages/ui/src/primitives/overlay/dialog/internal/focus-trap/legacy-tab-order.ts",
    status: "deleted",
    additions: 0,
    deletions: 57,
  },
  {
    path: "CHANGELOG.md",
    status: "modified",
    additions: 6,
    deletions: 0,
  },
];

const ARRIVING: FileChange = {
  path: "packages/billing/src/discounts.ts",
  status: "added",
  additions: 38,
  deletions: 0,
};

function useSelection(initial: string | null) {
  const [selectedPath, setSelectedPath] = useState<string | null>(initial);
  return {
    selectedPath,
    onSelect: (change: FileChange) => setSelectedPath(change.path),
  };
}

function ListPreview() {
  const selection = useSelection(DIFF_FIXTURES[0].path);
  const [view, setView] = useState<DiffFileListView>("list");
  return (
    <NarrowFrame className="p-3">
      <DiffFileList
        changes={DIFF_FIXTURES}
        {...selection}
        viewedPaths={[DIFF_FIXTURES[1].path]}
        decisions={DECISIONS}
        view={view}
        onViewChange={setView}
      />
    </NarrowFrame>
  );
}

function TreePreview() {
  const selection = useSelection(DIFF_FIXTURES[0].path);
  const [view, setView] = useState<DiffFileListView>("tree");
  return (
    <NarrowFrame className="p-3">
      <DiffFileList
        changes={DIFF_FIXTURES}
        {...selection}
        viewedPaths={[DIFF_FIXTURES[1].path]}
        decisions={DECISIONS}
        view={view}
        onViewChange={setView}
      />
    </NarrowFrame>
  );
}

function CompactPreview() {
  const selection = useSelection(DIFF_FIXTURES[2].path);
  return (
    <NarrowFrame className="p-3">
      <DiffFileList changes={DIFF_FIXTURES} {...selection} compact defaultView="tree" />
    </NarrowFrame>
  );
}

function LongPreview() {
  const selection = useSelection(DEEP_CHANGES[3].path);
  return (
    <NarrowFrame className="p-3">
      <DiffFileList changes={DEEP_CHANGES} {...selection} defaultView="tree" />
    </NarrowFrame>
  );
}

function ArrivalPreview() {
  const selection = useSelection(null);
  const [arrived, setArrived] = useState(false);
  const changes = arrived ? [...DIFF_FIXTURES.slice(0, 3), ARRIVING] : DIFF_FIXTURES.slice(0, 3);
  return (
    <div className="flex w-full flex-col gap-3">
      <PreviewControls justify="flex-start">
        <Button size="xs" variant="default" onClick={() => setArrived((value) => !value)}>
          {arrived ? "Reset" : "Agent writes a new file"}
        </Button>
      </PreviewControls>
      <NarrowFrame className="p-3">
        <DiffFileList changes={changes} {...selection} defaultView="tree" />
      </NarrowFrame>
    </div>
  );
}

type State = "loading" | "error" | "empty";

function StatesPreview() {
  const [state, setState] = useState<State>("error");
  const [retries, setRetries] = useState(0);
  return (
    <div className="flex w-full flex-col gap-3">
      <PreviewControls justify="flex-start">
        <SegmentedControl
          size="xs"
          aria-label="State"
          value={state}
          onChange={(value) => setState(value as State)}
          data={[
            { value: "loading", label: "Loading" },
            { value: "error", label: "Error" },
            { value: "empty", label: "Empty" },
          ]}
        />
      </PreviewControls>
      <NarrowFrame className="p-3">
        <DiffFileList
          changes={[]}
          loading={state === "loading"}
          error={
            state === "error"
              ? retries > 0
                ? `Still could not read the working tree (${retries + 1} attempts)`
                : "Could not read the working tree"
              : undefined
          }
          onRetry={() => setRetries((value) => value + 1)}
        />
      </NarrowFrame>
    </div>
  );
}

export function renderDiffFileListPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "DiffFileList":
    case "DiffFileList/list":
      return <ListPreview />;
    case "DiffFileList/tree":
      return <TreePreview />;
    case "DiffFileList/compact":
      return <CompactPreview />;
    case "DiffFileList/long":
      return <LongPreview />;
    case "DiffFileList/arrival":
      return <ArrivalPreview />;
    case "DiffFileList/states":
      return <StatesPreview />;
    default:
      return undefined;
  }
}
