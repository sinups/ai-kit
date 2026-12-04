"use client";

import type { ReactNode } from "react";
import { DIFF_TIMELINE_EDITS, DiffTimeline, type DiffEdit } from "@sinups/ai-kit";

const AGENT = { id: "billing-agent", name: "Billing agent" };

const MANY_FILES: DiffEdit[] = [
  { at: 6, file: "src/billing/invoice.ts", added: 24, removed: 3 },
  { at: 14, file: "src/billing/types.ts", added: 12, removed: 2 },
  {
    at: 22,
    file: "src/features/billing/invoices/components/InvoiceSummaryTotalsBreakdown.tsx",
    added: 58,
    removed: 4,
    diff: [
      "+export function InvoiceSummaryTotalsBreakdown({ totals }: Props) {",
      "+  return <Table>{totals.lines.map(renderLine)}</Table>;",
      "   const currency = useCurrency();",
    ],
  },
  { at: 31, file: "src/billing/money.ts", added: 14, removed: 3 },
  { at: 40, file: "src/billing/tax/rates.ts", added: 9, removed: 9 },
  { at: 52, file: "src/billing/tax/rounding.ts", added: 6, removed: 0 },
  { at: 61, file: "src/ui/InvoiceSummary.tsx", added: 31, removed: 12 },
  { at: 70, file: "src/ui/InvoiceRow.tsx", added: 4, removed: 0 },
  { at: 82, file: "src/api/invoices.ts", added: 0, removed: 27 },
  { at: 95, file: "public/invoice-logo.png", added: 0, removed: 0, binary: true },
  { at: 104, file: "src/billing/invoice.test.ts", added: 42, removed: 0 },
  { at: 118, file: "docs/billing.md", added: 11, removed: 2 },
];

const CLEAN_UP: DiffEdit[] = [
  {
    at: 9,
    file: "src/legacy/fetch-totals.ts",
    added: 0,
    removed: 64,
    diff: [
      "-export async function fetchTotals(id: string) {",
      "-  const response = await fetch(`/api/invoices/${id}/totals`);",
    ],
  },
  { at: 24, file: "src/legacy/cache.ts", added: 0, removed: 41 },
  {
    at: 38,
    file: "src/billing/invoice.ts",
    added: 12,
    removed: 18,
    diff: ["-import { fetchTotals } from '../legacy/fetch-totals';", "+import { totalsOf } from './totals';"],
  },
  { at: 55, file: "src/billing/totals.ts", added: 22, removed: 0 },
  { at: 71, file: "src/legacy/index.ts", added: 0, removed: 9 },
];

function Frame({ children, narrow = false }: { children: ReactNode; narrow?: boolean }) {
  return (
    <div className="flex w-full flex-col pb-4">
      <div className={narrow ? "mx-auto w-full max-w-[360px]" : "mx-auto w-full max-w-[640px]"}>
        {children}
      </div>
    </div>
  );
}

export function renderDiffTimelinePreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "DiffTimeline/waiting":
      return (
        <Frame>
          <DiffTimeline
            agent={AGENT}
            context="PR #482"
            edits={DIFF_TIMELINE_EDITS}
            elapsed={3}
            duration={240}
            live
          />
        </Frame>
      );
    case "DiffTimeline/many-files":
      return (
        <Frame>
          <DiffTimeline agent={AGENT} context="PR #517" edits={MANY_FILES} />
        </Frame>
      );
    case "DiffTimeline/net-negative":
      return (
        <Frame>
          <DiffTimeline agent={AGENT} context="Remove the legacy client" edits={CLEAN_UP} />
        </Frame>
      );
    case "DiffTimeline/empty":
      return (
        <Frame>
          <DiffTimeline agent={AGENT} context="PR #520" edits={[]} />
        </Frame>
      );
    default:
      return undefined;
  }
}
