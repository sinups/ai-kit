import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: "TipsPanel",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `"use client";

import { Kbd } from "@mantine/core";
import { TipsPanel, type TipsPanelTip } from "@sinups/ai-kit";

const tips: TipsPanelTip[] = [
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
    description: <>Press <Kbd>⌘K</Kbd> to jump to any page, project or setting.</>,
    actionLabel: "Try it",
    doneLabel: "Got it",
  },
  {
    id: "slack",
    title: "Connect Slack",
    description: "Post an update to a channel when something needs your attention.",
    actionLabel: "Connect",
    doneLabel: "Connected",
  },
  {
    id: "pro",
    title: "Ready for Pro?",
    description: "Unlimited projects, priority support and advanced analytics.",
    actionLabel: "See plans",
    doneLabel: "Opened",
    primary: true,
  },
];

export function GettingStarted({
  taken,
  onTaken,
  run,
  onClose,
}: {
  taken: string[];
  onTaken: (ids: string[]) => void;
  run: (tip: TipsPanelTip) => Promise<void>;
  onClose: () => void;
}) {
  return (
    <TipsPanel tips={tips} done={taken} onChange={onTaken} onAction={run} onClose={onClose} />
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "Use TipsPanel for a getting-started or \"What's new\" block: a grid of short tips about features a person has not tried, each with one action. Pass `tips` as `TipsPanelTip[]`, each `{ id, title, description?, actionLabel, doneLabel?, primary?, done?, onAction? }`: `title` names the feature, `description` says in a sentence or two what it gives (a node, so it can hold a Mantine `Kbd`), `actionLabel` is the verb on its button and `doneLabel` the words of the done mark (`Invite sent`, `Connected`; `labels.done` – `Done` – when missing). `primary` draws that tip's button filled; keep it to one tip per panel. Clicking a button runs the tip's `onAction` or, without one, the panel `onAction`, both called with the tip. If the action returns a promise, the button stays busy (a spinner in place of its label at the same width, `aria-busy`, keeps focus) until it settles: resolved, the tip turns into its done mark; rejected, the tip stays open with one line `That did not work. Try again.` above the button, which keeps its place at the bottom of the tile. Without a promise the tip is done at once. A taken tip shows a green check with `doneLabel` on a slightly tinted tile, and the counter in the head (`3/9 done`) moves. The taken ids are controlled with `done` + `onChange(ids)` – `onChange` gets every taken id in the order of `tips` – or uncontrolled with `defaultDone` (read once, at mount), or – with neither – from `done: true` on the tips, which the panel follows on every render, so tips that arrive after `loading` keep their state; ids taken in the panel are added to them. `onClose` adds a foot with a Close button; hide the panel yourself in it. The grid has three columns from 560px of panel width, two from 380px and one below; past `maxHeight` (420 by default) the tips scroll inside while the head and the foot stay; the scrollbar shows on hover. States: `loading` shows three placeholder tiles, an empty `tips` says there are no tips, `error` with `onRetry` shows the message with Retry. Every text goes through `labels` (`DEFAULT_TIPS_PANEL_LABELS`), the counter as a `{done}/{total} done` template.",
      },
      {
        type: "example",
        title: "Progress kept outside",
        previewId: "TipsPanel/controlled",
        code: `const [done, setDone] = useState<string[]>(["invite", "search"]);

<Button variant="default" size="sm" onClick={() => setDone([])}>
  Reset progress
</Button>
<TipsPanel tips={tips} done={done} onChange={setDone} maxHeight={300} />`,
      },
      {
        type: "example",
        title: "Actions that take a moment, or fail",
        previewId: "TipsPanel/async",
        code: `<TipsPanel
  tips={tips}
  onAction={async (tip) => {
    await connect(tip.id);
  }}
/>`,
      },
      {
        type: "example",
        title: "Narrow: one column",
        previewId: "TipsPanel/narrow",
        code: `<div style={{ width: 360 }}>
  <TipsPanel tips={tips} maxHeight={256} />
</div>`,
      },
      {
        type: "example",
        title: "Loading, no tips, error and all done",
        previewId: "TipsPanel/states",
        code: `<TipsPanel tips={[]} loading />
<TipsPanel tips={[]} />
<TipsPanel tips={[]} error="Tips did not load. The server took too long." onRetry={reload} />
<TipsPanel tips={tips} defaultDone={tips.map((tip) => tip.id)} />`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  TipsPanel: {
    whenToUse: [
      "Pointing new users to features they have not tried yet, each with one action that tries it",
      "A getting-started or \"What's new\" panel on a dashboard, in a side panel or in a dialog",
      "Onboarding next to `SetupGuide` or `ProgressTracker`, for the optional extras that come after the required setup",
    ],
    whenNotToUse: [
      "Steps that build on each other or must be done in order – use `SetupGuide`",
      "Progress through stages of one job – use `ProgressTracker`",
      "A single announcement or a warning – a Mantine `Alert` or a toast from `@mantine/notifications` is lighter",
      "Prompts the person can send to the agent – use `Suggestions` or `PromptLibrary`",
      "A list of things to choose from or open – use `EntityList`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves between the tip actions, then to Close" },
      { keys: ["Enter", "Space"], action: "Takes the focused action" },
    ],
    accessibility: [
      "The panel is a `section` named by its heading (an `h3`, `Tips` by default); the tips form a list, each tip a list item",
      "Each action button is described by its tip's title, so `Invite` reads with `Invite your team`",
      "The counter in the head is a polite live region; a taken tip's done mark is a status, so `Invite sent` is announced",
      "After an action the focus moves onto the done mark of the same tip instead of falling to the page; it stays on a busy button while its action runs",
      "A failed action says so in a line above its button, announced as an alert",
      "Text keeps a contrast of 4.5:1 in both looks and schemes; in forced colors every tile gets an outline because its edge is drawn with a shadow",
    ],
    motion: [
      "Tips fade in one after another as the panel appears (260ms each on `--ae-ease`, 40ms apart)",
      "A tip taken in the panel pops into its done mark (220ms) while its tile tints (150ms); tips that arrive done, or that a controlled parent marks done, appear without the pop",
      "With reduced motion the tips appear and turn done at once; only the color change stays",
    ],
    responsive: [
      "Columns follow the panel's own width, not the window: three from 560px, two from 380px, one below",
      "Past `maxHeight` (420px by default) the tips scroll inside; the head and the foot stay in place, the scrollbar shows on hover",
      "On touch screens buttons and done marks are 40px high",
      "Titles and descriptions wrap; a long word breaks instead of pushing the tile wider",
    ],
    notesForAi: [
      "Keep tips short: a two- or three-word title, one sentence of description, a one-verb `actionLabel` and a past-tense `doneLabel` (`Connect` → `Connected`)",
      "Connect `onAction` to the real action (open the invite dialog, start the OAuth flow, call the API) and return its promise, so the tip turns done only when the action really succeeded; a rejected promise leaves the tip open with an error line",
      "Store the taken ids with the user (`done` + `onChange`) so the panel remembers them on the next visit; pass them back as `done`. Loading tips from a server with `done: true` on them also works uncontrolled: mount with `loading` and empty `tips`, then pass the tips",
      "Mark at most one tip `primary` – usually the upgrade or the most valuable step",
      "Put shortcuts in the description with Mantine `Kbd`: `<>Press <Kbd>⌘K</Kbd> to search.</>`",
      "Hide the whole panel in `onClose`, or once every tip is done if it should not stay; the component does not remove itself",
      "Ordered setup steps belong in `SetupGuide`, not here: every tip in a TipsPanel can be taken on its own",
      "Every text goes through `labels`, for example `labels={{ title: \"Get started\", count: \"{done} of {total}\" }}`",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "TipsPanel",
      description:
        "New onboarding panel: a grid of short tips with one action each that turn into a done mark when taken, with a `3/9 done` counter in the head. Actions can return a promise (busy button, done on success, an error line on failure), taken ids are controlled (`done` + `onChange`) or uncontrolled (`defaultDone`), one tip can be `primary`, `onClose` adds a Close foot, the list scrolls past `maxHeight`, columns follow the panel width (3 / 2 / 1), loading, empty and error states, `labels`, 15 component tokens; Modern follows the affectUI tips panel: 15px title, tiles on a hairline ring, quiet 28px buttons and a green done mark",
    },
  ],
  components: ["TipsPanel"],
};

export const heights: UnitHeights = {
  "tips-panel": "500px",
  "TipsPanel/controlled": "640px",
  "TipsPanel/async": "440px",
  "TipsPanel/narrow": "400px",
  "TipsPanel/states": "580px",
};
