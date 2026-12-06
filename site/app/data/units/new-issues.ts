import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: "IssueStack",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `"use client";

import { IssueStack, type IssueStackIssue } from "@sinups/ai-kit";
import { IconCreditCard, IconKey, IconRefresh } from "@tabler/icons-react";

const issues: IssueStackIssue[] = [
  {
    id: "signup",
    title: "Fix sign-up after the auth key rotation",
    text: "New accounts failed to create sessions once the signing key rotated. Triage found the cause and is testing the fix.",
    icon: <IconKey />,
    color: "pink",
    ref: { kind: "pr", label: "app#412", href: "https://github.com/acme/app/pull/412" },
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
    id: "backoff",
    title: "Researcher loops on a rate-limited tool",
    text: "github.search_code returns 429 and the Researcher retries without backing off.",
    icon: <IconRefresh />,
    color: "grape",
    ref: { kind: "branch", label: "fix/tool-backoff" },
    time: "Just now",
    priority: "urgent",
    owner: { id: "watchdog", name: "Watchdog", color: "red", working: true },
  },
];

export function AgentWork() {
  return <IssueStack issues={issues} />;
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "Use IssueStack for a small spot – a dashboard corner, a sidebar, a landing page – that shows what the agents are on right now, one issue at a time. Each issue is a card: the kind of work as a glyph on a tile tinted with `color`, the pull request or branch (`ref`) with its icon, the time, a one-line title, up to two lines of `text`, and a bottom line with the priority as signal bars and a word, the users it touches (`users`, shortened to 12.4K) or the size of the change (`diff`, as `DiffStats`), and the agent on it (`owner`) with its `AgentAvatar` – `Triage is on it` while `owner.working` is set, only its name otherwise. `variant=\"stack\"` (default) lays the cards on top of each other with the ones behind peeking out above, and Previous / Next buttons with `1 / 6` under it; `variant=\"cycle\"` shows the next issue as a strip above the open card and the previous one as a strip below, and the strip grows into the card when it comes up; both strips are buttons, so a click or a tap on the one above shows the next issue and on the one below the previous. With exactly two issues the other one is the strip above and there is no strip below. The stack goes on by itself every `interval` ms (3200 by default, never under 1200) and loops; hover, focus inside it, a hidden tab and reduced motion pause it, `autoPlay={false}` turns it off. A click on Previous, Next or a strip leaves the focus inside, so after one click it stays where the person put it until the focus leaves. The issue in front works uncontrolled (`defaultCurrentId`, the first issue by default) or controlled (`currentId` with `onCurrentChange(id, issue, index)`, which also fires when it moves by itself). States: `loading` shows a placeholder card of the same height, an empty `issues` says there are no issues, `error` with `onRetry` shows the error with Retry, and a single issue shows no buttons and never moves. Every card has the same height whatever its text – the title ends in … and the text keeps two lines – so nothing jumps while it goes on.",
      },
      {
        type: "usage",
        title: "Data model",
        content:
          "`IssueStackIssue`: `id: string` (stable, keeps a card in place); `title: string` (one line); `text?: string` (two short sentences); `icon?: ReactNode` (a 16px glyph, a dotted circle by default); `color?: MantineColor` (tint of the tile, gray by default); `ref?: IssueStackRef` – `{ kind: \"pr\" | \"merged\" | \"branch\"; label: string; href?: string }`, with `href` the label is a link on the card in front; `time?: ReactNode` (already formatted, `4 min ago`); `priority?: \"urgent\" | \"high\" | \"medium\" | \"low\"` (left out when unknown; urgent lights all three bars in the danger color); `users?: number`; `diff?: { additions: number; deletions: number }`; `owner?: IssueStackOwner` – `{ id?: string; name: string; color?: MantineColor; icon?: string; mark?: ReactNode; working?: boolean }` – `name`, `color` and `icon` are the fields `AgentAvatar` takes from an `AgentDefinition`; `mark` is the agent's own 16px glyph (a logo or a pixel mark) drawn instead of the avatar and hidden from screen readers, because the name next to it already says who it is; `id` is only for your own lookups.",
      },
      {
        type: "usage",
        title: "Labels",
        content:
          "`labels` (`IssueStackLabelOverrides` – any of `IssueStackLabels`; leave it out for the English defaults exported as `DEFAULT_ISSUE_STACK_LABELS`): `region` – `Issues`, the name of the carousel; `slide(position, total, title)` – `2 of 6: Add CSV export…`; `previous` – `Previous issue` (also the strip below in the cycle); `next` – `Next issue` (also the strip above in the cycle); `count(position, total)` – `1 / 6`; `priority` – `{ urgent: \"Urgent\", high: \"High\", medium: \"Medium\", low: \"Low\" }`, a partial object is merged; `priorityTitle(word)` – `Priority: High`; `users(count)` – `78 users affected`; `diff(additions, deletions)` – `214 lines added, 12 removed`; `ref(kind, label)` – `Pull request #412`, `Merged #405`, `Branch feat/x`; `working(name)` – `Triage is on it`; `loading` – `Loading issues`; `emptyTitle` – `No issues`; `emptyDescription`. `locale` sets how `users` is shortened.",
      },
      {
        type: "example",
        title: "Cycle",
        previewId: "IssueStack/cycle",
        code: `<IssueStack issues={issues} variant="cycle" />`,
      },
      {
        type: "example",
        title: "Slower, or only by hand",
        previewId: "IssueStack/pace",
        code: `<IssueStack issues={issues} interval={8000} />
<IssueStack issues={issues} autoPlay={false} />`,
      },
      {
        type: "example",
        title: "Where the work lives",
        previewId: "IssueStack/links",
        code: `<IssueStack
  autoPlay={false}
  issues={[
    { ...signup, ref: { kind: "pr", label: "app#412", href: "https://github.com/acme/app/pull/412" } },
    { ...docs, ref: { kind: "merged", label: "app#405", href: "https://github.com/acme/app/pull/405" } },
    { ...csv, ref: { kind: "branch", label: "feat/csv-export", href: "https://github.com/acme/app/tree/feat/csv-export" } },
  ]}
/>`,
      },
      {
        type: "example",
        title: "Follow the issue in front",
        previewId: "IssueStack/follow",
        code: `const [currentId, setCurrentId] = useState(issues[0].id);
const current = issues.find((issue) => issue.id === currentId);

<IssueStack issues={issues} variant="cycle" currentId={currentId} onCurrentChange={setCurrentId} />
<IssueDetails issue={current} />`,
      },
      {
        type: "example",
        title: "Long titles, branches and big numbers",
        previewId: "IssueStack/long",
        code: `<IssueStack
  variant="cycle"
  autoPlay={false}
  issues={[
    {
      id: "migration",
      title: "Move every customer invoice from the old Postgres cluster to the new one without downtime",
      text: "The migration copies 48 million rows in batches of ten thousand…",
      ref: { kind: "branch", label: "infra/migrate-invoices-to-the-new-postgres-cluster-without-downtime" },
      priority: "urgent",
      users: 1_284_000,
      owner: { id: "migrator", name: "Database migration coordinator", working: true },
    },
    upgrade,
  ]}
/>`,
      },
      {
        type: "example",
        title: "Loading, empty, error and a single issue",
        previewId: "IssueStack/states",
        code: `<IssueStack issues={[]} loading />
<IssueStack issues={[]} />
<IssueStack issues={[]} error="Could not load the issues: the tracker did not answer." onRetry={reload} />
<IssueStack issues={[backoff]} />`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  IssueStack: {
    whenToUse: [
      "A small spot that shows what your agents are on right now – one issue at a time, going on by itself",
      "A dashboard corner, a sidebar or a landing page where a full list would be too much and a single card says enough",
      "Work of any kind side by side – fixes, features, upgrades, docs – each with its pull request or branch, priority and the agent on it",
    ],
    whenNotToUse: [
      "Going through every issue, sorting or filtering them – use `EntityList` or `FindingsFeed`",
      "Requests that wait for a person to approve or decline – use `ApprovalQueue` or `DecisionInbox`",
      "What an agent did step by step – use `TraceWaterfall` or `HandoffTrail`",
      "Several agents and their sub-agents at once – use `AgentFleet`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves to the carousel (one stop), then to the link of the issue in front, then to Previous and Next – in the cycle to the strip above (next) and the strip below (previous)" },
      { keys: ["ArrowRight", "ArrowDown"], action: "Shows the next issue, after the last one the first" },
      { keys: ["ArrowLeft", "ArrowUp"], action: "Shows the previous issue, before the first one the last" },
      { keys: ["Home", "End"], action: "Shows the first or the last issue" },
      { keys: ["Enter", "Space"], action: "On Previous, Next or a strip of the cycle: shows that issue" },
    ],
    accessibility: [
      "A region with `aria-roledescription=\"carousel\"` named by `labels.region`; each card is a group with `aria-roledescription=\"slide\"` that reads `2 of 6: Add CSV export to the billing page`",
      "Only the card in front is reachable: the others are `inert` and hidden from screen readers, so the link of a card behind is never focused",
      "Focus or hover pauses it, so nothing moves away while someone reads; a click on Previous, Next or a strip keeps the focus inside, so it stops going on by itself until the focus leaves; a new issue is announced in a polite live region only when a person moved it, never when it goes on by itself",
      "While the carousel has focus the arrow keys, Home and End move the issues, so they do not scroll the page; Tab out of it to scroll",
      "The strips of the cycle are buttons labelled `labels.next` and `labels.previous`, with the title of that issue as `title`; the strip cards themselves stay hidden from screen readers",
      "Previous and Next are labelled `Previous issue` and `Next issue` and get a 40px touch target; the carousel shows a 2px `--ae-focus` ring for the keyboard",
      "Priority, users and the size of the change have text next to their icons, a `title` with the full wording, and the full wording for screen readers (`78 users affected`, `214 lines added, 12 removed`)",
      "Forced colors give every card a border and the one in front an outline",
    ],
    motion: [
      "Stack: the front card slides down by one peek (8px in Default, 10px in Modern) behind the new front card and fades out, then fades in at the back of the stack, while the cards behind move up into place and grow – all in 380ms in Default, 420ms in Modern, `--ae-ease`; going back, the card comes up from one peek below",
      "Only the card in front shows its content: the cards behind are blank edges, and the content of a card fades in as it comes to the front (260ms) and out as it goes back (160ms)",
      "The cards behind are scaled from their top edge, so each one peeks out by exactly `--ae-issue-stack-peek`",
      "Cycle: the strip above grows into the card while the open card folds into the strip below (the same duration), and the content of the new card fades in with a 2px blur once it has grown (260ms after 160ms)",
      "Nothing moves endlessly: the only repeating change is the issue in front going on by itself",
      "A swipe sideways on the stack goes on: left to the next issue, right back",
      "Reduced motion turns all of it off and stops it going on by itself; the cards switch at once",
    ],
    responsive: [
      "Adapts to the width of its container, up to 420px in Default and 360px in Modern",
      "Fixed heights: every card keeps two lines of text, so cards do not jump between short and long issues",
      "Long titles end in … with the full title on hover; a long branch name shortens before the time does",
      "Under 320px of container the strips of the cycle show only the tile and the title",
      "Touch: Previous and Next get a 40px target from the theme, the strips of the cycle at least 40px, and a sideways swipe goes on",
    ],
    notesForAi: [
      "One issue per piece of work, newest or most urgent first; give each a stable `id` so the cards keep their place when the list changes",
      "Keep `title` short enough for one line and `text` to two short sentences – what happened and what the agent does about it",
      "Use `users` for issues that hit people and `diff` (`{ additions, deletions }`) for changes in code; leave out what you do not know – there is no default priority",
      "Put the pull request or branch in `ref` with `kind` `pr`, `merged` or `branch`, and `href` to make it a link",
      "Give the agent on it as `owner` with its `name` and `color` (`id` is optional and not shown), and set `working: true` only while it works on the issue – from the real run events, not a timer",
      "Pass `time` already formatted (`4 min ago`); format it with your own relative-time helper",
      "Leave `labels` out for English; pass only the keys you change – `priority` merges word by word",
      "Control the issue in front with `currentId` and `onCurrentChange` when another part of the screen follows it; turn `autoPlay` off where a person goes through the issues by hand – a click on Previous, Next or a strip already pauses it while the focus stays inside",
      "Use `labels` for every text, including the priority words and the full wordings read to screen readers",
      "Give an agent its own glyph with `owner.mark` (a 16px SVG or image); without it the card shows `AgentAvatar` with the initials of `owner.name` or `owner.icon`",
      "The stack has no layout switch of its own: to let people pick Stack or Cycle, put a `SegmentedControl variant=\"tray\"` above it and pass the value as `variant`, as the main preview does; center the stack in its spot – it is at most 420px wide in Default and 360px in Modern",
      "Not in this version: opening an issue by clicking the card – put an action next to the stack with `onCurrentChange` or a link in `ref.href`",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "IssueStack",
      description:
        "Modern: the issue cards take the panel radius of the other agent cards (`--ae-tool-radius`, 10px) instead of the dialog radius (14px), so the stack reads as part of one feed. Default unchanged",
    },
    {
      name: "IssueStack",
      description:
        "New issue stack: issues an agent found or works on, one card at a time – the kind of work on a tinted tile, the pull request or branch, time, title, two lines of text, priority bars, users touched or the size of the change, and the agent on it with `AgentAvatar` and `X is on it` while it works. `variant=\"stack\"` with the cards behind peeking out and Previous / Next, or `variant=\"cycle\"` with the next and the previous issue as clickable strips that grow into the card. Goes on by itself (`autoPlay`, `interval`) and pauses on hover, focus, a hidden tab and reduced motion; arrows, Home, End and a swipe; controlled or uncontrolled `currentId`; loading, empty and error states; `labels`; 26 component tokens. Modern follows the affectUI agent issue stack: 360px card, r14, 14/16 padding, three cards behind at 10px, 44px strips, line counts of the change in the muted text color (tokens --ae-issue-stack-diff-added-color and --ae-issue-stack-diff-removed-color; Default keeps green and red). Optional `owner.mark` draws the agent's own glyph instead of its avatar",
    },
  ],
  components: ["IssueStack"],
};

export const heights: UnitHeights = {
  "issue-stack": "480px",
  "IssueStack/cycle": "400px",
  "IssueStack/pace": "400px",
  "IssueStack/links": "340px",
  "IssueStack/follow": "460px",
  "IssueStack/long": "380px",
  "IssueStack/states": "820px",
};
