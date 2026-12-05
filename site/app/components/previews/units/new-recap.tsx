"use client";

import { useMemo, useState, type ReactNode } from "react";
import { Button } from "@mantine/core";
import {
  IconBrandGithub,
  IconBrandGoogleDrive,
  IconBrandSlack,
  IconBrandStripe,
  IconMail,
} from "@tabler/icons-react";
import { RunRecap, type RunRecapEvent, type RunRecapStatus } from "@sinups/ai-kit";
import { PreviewControls, wait } from "@/app/components/previews/frames";

const HOUR = 3_600_000;
const MINUTE = 60_000;

function night() {
  const until = new Date();
  until.setHours(8, 10, 0, 0);
  const since = until.getTime() - (13 * HOUR + 30 * MINUTE);
  const at = (hours: number, minutes = 0) => since + hours * HOUR + minutes * MINUTE;
  return { since, until: until.getTime(), at };
}

function recapEvents(at: (hours: number, minutes?: number) => number): RunRecapEvent[] {
  return [
    {
      id: "refund",
      at: at(7, 34),
      kind: "needs",
      title: "Refund $240 to Acme Corp",
      detail: "Support agent · over the $200 auto-approve limit",
      icon: <IconBrandStripe />,
      action: "Approve",
      doneLabel: "Approved",
    },
    {
      id: "merge",
      at: at(9, 57),
      kind: "needs",
      title: "Merge the checkout fix",
      detail: "All 212 tests green · needs a code owner",
      icon: <IconBrandGithub />,
      action: "Merge",
      doneLabel: "Merged",
    },
    {
      id: "sync",
      at: at(8, 22),
      kind: "failed",
      title: "Contact sync to the CRM",
      detail: "Token expired after 1,284 of 3,900 contacts",
      icon: <IconBrandGoogleDrive />,
    },
    {
      id: "tickets",
      at: at(0, 25),
      kind: "done",
      title: "Answered support tickets",
      detail: "first reply in 2 min",
      icon: <IconBrandSlack />,
      count: 38,
    },
    {
      id: "prs",
      at: at(1, 30),
      kind: "done",
      title: "Closed stale pull requests",
      icon: <IconBrandGithub />,
      count: 6,
    },
    {
      id: "triage",
      at: at(3, 50),
      kind: "done",
      title: "Triaged new issues",
      detail: "4 marked urgent",
      icon: <IconMail />,
      count: 17,
    },
  ];
}

const LONG_EXTRA = (at: (hours: number, minutes?: number) => number): RunRecapEvent[] => [
  {
    id: "invoice",
    at: at(5, 10),
    kind: "needs",
    title:
      "Send the quarterly-business-review-deck-for-acme-corporation-final-v7.pdf to the whole account team",
    detail:
      "Research agent · last edited 2h ago · 48 slides · shares the pricing appendix with 14 people outside the company",
    action: "Send to the account team",
    doneLabel: "Sent",
  },
  {
    id: "digest",
    at: at(11, 40),
    kind: "done",
    title: "Wrote the morning digest for the leadership channel with every metric that moved",
    detail: "12 metrics · 3 flagged",
    count: 1284,
  },
];

function Frame({ children, narrow = false }: { children: ReactNode; narrow?: boolean }) {
  return (
    <div className="flex w-full flex-col pb-4">
      <div
        className={
          narrow
            ? "mx-auto flex w-full max-w-[360px] flex-col gap-3"
            : "mx-auto flex w-full max-w-[820px] flex-col gap-3"
        }
      >
        {children}
      </div>
    </div>
  );
}

function useNight(extra = false) {
  return useMemo(() => {
    const { since, until, at } = night();
    return { since, until, events: [...recapEvents(at), ...(extra ? LONG_EXTRA(at) : [])] };
  }, [extra]);
}

function LivePreview({
  narrow = false,
  animate = true,
  limit,
  long = false,
}: {
  narrow?: boolean;
  animate?: boolean;
  limit?: number;
  long?: boolean;
}) {
  const { since, until, events } = useNight(long);
  const [round, setRound] = useState(0);
  const [opened, setOpened] = useState("");
  return (
    <Frame narrow={narrow}>
      <PreviewControls>
        <Button size="xs" variant="default" onClick={() => setRound((value) => value + 1)}>
          Replay
        </Button>
        {opened && <span className="text-xs text-muted-foreground">{opened}</span>}
      </PreviewControls>
      <RunRecap
        key={round}
        events={events}
        since={since}
        until={until}
        limit={limit}
        locale="en-US"
        animateAppearance={animate}
        onAction={() => wait(500)}
        onReview={(event) => setOpened(`Review: ${event.title}`)}
        onUndo={() => undefined}
        onRedo={() => undefined}
        onShowAll={limit ? (kind) => setOpened(`Show all: ${kind}`) : undefined}
      />
    </Frame>
  );
}

function ServerPreview() {
  const base = useNight();
  const [events, setEvents] = useState(base.events);
  const [failNext, setFailNext] = useState(true);
  const setStatus = (id: string, status: RunRecapStatus) =>
    setEvents((all) => all.map((event) => (event.id === id ? { ...event, status } : event)));
  const act = async (event: RunRecapEvent) => {
    await wait(event.kind === "failed" ? 2200 : 700);
    if (failNext && event.kind === "failed") {
      setFailNext(false);
      throw new Error("still offline");
    }
    setStatus(event.id, "resolved");
  };
  const undo = async (event: RunRecapEvent) => {
    await wait(400);
    setStatus(event.id, event.kind === "done" ? "undone" : "open");
  };
  const reset = () => {
    setEvents(base.events);
    setFailNext(true);
  };
  return (
    <Frame>
      <PreviewControls>
        <Button size="xs" variant="default" onClick={reset}>
          Reset
        </Button>
      </PreviewControls>
      <RunRecap
        events={events}
        since={base.since}
        until={base.until}
        animateAppearance={false}
        locale="en-US"
        onAction={act}
        onUndo={undo}
        onRedo={async (event) => {
          await wait(400);
          setStatus(event.id, "resolved");
        }}
      />
    </Frame>
  );
}

function ErrorPreview() {
  const { since, until } = useNight();
  const [attempt, setAttempt] = useState(0);
  return (
    <Frame>
      <RunRecap
        since={since}
        until={until}
        locale="en-US"
        error={`Could not load what happened overnight${attempt ? ` (attempt ${attempt + 1})` : ""}`}
        onRetry={() => setAttempt((value) => value + 1)}
      />
    </Frame>
  );
}

function StaticPreview({ kind }: { kind: "empty" | "loading" }) {
  const { since, until } = useNight();
  return (
    <Frame>
      <RunRecap
        since={since}
        until={until}
        events={[]}
        locale="en-US"
        loading={kind === "loading"}
      />
    </Frame>
  );
}

export function renderNewRecapPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "RunRecap":
      return <LivePreview />;
    case "RunRecap/server":
      return <ServerPreview />;
    case "RunRecap/still":
      return <LivePreview animate={false} />;
    case "RunRecap/more":
      return <LivePreview limit={2} animate={false} />;
    case "RunRecap/empty":
      return <StaticPreview kind="empty" />;
    case "RunRecap/loading":
      return <StaticPreview kind="loading" />;
    case "RunRecap/error":
      return <ErrorPreview />;
    case "RunRecap/long":
      return <LivePreview long animate={false} />;
    case "RunRecap/narrow":
      return <LivePreview narrow animate={false} />;
    default:
      return undefined;
  }
}
