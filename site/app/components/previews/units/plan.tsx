"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Box, Stack } from "@mantine/core";
import { PlanApproval, PlanTool, type Plan, type PlanDecision } from "@sinups/ai-kit";
import { ClientOnly, NarrowFrame, ResultBlock, wait } from "@/app/components/previews/frames";
import { useSiteLook } from "@/app/components/site-look";

const SUMMARY = `Refresh failures should retry with backoff instead of signing the user out.

1. Extract \`refreshToken\` from \`src/auth/session.ts\` into \`src/auth/refresh.ts\`
2. Wrap the request in \`withRetry\`: 3 attempts, exponential backoff, jitter
3. Treat \`401\` as final, retry only network errors and \`5xx\`
4. Emit \`auth:refresh-failed\` after the last attempt
5. Add unit tests for success, retry and final failure

Risk: parallel requests may start several refreshes, so they share one promise.`;

const PLAN = { id: "auth-refresh", title: "Add retry to token refresh", summary: SUMMARY };

const LONG_PLAN = {
  id: "rename-the-refresh-hook-everywhere-it-is-imported-across-the-monorepo",
  title: "Rename useSessionTokenRefreshWithExponentialBackoffAndJitter to useTokenRefresh",
  summary:
    "Rename the hook and keep the old name as a deprecated alias for one release, see https://example.com/engineering/decisions/2026/token-refresh-naming-and-deprecation-policy.",
};

type PlanSteps = NonNullable<Plan["steps"]>;

const RELEASE_STEPS: PlanSteps = [
  { id: "collect", title: "Collect the merged pull requests", detail: "Everything since v2.3", tool: "github.search" },
  { id: "group", title: "Group the changes by area", detail: "Features, fixes and breaking changes", tool: "notes.group" },
  { id: "draft", title: "Draft the release notes", detail: "One page with upgrade steps", tool: "docs.write" },
  { id: "links", title: "Check every link in the draft", detail: "Docs, issues and migration guide", tool: "http.check" },
  { id: "post", title: "Post the draft to #releases for review", tool: "slack.post" },
];

const RELEASE_PLAN = { id: "release-notes", title: "Prepare the v2.4 release notes", steps: RELEASE_STEPS };

const STEP_MS = [1300, 1100, 1700, 900, 1200];
const REST_MS = 2600;

function stepsAt(running: number, startedAt: number): PlanSteps {
  return RELEASE_STEPS.map((step, index) =>
    index < running
      ? { ...step, status: "done", durationMs: STEP_MS[index] }
      : index === running
        ? { ...step, status: "running", startedAt }
        : step,
  );
}

function LiveSteps() {
  const [run, setRun] = useState({ running: 0, startedAt: Date.now() });
  useEffect(() => {
    const done = run.running >= RELEASE_STEPS.length;
    const timer = window.setTimeout(
      () => setRun(done ? { running: 0, startedAt: Date.now() } : { running: run.running + 1, startedAt: Date.now() }),
      done ? REST_MS : STEP_MS[run.running],
    );
    return () => window.clearTimeout(timer);
  }, [run]);
  return (
    <PlanTool
      part={planPart({ plan: { ...RELEASE_PLAN, steps: stepsAt(run.running, run.startedAt) } })}
      view="steps"
    />
  );
}

function PlanToolMain() {
  const { look } = useSiteLook();
  return (
    <Column>
      {look === "modern" ? (
        <ClientOnly>
          <LiveSteps />
        </ClientOnly>
      ) : (
        <PlanTool part={planPart({ plan: PLAN, onApprove: () => {} })} />
      )}
    </Column>
  );
}

function PlanApprovalMain() {
  const { look } = useSiteLook();
  return look === "modern" ? <PlanApprovalReview plan={RELEASE_PLAN} /> : <PlanApprovalReview />;
}

type PlanInput = Record<string, unknown>;

const planPart = (input: PlanInput, state: "output-available" | "input-streaming" = "output-available") => ({
  type: "tool-PlanWrite",
  toolCallId: "plan-write",
  state,
  input,
});

function Column({ children }: { children: ReactNode }) {
  return (
    <Box w="100%" maw={440} mx="auto" p="md">
      {children}
    </Box>
  );
}

function PlanToolApprove() {
  const [approvals, setApprovals] = useState(0);
  return (
    <Column>
      <PlanTool part={planPart({ plan: PLAN, onApprove: () => setApprovals((count) => count + 1) })} />
      <ResultBlock value={approvals > 0 ? { approved: true } : null} />
    </Column>
  );
}

function PlanApprovalReview({
  fail = false,
  withOptions = false,
  plan = PLAN,
}: {
  fail?: boolean;
  withOptions?: boolean;
  plan?: Plan;
}) {
  const [decision, setDecision] = useState<PlanDecision | null>(null);
  const act = async (next: PlanDecision) => {
    await wait(800);
    if (fail) throw new Error("The session has ended, start a new one to continue");
    setDecision(next);
  };
  return (
    <Column>
      <PlanApproval
        plan={plan}
        decision={decision}
        approveOptions={
          withOptions
            ? [
                { value: "auto-accept", label: "Auto-accept edits", description: "Apply edits without asking" },
                { value: "manual", label: "Manually approve edits" },
              ]
            : undefined
        }
        onApprove={(mode) => act(mode ? { kind: "approved", mode } : { kind: "approved" })}
        onApproveWithEdits={(edits) => act({ kind: "approved-with-edits", edits })}
        onReject={(feedback) => act({ kind: "rejected", feedback })}
      />
    </Column>
  );
}

function PlanApprovalDecided() {
  const short = { ...PLAN, summary: "Retry network errors three times, then sign the user out." };
  return (
    <Column>
      <Stack gap="md">
        <PlanApproval plan={short} onApprove={() => {}} decision={{ kind: "approved" }} />
        <PlanApproval
          plan={short}
          onApprove={() => {}}
          decision={{ kind: "approved-with-edits", edits: "Skip the jitter for now" }}
        />
        <PlanApproval
          plan={short}
          onApprove={() => {}}
          decision={{ kind: "rejected", feedback: "Too broad, split the tests into a second plan" }}
        />
      </Stack>
    </Column>
  );
}

export function renderPlanPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "PlanTool":
      return <PlanToolMain />;
    case "PlanApproval":
      return <PlanApprovalMain />;
    case "PlanTool/steps":
      return (
        <Column>
          <Stack gap="md">
            <PlanTool part={planPart({ plan: RELEASE_PLAN, onApprove: () => {} })} />
            <ClientOnly>
              <LiveSteps />
            </ClientOnly>
          </Stack>
        </Column>
      );
    case "PlanTool/steps-failed":
      return (
        <Column>
          <PlanTool
            part={planPart({
              plan: {
                ...RELEASE_PLAN,
                steps: RELEASE_STEPS.map((step, index) =>
                  index < 3
                    ? { ...step, status: "done", durationMs: STEP_MS[index] }
                    : index === 3
                      ? { ...step, status: "failed", durationMs: 4200, detail: "2 links return 404" }
                      : step,
                ),
              },
            })}
          />
        </Column>
      );
    case "PlanApproval/steps":
      return <PlanApprovalReview plan={RELEASE_PLAN} />;
    case "PlanTool/in-progress":
      return <PlanToolApprove />;
    case "PlanTool/expanded":
      return (
        <Column>
          <PlanTool part={planPart({ plan: PLAN })} defaultExpanded />
        </Column>
      );
    case "PlanTool/pending":
      return (
        <Column>
          <PlanTool part={planPart({ plan: PLAN }, "input-streaming")} chatStatus="streaming" />
        </Column>
      );
    case "PlanTool/approved":
      return (
        <Column>
          <PlanTool part={planPart({ plan: PLAN, approved: true })} />
        </Column>
      );
    case "PlanTool/empty":
      return (
        <Column>
          <PlanTool part={planPart({ plan: { id: "cleanup", title: "Remove the legacy session store" } })} />
        </Column>
      );
    case "PlanTool/long":
      return (
        <NarrowFrame className="border-0 bg-transparent p-3">
          <PlanTool part={planPart({ plan: LONG_PLAN })} />
        </NarrowFrame>
      );
    case "PlanApproval/basic":
      return <PlanApprovalReview />;
    case "PlanApproval/options":
      return <PlanApprovalReview withOptions />;
    case "PlanApproval/rejected":
    case "PlanApproval/error":
      return <PlanApprovalReview fail />;
    case "PlanApproval/decided":
      return <PlanApprovalDecided />;
    case "PlanApproval/empty":
      return (
        <Column>
          <PlanApproval plan={{ title: "Remove the legacy session store" }} onApprove={() => wait(800)} />
        </Column>
      );
    case "PlanApproval/long":
      return (
        <NarrowFrame className="border-0 bg-transparent p-3">
          <PlanApproval
            plan={LONG_PLAN}
            onApprove={() => wait(800)}
            onApproveWithEdits={() => wait(800)}
            onReject={() => wait(800)}
          />
        </NarrowFrame>
      );
    default:
      return undefined;
  }
}
