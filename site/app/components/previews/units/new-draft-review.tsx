"use client";

import type { ReactNode } from "react";
import { Stack } from "@mantine/core";
import {
  DraftReviewCard,
  type DraftRecipient,
  type DraftTone,
} from "@sinups/ai-kit";
import { NarrowFrame, noop, wait } from "@/app/components/previews/frames";

const CONTACTS: DraftRecipient[] = [
  { id: "jonas", name: "Jonas Weber", address: "jonas@northwind.io" },
  { id: "lena", name: "Lena Hart", address: "lena@northwind.io" },
  { id: "finance", name: "Finance team", address: "billing@northwind.io" },
];

const firstName = (recipient?: DraftRecipient) => recipient?.name.split(" ")[0] ?? "there";

const TONES: DraftTone[] = [
  {
    id: "friendly",
    label: "Friendly",
    body: (recipient) =>
      `Hi ${firstName(recipient)}, a heads-up that your Growth plan renews on October 9 for $8,900 a year. If you'd like to add seats or switch to monthly billing, you can review the quote here:`,
  },
  {
    id: "short",
    label: "Short",
    body: (recipient) =>
      `Hi ${firstName(recipient)}, your Growth plan renews on October 9 ($8,900/year). Quote for changes:`,
  },
  {
    id: "formal",
    label: "Formal",
    body: (recipient) =>
      `Dear ${recipient?.name ?? "customer"}, this is a reminder that your Growth plan renews on October 9 at $8,900 per year. To change seats or billing, please review the quote:`,
  },
];

const RENEWAL = {
  title: "SUB-1182",
  subtitle: "Northwind Logistics",
  value: "$8,900",
  badge: { label: "Renews in 5 days", tone: "warning" as const },
  recipients: CONTACTS,
  tones: TONES,
  attachment: { name: "Renewal-quote.pdf" },
  link: { label: "Review quote", href: "#quote" },
  author: "Renewal agent",
  labels: { send: "Send email" },
};

const REPLY_TONES: DraftTone[] = [
  {
    id: "direct",
    label: "Direct",
    body: "The deploy failed on the migration step. I rolled it back; staging is healthy again. Fix is in #412.",
  },
  {
    id: "detailed",
    label: "Detailed",
    body: "The 14:02 deploy failed while running migration 0047 (lock timeout on orders). I rolled back at 14:09 and staging has been healthy since. The fix – splitting the migration – is up for review in #412.",
  },
];

function Column({ children }: { children: ReactNode }) {
  return <div className="mx-auto w-full max-w-[512px] px-4 py-6 max-sm:px-3">{children}</div>;
}

export function renderNewDraftReviewPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "DraftReviewCard":
      return (
        <Column>
          <div className="pb-24">
            <DraftReviewCard {...RENEWAL} onSend={() => wait(900)} onDiscard={noop} onUndo={noop} />
          </div>
        </Column>
      );
    case "DraftReviewCard/reply":
      return (
        <Column>
          <DraftReviewCard
            title="Incident #2291"
            subtitle="Deploy failed on staging"
            badge={{ label: "Reply waiting", tone: "info" }}
            recipients={[
              { id: "eng", name: "#eng-deploys", address: "Slack" },
              { id: "mira", name: "Mira Chen", address: "@mira" },
            ]}
            tones={REPLY_TONES}
            author="On-call agent"
            labels={{ send: "Post reply", to: "In" }}
            onSend={() => wait(700)}
            onUndo={noop}
          />
        </Column>
      );
    case "DraftReviewCard/sending":
      return (
        <Column>
          <DraftReviewCard
            {...RENEWAL}
            phase="sending"
            defaultRecipientId="lena"
            defaultToneId="short"
            onSend={noop}
          />
        </Column>
      );
    case "DraftReviewCard/receipts":
      return (
        <Column>
          <Stack gap="lg">
            <DraftReviewCard {...RENEWAL} defaultRecipientId="lena" defaultPhase="sent" onSend={noop} onUndo={noop} />
            <DraftReviewCard {...RENEWAL} defaultPhase="discarded" onSend={noop} onUndo={noop} />
          </Stack>
        </Column>
      );
    case "DraftReviewCard/edited":
      return (
        <Column>
          <DraftReviewCard
            {...RENEWAL}
            defaultToneId={null}
            defaultBody={"Hi Jonas,\n\nquick one before Friday: your Growth plan renews on October 9. Happy to move you to monthly billing if that's easier."}
            defaultAttached={false}
            onSend={() => wait(700)}
            onUndo={noop}
          />
        </Column>
      );
    case "DraftReviewCard/narrow":
      return (
        <div className="py-6">
          <NarrowFrame className="p-3">
            <DraftReviewCard {...RENEWAL} onSend={() => wait(700)} onUndo={noop} />
          </NarrowFrame>
        </div>
      );
    case "DraftReviewCard/states":
      return (
        <Column>
          <Stack gap="lg">
            <DraftReviewCard title="SUB-1183" subtitle="Acme Corp" author="Renewal agent" loading />
            <DraftReviewCard
              title="SUB-1184"
              subtitle="Globex"
              author="Renewal agent"
              error="The agent could not write this draft: the account has no billing contact."
              onRetry={noop}
            />
            <DraftReviewCard
              title="SUB-1185"
              subtitle="Initech"
              recipients={[CONTACTS[0]]}
              defaultBody=""
              author="Renewal agent"
              onSend={noop}
            />
          </Stack>
        </Column>
      );
    default:
      return undefined;
  }
}
