import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: "RunRecap",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `import { RunRecap, type RunRecapEvent } from "@sinups/ai-kit";

const events: RunRecapEvent[] = [
  {
    id: "refund",
    at: "2026-12-05T02:14:00",
    kind: "needs",
    title: "Refund $240 to Acme Corp",
    detail: "Support agent · over the $200 auto-approve limit",
    action: "Approve",
    doneLabel: "Approved",
  },
  {
    id: "sync",
    at: "2026-12-05T03:02:00",
    kind: "failed",
    title: "Contact sync to the CRM",
    detail: "Token expired after 1,284 of 3,900 contacts",
  },
  {
    id: "tickets",
    at: "2026-12-04T19:05:00",
    kind: "done",
    title: "Answered support tickets",
    detail: "first reply in 2 min",
    count: 38,
  },
];

export function Morning({ lastSeen }: { lastSeen: Date }) {
  return (
    <RunRecap
      events={events}
      since={lastSeen}
      onAction={(event) => api.run(event.id)}
      onReview={(event) => router.push(\`/runs/\${event.id}\`)}
      onUndo={(event) => api.undo(event.id)}
    />
  );
}`,
      },
      {
        type: "code",
        title: "Data model",
        content: `type RunRecapKind = "needs" | "failed" | "done";
type RunRecapStatus = "open" | "resolved" | "undone";

type RunRecapEvent = {
  id: string;                     // stable and unique
  at: number | Date | string;     // when it happened
  kind: RunRecapKind;             // lane
  title: string;                  // one line
  detail?: string;                // one line under the title
  icon?: React.ReactNode;         // source logo on a small tile
  count?: number;                 // merged events, taller peak
  action?: string;                // main button: Approve, Merge
  doneLabel?: string;             // tag after it: Approved, Merged
  status?: RunRecapStatus;        // set it and the host decides
};`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "What the agents did while the person was away, in one card. The heading says since when and for how long (`since`, `until` – the time of the first render by default) and counts what is done, what needs the person and what failed. Under it a small line chart of the night puts one peak at the time of every event, taller for a larger `count`; pointing at it snaps to the closest event, grows its dot, lights its card and shows the time and title. Then three lanes: **Needs you**, **Failed** and **Done**, each in time order with its own count, up to `limit` cards (3) and `+2 more` under it – a button when `onShowAll` is set. Every event is a `RunRecapEvent`: `id`, `at`, `kind` (`needs`, `failed`, `done`), `title`, one line of `detail`, an `icon` of its source on a small tile, a `count` for merged events, the `action` of its main button and the `doneLabel` it shows afterwards. Cards are acted on in place: `onAction` adds the main button (Approve, Merge – `labels.approve` by default; Retry on failures), `onReview` adds Review to needs cards, `onUndo` adds Undo to everything that is done, `onRedo` adds Redo to a finished event that was undone. A handler that returns a promise keeps its button waiting with `Working…` or `Retrying…` next to it; a rejection puts the card back with a red line. The acted card stays where it is with its tag (Approved, Fixed, Done, Undone), so nothing moves under the pointer; the counts update. On an approved or fixed card Undo takes the place of the main action as a quiet text button, like Undo on a done card, and the tile shows a green check. Leave `status` out and the recap remembers what was done itself; set it on the events and the host decides – after `onAction` resolves, set `status: 'resolved'`; the tag, the focus move and the announcement then wait until the new status arrives, so the recap never claims what the host did not save. `headingOrder` sets the level of the heading (3 by default, lanes one below). Without events the recap says that nothing happened; `loading` shows placeholders, `error` an error row with Retry.",
      },
      {
        type: "example",
        title: "Actions saved on the server",
        previewId: "RunRecap/server",
        code: `const [events, setEvents] = useState(initialEvents);
const setStatus = (id: string, status: RunRecapStatus) =>
  setEvents((all) => all.map((event) => (event.id === id ? { ...event, status } : event)));

<RunRecap
  events={events}
  since={lastSeen}
  onAction={async (event) => {
    await api.run(event.id);
    setStatus(event.id, "resolved");
  }}
  onUndo={async (event) => {
    await api.undo(event.id);
    setStatus(event.id, event.kind === "done" ? "undone" : "open");
  }}
  onRedo={async (event) => {
    await api.redo(event.id);
    setStatus(event.id, "resolved");
  }}
/>`,
      },
      {
        type: "example",
        title: "No replay",
        previewId: "RunRecap/still",
        code: `<RunRecap events={events} since={lastSeen} animateAppearance={false} />`,
      },
      {
        type: "example",
        title: "More than fits",
        previewId: "RunRecap/more",
        code: `<RunRecap
  events={events}
  since={lastSeen}
  limit={2}
  onShowAll={(kind) => router.push(\`/runs?lane=\${kind}\`)}
/>`,
      },
      {
        type: "example",
        title: "Nothing happened",
        previewId: "RunRecap/empty",
        code: `<RunRecap events={[]} since={lastSeen} />`,
      },
      {
        type: "example",
        title: "Loading",
        previewId: "RunRecap/loading",
        code: `<RunRecap since={lastSeen} loading />`,
      },
      {
        type: "example",
        title: "Could not load",
        previewId: "RunRecap/error",
        code: `<RunRecap since={lastSeen} error="Could not load what happened overnight" onRetry={reload} />`,
      },
      {
        type: "example",
        title: "Long titles and actions",
        previewId: "RunRecap/long",
        code: `<RunRecap events={eventsWithLongTitles} since={lastSeen} />`,
      },
      {
        type: "example",
        title: "Narrow",
        previewId: "RunRecap/narrow",
        code: `<RunRecap events={events} since={lastSeen} />`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  RunRecap: {
    whenToUse: [
      "The first thing people see when they come back to agents that kept working – in the morning, after a meeting, after a weekend",
      "A catch-up where the few things that need a decision come first and are decided right on the card",
      "Showing that the agents were busy without making people read every step",
    ],
    whenNotToUse: [
      "What runs right now – use `BackgroundTasksPanel`, `TaskList` or `AgentTree`",
      "Only the questions, without the rest of the night – use `DecisionInbox`",
      "Permission for tool calls with their arguments – use `ApprovalQueue` or `ToolApprovalCard`",
      "A full log of changes with undo for each – use `ChangeLedger`",
      "Asking whether to keep a long chat after a break – use `IdleReturnPrompt`",
    ],
    keyboard: [
      {
        keys: ["Tab"],
        action:
          "Through the actions card by card, lane by lane: Review, then the main action, Undo or Redo; then `+N more`",
      },
      {
        keys: ["Enter", "Space"],
        action:
          "Run the focused action; the focus then moves to Undo, and back to the action after Undo",
      },
    ],
    accessibility: [
      "The recap is a region named by its heading; the counts are a list named `Summary`",
      "Every lane is a region with a heading and its count – of everything in it, also beyond `limit`; an empty lane says so in words",
      "Every button names its card: `Approve: Refund $240 to Acme Corp`, so a screen reader never hears three bare Approves",
      "When an action, Undo or Redo finishes, a polite live region says so – `Approved: Refund $240 to Acme Corp` – and the focus moves to Undo (or back to the action, or to Redo), even when the waiting button was disabled meanwhile, so it never drops to the page",
      "A rejected action leaves a red line next to the button, the button is described by it and the failure is announced",
      "Focusing anything in a card lights up its dot on the chart, the same as pointing at it; the chart itself is decorative and hidden from screen readers – everything on it is in the cards",
      "Every time is a `<time>` with the full date in its tooltip",
      "In forced colors the recap, the lanes and the cards keep a visible border",
    ],
    motion: [
      "On mount the night replays once: the line draws itself in 420ms, each dot pops onto its peak as the line passes it (220ms) and its card rises 4px at the same moment",
      "Pointing at the chart draws a cursor through it; near an event it snaps there, the dot grows in 220ms and its card and tooltip light up",
      "A count or a tag that changes swaps in over 160ms – never on mount; the line under a failed action drops in over 260ms",
      "With `prefers-reduced-motion` everything shows at once: no replay, no growing dots, no swaps – colors still fade",
    ],
    responsive: [
      "Works from 280px of container; from 640px the three lanes stand side by side and stretch to the same height, below that they stack",
      "The counts wrap under the heading when there is no room next to it",
      "Titles and details stay on one line with an ellipsis and the full text in the tooltip, so every card in a lane is the same height and acting on one never moves anything",
      "On touch the buttons are 40px tall and the chart tooltip and cursor are off – the cards carry everything",
    ],
    notesForAi: [
      "Store `since` when the person leaves or goes idle (last activity), and pass the events that happened after it; `until` defaults to the first render",
      "Give every event a unique `id` – undo, focus and the chart follow the card by it. Events without a readable `at` are left out; ones outside `since`–`until` sit at the edges of the chart",
      "Put things that wait on a decision in `kind: 'needs'` with `action` (a verb: Approve, Merge, Send) and `doneLabel` in the past tense (Approved, Merged, Sent); failures in `kind: 'failed'` – their button is Retry and their tag Fixed unless you set `action` and `doneLabel`",
      "Merge many small finished events into one `done` card with a `count` (38 tickets) instead of 38 cards – the count also makes its peak taller",
      "Wire `onAction`, `onUndo`, `onRedo` to real requests and return their promises – the button waits and a rejection puts the card back; never fake the wait with a timer",
      "Leave `status` out to let the recap remember actions; set `status` (`open`, `resolved`, `undone`) when your backend is the source of truth, and update it after the promise resolves",
      "A lane shows up to `limit` cards – pass `onShowAll(kind)` to link to the full list of that lane",
      "Set `headingOrder` to fit the page outline: the recap heading is `h3` by default and the lane headings are one level below",
      "With `status` set, the card changes, the focus moves and the announcement is made only when the new status arrives in `events` – a handler that does not update it leaves the card open and silent",
      "Translate with `labels`: `title`, `since(time)`, `durationUnits` (suffixes of the time away, `{ hours: ' ч', minutes: ' мин' }`), `countDone(n)`, `countNeeds(n)`, `countFailed(n)`, lane names and empty lines, `empty` and `emptyDescription` (the empty state of the whole recap), `approve`, `retry`, `review`, `undo`, `redo`, `done`, `fixed`, `undone`, `working`, `retrying`, `actionFailed`, `actionName(action, title)`, `announce(result, title)`; pass `locale` for times and numbers",
      "Component tokens are `--ae-run-recap-*`: `padding`, `radius`, `title-font-size`, `title-line-height`, `away-color`, `chart-height`, `chart-offset`, `grid-display`, `line-color`, `dot-size`, `board-offset`, `lane-bg`, `lane-shadow`, `lane-padding`, `lane-radius`, `lane-head-height`, `lane-head-padding`, `cards-gap`, `card-bg`, `card-padding`, `card-hot-tint`, `card-hot-shadow`, `tile-resolved-bg`, `tile-resolved-shadow`, `action-fill`, `action-fill-hover`, `action-color`. In Modern dark the lanes are wells below the card and the cards sit above them. The main action is filled with the accent in Default; Modern sets `action-fill` to transparent and gets the raised default button",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "RunRecap",
      description:
        "New: what agents did while the person was away – counts, a chart of the night with a peak per event and lanes of cards (Needs you, Failed, Done) acted on in place with Review, Approve, Retry, Undo and Redo",
    },
    {
      name: "RunRecap",
      description:
        "Default and Modern: an empty recap shows the kit empty state – a tile, the title `labels.empty` and the new `labels.emptyDescription` – instead of a single grey line, like every other monitoring panel. Modern: the card and its lanes take the panel radii of the kit (`--ae-tool-radius` for the card, `--ae-field-radius` for the lanes) instead of the dialog radius, so the recap lines up with JobQueue, AgentLanes and DelegateBoard on one screen",
    },
  ],
  components: ["RunRecap"],
};

export const heights: UnitHeights = {
  "run-recap": "clamp(700px, calc(1420px - 58vw), 1220px)",
  "RunRecap/server": "clamp(700px, calc(1420px - 58vw), 1220px)",
  "RunRecap/still": "clamp(700px, calc(1420px - 58vw), 1220px)",
  "RunRecap/more": "clamp(630px, calc(1340px - 58vw), 1140px)",
  "RunRecap/empty": "340px",
  "RunRecap/loading": "clamp(520px, calc(1180px - 58vw), 980px)",
  "RunRecap/error": "290px",
  "RunRecap/long": "clamp(720px, calc(1560px - 64vw), 1340px)",
  "RunRecap/narrow": "clamp(1100px, calc(1240px - 10vw), 1200px)",
};
