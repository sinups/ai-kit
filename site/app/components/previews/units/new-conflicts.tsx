"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Button, Stack, Text } from "@mantine/core";
import { IconAsterisk, IconBrandGoogle, IconBrandOpenai, IconBrandX } from "@tabler/icons-react";
import {
  ConflictMatrix,
  type ConflictAgent,
  type ConflictFile,
  type ConflictResolutions,
} from "@sinups/ai-kit";
import { ClientOnly, NarrowFrame, PreviewControls } from "@/app/components/previews/frames";

const TICK = 1400;

const CHECKOUT: ConflictAgent = {
  id: "checkout",
  name: "Checkout",
  model: { id: "opus", name: "Opus", version: "5.5", icon: <IconAsterisk color="var(--mantine-color-orange-6)" /> },
  branch: "fix/flaky-checkout",
};
const STRIPE: ConflictAgent = {
  id: "stripe",
  name: "Stripe v2",
  model: { id: "gpt", name: "GPT-5", icon: <IconBrandOpenai /> },
  branch: "chore/stripe-v2",
};
const RETRIES: ConflictAgent = {
  id: "retries",
  name: "Retries",
  model: { id: "grok", name: "Grok 4", icon: <IconBrandX /> },
  branch: "feat/payment-retry",
};

const FILES: ConflictFile[] = [
  {
    path: "src/checkout/payment.ts",
    edits: [
      { agentId: "checkout", startLine: 40, endLine: 64, conflict: true, approach: "Waits for the charge to settle before the receipt renders" },
      { agentId: "stripe", startLine: 52, endLine: 80, conflict: true, approach: "Moves to PaymentIntents.confirm with an idempotency key" },
      { agentId: "retries", startLine: 44, endLine: 70, conflict: true, approach: "Wraps the charge in three retries with backoff" },
    ],
  },
  {
    path: "src/checkout/receipt.tsx",
    edits: [
      { agentId: "checkout", startLine: 12, endLine: 30 },
      { agentId: "retries", startLine: 88, endLine: 96 },
    ],
  },
  {
    path: "tests/checkout.spec.ts",
    edits: [
      { agentId: "checkout", startLine: 20, endLine: 41, conflict: true, approach: "Waits for the payment before it looks for the receipt" },
      { agentId: "retries", startLine: 24, endLine: 52, conflict: true, approach: "Adds a case where the first two charges fail" },
    ],
  },
  { path: "src/lib/stripe.ts", edits: [{ agentId: "stripe", startLine: 1, endLine: 120 }] },
  { path: "src/lib/retry.ts", edits: [{ agentId: "retries", startLine: 1, endLine: 48 }] },
  { path: "package.json", edits: [{ agentId: "stripe", startLine: 18 }] },
];

const EDIT_AT: Record<string, Record<string, number>> = {
  "src/checkout/payment.ts": { checkout: 1, stripe: 4, retries: 6 },
  "src/checkout/receipt.tsx": { checkout: 1, retries: 7 },
  "tests/checkout.spec.ts": { checkout: 3, retries: 6 },
  "src/lib/stripe.ts": { stripe: 1 },
  "src/lib/retry.ts": { retries: 2 },
  "package.json": { stripe: 3 },
};
const DONE_AT: Record<string, number> = { checkout: 7, stripe: 8, retries: 9 };
const LAST_STEP = 9;

const DONE_AGENTS = [CHECKOUT, STRIPE, RETRIES].map((agent) => ({ ...agent, status: "done" as const }));

function agentsAt(step: number): ConflictAgent[] {
  return [CHECKOUT, STRIPE, RETRIES].map((agent) => ({
    ...agent,
    status: step >= DONE_AT[agent.id] ? "done" : "running",
  }));
}

function filesAt(step: number): ConflictFile[] {
  return FILES.map((file) => ({
    ...file,
    edits: file.edits.filter((edit) => step >= EDIT_AT[file.path][edit.agentId]),
  }));
}

function useMerge() {
  const [merging, setMerging] = useState(false);
  const [merged, setMerged] = useState<ConflictResolutions | null>(null);
  const merge = (resolutions: ConflictResolutions) => {
    setMerging(true);
    window.setTimeout(() => {
      setMerging(false);
      setMerged(resolutions);
    }, 1200);
  };
  return { merging, merged, merge, reset: () => setMerged(null) };
}

function LivePreview({ withControls = false }: { withControls?: boolean }) {
  const [step, setStep] = useState(0);
  const [resolutions, setResolutions] = useState<ConflictResolutions>({});
  const { merging, merged, merge, reset } = useMerge();

  useEffect(() => {
    if (step >= LAST_STEP) return;
    const id = window.setTimeout(() => setStep((value) => value + 1), TICK);
    return () => window.clearTimeout(id);
  }, [step]);

  const restart = () => {
    setStep(0);
    setResolutions({});
    reset();
  };

  return (
    <Stack gap={0}>
      {withControls && (
        <PreviewControls justify="flex-start">
          <Button size="xs" variant="default" onClick={restart} disabled={step < LAST_STEP}>
            Run again
          </Button>
          <Text size="xs" c="var(--ae-fg-muted)" aria-live="polite">
            {merged ? `Merged ${Object.keys(merged).length} settled files into main` : ""}
          </Text>
        </PreviewControls>
      )}
      <div className="p-4 max-sm:p-3">
        <ConflictMatrix
          agents={agentsAt(step)}
          files={filesAt(step).filter((file) => file.edits.length > 0)}
          resolutions={resolutions}
          onResolve={(_path, _agentId, next) => setResolutions(next)}
          onMerge={merge}
          merging={merging}
        />
      </div>
    </Stack>
  );
}

function SettlePreview() {
  const { merging, merged, merge } = useMerge();
  return (
    <Stack gap="sm" className="p-4 max-sm:p-3">
      <ConflictMatrix agents={DONE_AGENTS} files={FILES} onMerge={merge} merging={merging} />
      <Text size="xs" c="var(--ae-fg-muted)" aria-live="polite">
        {merged ? `Merging with ${JSON.stringify(merged)}` : "Pick a way for both conflicts, then Merge"}
      </Text>
    </Stack>
  );
}

function ControlledPreview() {
  const [resolutions, setResolutions] = useState<ConflictResolutions>({ "src/checkout/payment.ts": "stripe" });
  const [active, setActive] = useState<string | null>("src/checkout/payment.ts");
  return (
    <Stack gap="sm" className="p-4 max-sm:p-3">
      <ConflictMatrix
        agents={DONE_AGENTS}
        files={FILES}
        resolutions={resolutions}
        onResolve={(_path, _agentId, next) => setResolutions(next)}
        activeFile={active}
        onActiveFileChange={setActive}
        onMerge={() => undefined}
      />
      <Text size="xs" c="var(--ae-fg-muted)" aria-live="polite">
        {`Showing ${active ?? "nothing"} · kept ${JSON.stringify(resolutions)}`}
      </Text>
    </Stack>
  );
}

function StatesPreview() {
  return (
    <Stack gap="xl" className="p-4 max-sm:p-3">
      <ConflictMatrix agents={[CHECKOUT, STRIPE]} files={[]} loading />
      <ConflictMatrix agents={[CHECKOUT, STRIPE]} files={[]} />
      <ConflictMatrix
        agents={[CHECKOUT, STRIPE]}
        files={[]}
        error="Could not read the branches of this run."
        onRetry={() => undefined}
      />
    </Stack>
  );
}

function NarrowPreview() {
  return (
    <NarrowFrame>
      <div className="p-3">
        <ConflictMatrix
          agents={[
            ...DONE_AGENTS,
            {
              id: "docs",
              name: "Docs rewrite",
              model: { id: "gemini", name: "Gemini 3", icon: <IconBrandGoogle /> },
              branch: "docs/payments",
              status: "failed",
            },
          ]}
          files={[
            ...FILES.slice(0, 3),
            {
              path: "docs/payments/idempotency-keys-and-retries-for-the-checkout-flow.md",
              edits: [
                { agentId: "docs", startLine: 3, endLine: 40, conflict: true, approach: "Rewrites the page around the new PaymentIntents flow" },
                { agentId: "retries", startLine: 12, endLine: 18, conflict: true, approach: "Adds a short section on retries" },
              ],
            },
          ]}
          onMerge={() => undefined}
        />
      </div>
    </NarrowFrame>
  );
}

function ReadOnlyPreview() {
  return (
    <div className="p-4 max-sm:p-3">
      <ConflictMatrix
        title="Merged on Dec 5"
        agents={DONE_AGENTS}
        files={FILES}
        resolutions={{ "src/checkout/payment.ts": "stripe", "tests/checkout.spec.ts": "retries" }}
        readOnly
      />
    </div>
  );
}

export function renderNewConflictsPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "ConflictMatrix":
      return (
        <ClientOnly>
          <LivePreview />
        </ClientOnly>
      );
    case "ConflictMatrix/live":
      return (
        <ClientOnly>
          <LivePreview withControls />
        </ClientOnly>
      );
    case "ConflictMatrix/settle":
      return <SettlePreview />;
    case "ConflictMatrix/controlled":
      return <ControlledPreview />;
    case "ConflictMatrix/states":
      return <StatesPreview />;
    case "ConflictMatrix/narrow":
      return <NarrowPreview />;
    case "ConflictMatrix/read-only":
      return <ReadOnlyPreview />;
    default:
      return undefined;
  }
}
