"use client";

import { useState, type ReactNode } from "react";
import { Group, SegmentedControl, Text } from "@mantine/core";
import { DiffFileView, DiffReview, type FileChange } from "@sinups/ai-kit";
import { DIFF_FIXTURES } from "@/app/components/previews/diff";
import { NarrowFrame, PreviewControls, WideFrame, noop } from "@/app/components/previews/frames";

type ReviewState = "loading" | "error" | "empty";

function DiffReviewStatesPreview() {
  const [state, setState] = useState<ReviewState>("loading");
  return (
    <div className="flex w-full flex-col gap-3 pb-4">
      <PreviewControls justify="flex-start">
        <SegmentedControl
          size="xs"
          aria-label="Review state"
          value={state}
          onChange={(value) => setState(value as ReviewState)}
          data={[
            { value: "loading", label: "Loading" },
            { value: "error", label: "Error" },
            { value: "empty", label: "No changes" },
          ]}
        />
      </PreviewControls>
      <WideFrame height={360}>
        <DiffReview
          changes={state === "empty" ? [] : undefined}
          loading={state === "loading"}
          error={state === "error" ? "Could not read the working tree" : undefined}
          onRetry={() => setState("loading")}
          onAcceptAll={noop}
          breakpoint={720}
          withHotkeys={false}
        />
      </WideFrame>
    </div>
  );
}

function DiffReviewPanelPreview() {
  return (
    <NarrowFrame height={560}>
      <DiffReview
        changes={DIFF_FIXTURES}
        compact
        header={
          <Group gap={6} wrap="nowrap">
            <Text size="sm" fw={500}>
              Changes
            </Text>
            <Text size="xs" c="dimmed">
              {DIFF_FIXTURES.length} files
            </Text>
          </Group>
        }
        defaultViewedPaths={[DIFF_FIXTURES[1].path]}
        decisions={{ [DIFF_FIXTURES[4].path]: "accepted" }}
        searchAutofocus={false}
      />
    </NarrowFrame>
  );
}

const LARGE: FileChange = {
  path: "packages/billing/fixtures/invoices.json",
  status: "modified",
  oldContent: '{ "invoices": [] }\n',
  newContent: `{ "invoices": [${Array.from({ length: 40 }, (_, index) => `{ "id": ${index} }`).join(", ")}] }\n`,
};

const UNTRACKED: FileChange = {
  path: "packages/billing/src/discount.ts",
  status: "added",
  untracked: true,
  newContent: "export const MAX_DISCOUNT = 0.5;\n\nexport function clampDiscount(value: number) {\n  return Math.min(value, MAX_DISCOUNT);\n}\n",
};

function DiffFileViewStack({ changes }: { changes: FileChange[] }) {
  return (
    <div className="flex w-full flex-col gap-4">
      {changes.map((change) => (
        <DiffFileView key={change.path} change={change} />
      ))}
    </div>
  );
}

function DiffFileViewHiddenPreview() {
  return (
    <div className="flex w-full flex-col gap-4">
      <DiffFileView change={LARGE} maxBytes={200} />
      <DiffFileView change={UNTRACKED} />
    </div>
  );
}

export function renderFamDiffPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "DiffReview/states":
      return <DiffReviewStatesPreview />;
    case "DiffReview/panel":
      return <DiffReviewPanelPreview />;
    case "DiffFileView/hidden":
      return <DiffFileViewHiddenPreview />;
    case "DiffFileView/stubs":
      return <DiffFileViewStack changes={[DIFF_FIXTURES[3], DIFF_FIXTURES[5], DIFF_FIXTURES[6]]} />;
    default:
      return undefined;
  }
}
