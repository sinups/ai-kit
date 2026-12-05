"use client";

import { useState, type ReactNode } from "react";
import { SegmentedControl, Stack } from "@mantine/core";
import {
  IconArrowUp,
  IconCreditCard,
  IconFileText,
  IconKey,
  IconReceipt,
  IconRefresh,
} from "@tabler/icons-react";
import { IssueStack, type IssueStackIssue } from "@sinups/ai-kit";
import { ClientOnly, PreviewControls, ResultBlock } from "@/app/components/previews/frames";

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
    owner: { id: "triage", name: "Triage", color: "blue", working: true },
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
    owner: { id: "coder", name: "Coder", color: "violet", working: true },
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
    owner: { id: "upkeep", name: "Upkeep", color: "orange" },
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
    owner: { id: "docs", name: "Docs", color: "green" },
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
    owner: { id: "watchdog", name: "Watchdog", color: "red", working: true },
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
    owner: { id: "ledger", name: "Ledger", color: "teal", working: true },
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

function MainPreview() {
  return <IssueStack issues={ISSUES} />;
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
