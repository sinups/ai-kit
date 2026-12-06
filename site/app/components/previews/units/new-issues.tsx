"use client";

import { useState, type ReactNode } from "react";
import { SegmentedControl, Stack, type MantineColor } from "@mantine/core";
import {
  IconArrowUp,
  IconCreditCard,
  IconFileText,
  IconKey,
  IconReceipt,
  IconRefresh,
} from "@tabler/icons-react";
import { IssueStack, type IssueStackIssue, type IssueStackVariant } from "@sinups/ai-kit";
import { ClientOnly, PreviewControls, ResultBlock } from "@/app/components/previews/frames";

function PixelMark({ color, lit }: { color: MantineColor; lit: number[] }) {
  return (
    <svg viewBox="0 0 16 16" width={16} height={16}>
      {Array.from({ length: 9 }, (_, cell) => (
        <rect
          key={cell}
          x={(cell % 3) * 5 + 1}
          y={Math.floor(cell / 3) * 5 + 1}
          width={4}
          height={4}
          rx={1}
          fill={`var(--mantine-color-${color}-filled)`}
          opacity={lit.includes(cell) ? 1 : 0.3}
        />
      ))}
    </svg>
  );
}

const mark = (color: MantineColor, lit: number[]) => <PixelMark color={color} lit={lit} />;

const pr = (number: number, href?: string) => ({ kind: "pr" as const, label: `#${number}`, href });
const merged = (number: number, href?: string) => ({ kind: "merged" as const, label: `#${number}`, href });

const ISSUES: IssueStackIssue[] = [
  {
    id: "signup",
    title: "Fix sign-up after the auth key rotation",
    text: "New accounts failed to create sessions once the signing key rotated. Triage found the cause and is testing the fix.",
    icon: <IconKey />,
    color: "pink",
    ref: pr(412),
    time: "4 min ago",
    priority: "high",
    users: 78,
    owner: { id: "triage", name: "Triage", color: "blue", working: true, mark: mark("blue", [0, 2, 4, 6, 8]) },
  },
  {
    id: "csv",
    title: "Add CSV export to the billing page",
    text: "Customers asked to download their invoices in bulk. Coder is adding an export with date range and currency.",
    icon: <IconCreditCard />,
    color: "orange",
    ref: { kind: "branch", label: "feat/csv-export" },
    time: "18 min ago",
    priority: "medium",
    diff: { additions: 214, deletions: 12 },
    owner: { id: "coder", name: "Coder", color: "violet", working: true, mark: mark("violet", [1, 3, 4, 5, 7]) },
  },
  {
    id: "react",
    title: "Upgrade the app to React 19.2",
    text: "Moves the forms to actions and drops two polyfills. Waiting on a review before it goes to staging.",
    icon: <IconArrowUp />,
    color: "blue",
    ref: pr(415),
    time: "32 min ago",
    priority: "medium",
    diff: { additions: 96, deletions: 131 },
    owner: { id: "upkeep", name: "Upkeep", color: "orange", mark: mark("orange", [0, 1, 2, 4, 7]) },
  },
  {
    id: "docs",
    title: "API docs updated for v2.4",
    text: "Every new endpoint has an example now, and the old pagination guide points to the cursor version.",
    icon: <IconFileText />,
    color: "green",
    ref: merged(405),
    time: "1 h ago",
    priority: "low",
    diff: { additions: 540, deletions: 310 },
    owner: { id: "docs", name: "Docs", color: "green", mark: mark("green", [0, 3, 6, 7, 8]) },
  },
  {
    id: "backoff",
    title: "Researcher loops on a rate-limited tool",
    text: "github.search_code returns 429 and the Researcher retries without backing off – 2,400 calls in ten minutes.",
    icon: <IconRefresh />,
    color: "grape",
    ref: { kind: "branch", label: "fix/tool-backoff" },
    time: "Just now",
    priority: "urgent",
    owner: { id: "watchdog", name: "Watchdog", color: "red", working: true, mark: mark("red", [1, 4, 6, 7, 8]) },
  },
  {
    id: "rounding",
    title: "Round invoice totals once, not per line",
    text: "Some totals were a cent off from the PDF. The fix rounds the sum and adds tests for 14 currencies.",
    icon: <IconReceipt />,
    color: "teal",
    ref: pr(409),
    time: "2 h ago",
    priority: "medium",
    users: 207,
    owner: { id: "ledger", name: "Ledger", color: "teal", working: true, mark: mark("teal", [2, 4, 5, 6, 8]) },
  },
];

const REPO = "https://github.com/acme/app";

const LINKED: IssueStackIssue[] = [
  { ...ISSUES[0], ref: pr(412, `${REPO}/pull/412`) },
  { ...ISSUES[3], ref: merged(405, `${REPO}/pull/405`) },
  {
    ...ISSUES[1],
    ref: { kind: "branch", label: "feat/csv-export", href: `${REPO}/tree/feat/csv-export` },
  },
];

const LONG: IssueStackIssue[] = [
  {
    id: "migration",
    title: "Move every customer invoice from the old Postgres cluster to the new one without downtime",
    text: "The migration copies 48 million rows in batches of ten thousand, checks every checksum against the source and keeps both clusters writable until the switch – it has been running for six hours and is at 71%.",
    icon: <IconRefresh />,
    color: "indigo",
    ref: {
      kind: "branch",
      label: "infra/migrate-invoices-to-the-new-postgres-cluster-without-downtime",
    },
    time: "6 h ago",
    priority: "urgent",
    users: 1_284_000,
    owner: { id: "migrator", name: "Database migration coordinator", color: "indigo", working: true },
  },
  ISSUES[2],
];

const PACES = [
  { value: "auto", label: "Every 3.2s" },
  { value: "slow", label: "Every 8s" },
  { value: "hand", label: "By hand" },
];

const VARIANTS = [
  { value: "stack", label: "Stack" },
  { value: "cycle", label: "Cycle" },
];

function MainPreview() {
  const [variant, setVariant] = useState<IssueStackVariant>("stack");
  return (
    <Stack gap="lg" align="center" justify="center" className="w-full">
      <SegmentedControl
        size="xs"
        variant="tray"
        data={VARIANTS}
        value={variant}
        onChange={(next) => setVariant(next as IssueStackVariant)}
        aria-label="Layout"
      />
      <div className="flex w-full justify-center">
        <IssueStack key={variant} issues={ISSUES} variant={variant} />
      </div>
    </Stack>
  );
}

function CyclePreview() {
  return <IssueStack issues={ISSUES} variant="cycle" />;
}

function PacePreview() {
  const [pace, setPace] = useState("slow");
  return (
    <Stack gap="md">
      <PreviewControls justify="flex-start">
        <SegmentedControl size="xs" value={pace} onChange={setPace} data={PACES} />
      </PreviewControls>
      <IssueStack
        issues={ISSUES}
        autoPlay={pace !== "hand"}
        interval={pace === "slow" ? 8000 : undefined}
      />
    </Stack>
  );
}

function FollowPreview() {
  const [currentId, setCurrentId] = useState<string>(ISSUES[0].id);
  const current = ISSUES.find((issue) => issue.id === currentId);
  return (
    <Stack gap="md">
      <IssueStack issues={ISSUES} variant="cycle" currentId={currentId} onCurrentChange={setCurrentId} />
      <ResultBlock value={current ? `${current.title} – ${current.owner?.name ?? "nobody"}` : undefined} />
    </Stack>
  );
}

function StatesPreview() {
  return (
    <Stack gap="xl">
      <IssueStack issues={[]} loading />
      <IssueStack issues={[]} />
      <IssueStack issues={[]} error="Could not load the issues: the tracker did not answer." onRetry={() => {}} />
      <IssueStack issues={ISSUES.slice(4, 5)} />
    </Stack>
  );
}

export function renderNewIssuesPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "IssueStack":
      return (
        <ClientOnly>
          <MainPreview />
        </ClientOnly>
      );
    case "IssueStack/cycle":
      return (
        <ClientOnly>
          <CyclePreview />
        </ClientOnly>
      );
    case "IssueStack/pace":
      return (
        <ClientOnly>
          <PacePreview />
        </ClientOnly>
      );
    case "IssueStack/links":
      return <IssueStack issues={LINKED} autoPlay={false} />;
    case "IssueStack/follow":
      return (
        <ClientOnly>
          <FollowPreview />
        </ClientOnly>
      );
    case "IssueStack/long":
      return <IssueStack issues={LONG} variant="cycle" autoPlay={false} />;
    case "IssueStack/states":
      return <StatesPreview />;
    default:
      return undefined;
  }
}
