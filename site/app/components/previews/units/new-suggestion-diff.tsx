"use client";

import { useState, type ReactNode } from "react";
import { Stack } from "@mantine/core";
import {
  SuggestionDiff,
  buildSuggestionSegments,
  resolveSuggestionText,
  type SuggestionDecisions,
  type SuggestionSegment,
} from "@sinups/ai-kit";
import { NarrowFrame, ResultBlock, noop } from "@/app/components/previews/frames";

const ORIGINAL =
  "Hi everyone, we are very excited to announce that the new dashboard is now available for all users. It loads a lot faster than before, and you can now export any report to CSV with just a single click. Let us know what you think!";

const SUGGESTED =
  "Hi everyone, the new dashboard is now live for all users. It loads twice as fast, and you can now export any report to CSV in one click. Let us know what you think!";

const GRAMMAR: SuggestionSegment[] = [
  "Our team ",
  { id: "were", remove: "were", insert: "was" },
  " able to ship the release ",
  { id: "early", insert: "a week early " },
  "despite ",
  { id: "the", remove: "the " },
  "several ",
  { id: "setbacks", remove: "setbacks,", insert: "setbacks." },
  " Thanks to everyone who ",
  { id: "helped", remove: "helped!!", insert: "helped!" },
];

const SEGMENTS = buildSuggestionSegments(ORIGINAL, SUGGESTED);

function Column({ children }: { children: ReactNode }) {
  return <div className="mx-auto w-full max-w-[532px] px-4 py-6 max-sm:px-3">{children}</div>;
}

function ControlledExample() {
  const [decisions, setDecisions] = useState<SuggestionDecisions>({ "suggestion-2": "accepted" });
  return (
    <Column>
      <SuggestionDiff
        instruction="Make it shorter"
        segments={SEGMENTS}
        decisions={decisions}
        onDecisionsChange={setDecisions}
      />
      <ResultBlock value={{ decisions, text: resolveSuggestionText(SEGMENTS, decisions) }} />
    </Column>
  );
}

export function renderNewSuggestionDiffPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "SuggestionDiff":
      return (
        <Column>
          <SuggestionDiff instruction="Make it shorter" original={ORIGINAL} suggested={SUGGESTED} />
        </Column>
      );
    case "SuggestionDiff/controlled":
      return <ControlledExample />;
    case "SuggestionDiff/segments":
      return (
        <Column>
          <SuggestionDiff instruction="Fix grammar" segments={GRAMMAR} onResolve={noop} />
        </Column>
      );
    case "SuggestionDiff/resolved":
      return (
        <Column>
          <SuggestionDiff
            instruction="Make it shorter"
            original={ORIGINAL}
            suggested={SUGGESTED}
            defaultDecisions={{
              "suggestion-1": "accepted",
              "suggestion-2": "accepted",
              "suggestion-3": "rejected",
              "suggestion-4": "accepted",
            }}
          />
        </Column>
      );
    case "SuggestionDiff/narrow":
      return (
        <div className="px-4 py-6 max-sm:px-3">
          <NarrowFrame className="p-3">
            <SuggestionDiff instruction="Make it shorter" original={ORIGINAL} suggested={SUGGESTED} />
          </NarrowFrame>
        </div>
      );
    case "SuggestionDiff/states":
      return (
        <Column>
          <Stack gap="md">
            <SuggestionDiff
              instruction="Fix grammar"
              original="The release notes are ready for review."
              suggested="The release notes are ready for review."
            />
            <SuggestionDiff instruction="Make it shorter" loading />
            <SuggestionDiff
              instruction="Make it shorter"
              error="The model stopped before it finished the rewrite."
              onRetry={noop}
            />
            <SuggestionDiff
              instruction="Fix grammar"
              segments={GRAMMAR}
              disabled
            />
          </Stack>
        </Column>
      );
    default:
      return undefined;
  }
}
