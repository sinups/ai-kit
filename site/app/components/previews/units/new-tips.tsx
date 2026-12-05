"use client";

import { useRef, useState, type ReactNode } from "react";
import { Button, Kbd, SegmentedControl, Stack } from "@mantine/core";
import { TipsPanel, type TipsPanelTip } from "@sinups/ai-kit";
import { NarrowFrame, PreviewControls, ResultBlock, wait } from "@/app/components/previews/frames";

const TIPS: TipsPanelTip[] = [
  {
    id: "invite",
    title: "Invite your team",
    description: "Work on projects together and keep feedback in one place.",
    actionLabel: "Invite",
    doneLabel: "Invite sent",
  },
  {
    id: "search",
    title: "Quick search",
    description: (
      <>
        Press <Kbd>⌘K</Kbd> to jump to any page, project or setting.
      </>
    ),
    actionLabel: "Try it",
    doneLabel: "Got it",
  },
  {
    id: "digest",
    title: "Weekly digest",
    description: "Get a short summary of what changed every Monday morning.",
    actionLabel: "Turn on",
    doneLabel: "Turned on",
  },
  {
    id: "slack",
    title: "Connect Slack",
    description: "Post an update to a channel when something needs your attention.",
    actionLabel: "Connect",
    doneLabel: "Connected",
    onAction: () => wait(1200),
  },
  {
    id: "mobile",
    title: "Mobile app",
    description: "Check activity and approve requests while you're on the go.",
    actionLabel: "Get the app",
    doneLabel: "Link sent",
  },
  {
    id: "pro",
    title: "Ready for Pro?",
    description: "Unlimited projects, priority support and advanced analytics.",
    actionLabel: "See plans",
    doneLabel: "Opened",
    primary: true,
  },
  {
    id: "dark",
    title: "Dark mode",
    description: "Switch the theme or follow your system setting automatically.",
    actionLabel: "Switch",
    doneLabel: "Switched",
  },
  {
    id: "keys",
    title: "API keys",
    description: "Automate your workflow and pull data into your own tools.",
    actionLabel: "Create key",
    doneLabel: "Key created",
  },
  {
    id: "export",
    title: "Export data",
    description: "Download every project as CSV whenever you need a copy.",
    actionLabel: "Export",
    doneLabel: "Export started",
  },
];

function MainPreview() {
  const [open, setOpen] = useState(true);
  if (!open) {
    return (
      <PreviewControls justify="flex-start">
        <Button variant="default" size="sm" onClick={() => setOpen(true)}>
          Show tips
        </Button>
      </PreviewControls>
    );
  }
  return <TipsPanel tips={TIPS} maxHeight={330} onClose={() => setOpen(false)} />;
}

function ControlledPreview() {
  const [done, setDone] = useState<string[]>(["invite", "search"]);
  return (
    <Stack gap="sm">
      <PreviewControls justify="flex-end">
        <Button variant="default" size="sm" onClick={() => setDone([])}>
          Reset progress
        </Button>
      </PreviewControls>
      <TipsPanel tips={TIPS.slice(0, 6)} done={done} onChange={setDone} maxHeight={300} />
      <ResultBlock value={{ done }} />
    </Stack>
  );
}

function AsyncPreview() {
  const failedOnce = useRef(false);
  const tips: TipsPanelTip[] = [
    {
      id: "github",
      title: "Connect GitHub",
      description: "Let the agent open pull requests in your repositories.",
      actionLabel: "Connect",
      doneLabel: "Connected",
    },
    {
      id: "calendar",
      title: "Sync your calendar",
      description: "The first try fails on purpose; the second one works.",
      actionLabel: "Sync",
      doneLabel: "Synced",
    },
    {
      id: "alerts",
      title: "Usage alerts",
      description: "Get an email when a run spends more than you set.",
      actionLabel: "Set alert",
      doneLabel: "Alert set",
    },
  ];
  return (
    <TipsPanel
      tips={tips}
      maxHeight={320}
      onAction={async (tip) => {
        await wait(1200);
        if (tip.id === "calendar" && !failedOnce.current) {
          failedOnce.current = true;
          throw new Error("Calendar did not answer");
        }
      }}
    />
  );
}

function NarrowPreview() {
  return (
    <NarrowFrame>
      <TipsPanel tips={TIPS} maxHeight={256} />
    </NarrowFrame>
  );
}

function StatesPreview() {
  const [state, setState] = useState("loading");
  const tips = state === "all done" ? TIPS.slice(0, 3) : [];
  return (
    <Stack gap="sm">
      <PreviewControls justify="flex-start">
        <SegmentedControl
          size="xs"
          value={state}
          onChange={setState}
          data={["loading", "empty", "error", "all done"]}
          aria-label="State of the tips"
        />
      </PreviewControls>
      <TipsPanel
        key={state}
        tips={tips}
        loading={state === "loading"}
        error={state === "error" ? "Tips did not load. The server took too long." : undefined}
        onRetry={() => setState("loading")}
        defaultDone={TIPS.slice(0, 3).map((tip) => tip.id)}
        maxHeight={260}
      />
    </Stack>
  );
}

export function renderNewTipsPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "TipsPanel":
      return <MainPreview />;
    case "TipsPanel/controlled":
      return <ControlledPreview />;
    case "TipsPanel/async":
      return <AsyncPreview />;
    case "TipsPanel/narrow":
      return <NarrowPreview />;
    case "TipsPanel/states":
      return <StatesPreview />;
    default:
      return undefined;
  }
}
