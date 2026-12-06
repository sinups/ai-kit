# CommitTrail

Use CommitTrail to show the history of one branch where people and agents both commit.

- Page: https://sinups.github.io/ai-kit/docs/commit-trail
- Group: Diff
- Import: `import { CommitTrail } from "@sinups/ai-kit";`

### When to use

- The history of a branch where people and agents both commit – who wrote what, at a glance
- A side panel or a pull request page with the recent commits, merged branches folded until someone wants them
- Live: an agent commits while people watch – the commit appears as "Committing" and lands in place

### When not to use

- The change itself, line by line – use `DiffView`, `DiffFileView` or `DiffReview`
- How the edits of one run changed over time – use `DiffTimeline`
- The steps an agent works through rather than what it committed – use `AgentStatus`, `ToolGroup` or `PlanTool`
- Changes an agent made in other systems (tickets, mail, payments) – use `ChangeLedger`
- A full graph with many parallel branches and cross merges – CommitTrail shows one branch and the branches merged into it

### Usage

```tsx
"use client";

import { useState } from "react";
import { CommitTrail, type TrailCommit } from "@sinups/ai-kit";

const claude = { name: "Claude", agent: true, color: "orange" };

const commits: TrailCommit[] = [
  { id: "a41c7e2b9d01", message: "Bump version in `package.json`", author: { name: "Mara Lind" }, at: "2026-12-05T11:34:00Z", kind: "release", tag: "v3.1.0", files: 2, additions: 14, deletions: 3 },
  {
    id: "9b7e01c3aa52",
    message: "Merge `invoice-pdf` into `main`",
    author: { name: "Tomás Reyes" },
    at: "2026-12-05T11:22:00Z",
    commits: [
      { id: "d7a90c4e11f8", message: "Render line items as a PDF table", author: claude, at: "2026-12-05T11:19:00Z", kind: "feat", files: 4, additions: 286, deletions: 22 },
      { id: "53f1b8a2c7e0", message: "Embed fonts in invoice exports", author: { name: "Tomás Reyes" }, coAuthor: claude, at: "2026-12-05T11:17:00Z" },
    ],
  },
  { id: "e02c6d9f4a17", message: "Fix rounding in `proration.ts`", author: { name: "Kai Brandt" }, at: "2026-12-05T11:16:00Z", kind: "fix", files: 2, additions: 18, deletions: 9, body: "Prorations now round half to even." },
];

export function BranchHistory() {
  const [branch, setBranch] = useState("main");
  return (
    <CommitTrail
      commits={commits}
      branches={["main", "invoice-pdf", "tax-rates"]}
      branch={branch}
      onBranchChange={setBranch}
      refs={{ "proration.ts": "src/billing/proration.ts" }}
    />
  );
}
```

### Notes

Use CommitTrail to show the history of one branch where people and agents both commit. Every commit of `commits` (newest first) is one quiet line on a trail: a marker, the message, a coloured tag for the kind of change (`kind`: `feat`, `fix`, `refactor`, `perf`, `docs`, `test`, `chore`, `release`, `merge` or one of your own through `kinds`) and how long ago it was (`at`). Names in backticks in a message become chips – a name with an extension is a file, anything else a branch – and `refs` adds a tooltip text to them ("src/webhooks/queue.ts"). A `tag` shows as a quiet chip after the message. Pressing a commit opens it, one at a time: who wrote it (`author`, `coAuthor`; agents marked with `agent: true` get their `AgentAvatar`, people an `avatar` image when you give one) and the full date, the short hash with Copy, the files and the `+/−` lines (`files`, `additions`, `deletions`, drawn with `DiffStats`) and the rest of the message (`body`). A merge carries the commits it brought in on `commits`: its row folds them, and unfolded they bend off the trail as small dots. The header shows the branch and the count; with two or more `branches` the title opens a menu to switch (`branch` + `onBranchChange`, swap `commits` on change). A commit an agent is still writing has `pending: true`: its marker turns and the age reads "Committing"; drop `pending` and the commit lands in place, its check draws itself and screen readers hear "Claude committed: …". `open`, `expanded` and `branch` work controlled or uncontrolled. `hasMore` and `total` say older commits exist, `maxHeight` makes the list scroll, `loading` shows skeleton rows, `error` with `onRetry` an error row with Retry, and an empty `commits` the same empty state as the other trails (`labels.empty` and `labels.emptyDescription` under a commit icon); `labels`, `locale` and `formatTime` change every word.

### Examples

#### An agent committing live

```tsx
const [commits, setCommits] = useState<TrailCommit[]>(history);

agent.on("commit:start", ({ id, message }) =>
  setCommits((current) => [{ id, message, author: claude, pending: true }, ...current])
);
agent.on("commit:done", ({ id, at, files, additions, deletions }) =>
  setCommits((current) =>
    current.map((commit) =>
      commit.id === id ? { ...commit, pending: false, at, files, additions, deletions } : commit
    )
  )
);

<CommitTrail commits={commits} branch="main" />
```

#### Switch branches, a commit open

```tsx
const [branch, setBranch] = useState("invoice-pdf");

<CommitTrail
  commits={commitsOf(branch)}
  branches={["main", "invoice-pdf", "tax-rates"]}
  branch={branch}
  onBranchChange={setBranch}
  defaultOpen="d7a90c4e11f8"
/>
```

#### Every merge open, scrolling, older commits

```tsx
<CommitTrail
  commits={commits}
  branch="main"
  defaultExpanded={["9b7e01c3aa52", "7c2d4be08f19"]}
  maxHeight={360}
  hasMore
  total={128}
/>
```

#### Loading, no commits and error

```tsx
<CommitTrail commits={[]} branch="main" loading />
<CommitTrail commits={[]} branch="release/3.2" />
<CommitTrail commits={[]} branch="main" error="Could not load the history of main." onRetry={reload} />
```

#### Narrow, long message and long branch

```tsx
<div style={{ width: 360 }}>
  <CommitTrail
    commits={[
      {
        id: "5e0a9c71d2b4",
        message: "Move the proration math out of `subscription-billing-calculations.ts` into its own module",
        author: { name: "Ines Okoro" },
        coAuthor: claude,
        kind: "refactor",
        files: 7,
        additions: 340,
        deletions: 296,
      },
      ...commits,
    ]}
    branch="feature/proration-module-extraction"
    defaultOpen="5e0a9c71d2b4"
  />
</div>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| commits (required) | `TrailCommit[]` |  | Commits of the branch, newest first; a merge carries the commits it brought in on `commits` |
| title | `React.ReactNode` |  | Header title; the current branch, or `labels.title` without branches |
| total | `number` |  | Count in the header; the landed commits of the list by default, set it with `hasMore` |
| branches | `string[]` |  | Branches to switch between; with two or more the title opens a menu |
| branch | `string` |  | Controlled current branch |
| defaultBranch | `string` |  | Current branch in uncontrolled mode, the first of `branches` by default |
| onBranchChange | `(branch: string) => void` |  | Called with the picked branch; swap `commits` on it |
| open | `string \| null` |  | Controlled id of the open commit, `null` for none; a merge folds through `expanded` and is never open |
| defaultOpen | `string \| null` |  | Id of the open commit in uncontrolled mode |
| onOpenChange | `(id: string \| null) => void` |  | Called with the id of the commit that opens, or `null` |
| expanded | `string[]` |  | Controlled ids of the merges that show their commits |
| defaultExpanded | `string[]` |  | Ids of the merges that show their commits in uncontrolled mode; all folded by default |
| onExpandedChange | `(ids: string[]) => void` |  | Called with the ids of the merges that show their commits |
| refs | `Record<string, string>` |  | More about the names in backticks, shown in their tooltip: `{ "queue.ts": "src/webhooks/queue.ts" }` |
| kinds | `Record<string, CommitKindMeta>` |  | Renames a kind or adds one with its colour: `{ feat: { label: "New" }, ui: { label: "UI", color: "pink" } }` |
| hasMore | `boolean` | `false` | Older commits exist: the trail runs on past the last one and fades |
| maxHeight | `number` |  | The list scrolls past this height in px |
| now | `SessionDate` |  | Reference time of the ages; the current time, refreshed every minute, by default |
| locale | `string` | `'en-US'` | Locale of the full dates in an open commit, `en-US` by default |
| formatTime | `(at: Date, now: Date) => string` |  | Formats the age on the right of a row instead of `now`, `4m`, `2h`, `3d` |
| loading | `boolean` | `false` | Shows placeholder rows while the commits load |
| error | `string` |  | Message shown instead of the commits when they could not be loaded |
| onRetry | `() => void` |  | Adds Retry to `error` |
| labels | `Partial<CommitTrailLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves to the branch switcher, then into the trail (one row is in the tab order), then to Copy hash in an open commit
- ↑ / ↓: Moves between commits, into an open merge's commits too
- Home / End: First or last commit
- Enter / Space: Opens or closes a commit; on a merge, folds its commits open or closed
- Esc: Closes the open commit, or folds the merge you are on and moves focus to it
- ↓ / Enter: On the branch switcher: opens the menu; ↑ ↓ move, Enter picks, Esc closes and returns to the switcher

### Accessibility

- The trail is a `section` named by its branch with an ordered list named "Commits – main"
- Every commit is a button with `aria-expanded` and `aria-controls` that reads the message, the tag, the author with the co-author, the kind and the age; the details are `inert` while closed
- A merge reads how many commits it brought in ("…, 3 commits"); its commits are a list of their own, `inert` while folded
- A commit that is still being written is not a button: it is a group named "Claude: Committing – Retry failed webhooks in queue.ts"
- A polite live region says when a commit lands – "Claude committed: Retry failed webhooks in queue.ts"
- The branch switcher is a menu button; the current branch is marked with `aria-current` and a check. Copy hash says "Copied" once it worked
- Every text keeps a contrast of at least 4.5:1 in both looks and schemes, the kind tags too; while a commit is open the other rows step back only by their markers, never by their text. Only the `·` between details is fainter, and it is hidden from screen readers
- Focus rings show for the keyboard only (`:focus-visible`); in forced colors the trail, the markers and the open row are drawn in system colours

### Motion

- Opening a commit or folding a merge unfolds the height (420ms on `--ae-ease`); the straight trail fades out while the branch line bends off and back in the same time, and the chevron turns (320ms)
- When a pending commit lands its marker pops in (220ms) and the check draws itself (320ms); the grey line under it turns to the trail colour (150ms)
- On first show and when a new commit arrives the rows rise in from 4px (220ms, 30ms apart, at most eight steps)
- While a commit is being written its marker ring turns – the one endless motion of the trail. "Committing" stays still and no light runs up the trail: affectUI does both, the kit keeps one moving element per area
- Reduced motion turns movement off: rows, checks and folds change at once and the ring stands still

### Responsive behavior

- Fills the width of its container; the layout follows the container, not the viewport
- One line per commit – 32px, a merged commit 28px in Default and 24px in Modern – so a landing commit or a changing age never moves another row; on touch screens rows are 40px and Copy hash has a 40px target
- A long message reads left to right and is cut once at its end; a name chip that no longer fits gives way to the … as a whole, and a chip longer than the line ends in its own …; the kind and the age keep their place. The full message is in the browser tooltip of its text, long branches end in …
- Below 400px of container width the release tag chip hides; the kind tags stay down to 220px. With `maxHeight` the list scrolls only up and down. Details wrap under the message
- Ages share one column as wide as "00m", so the tags line up; a bad date shows no age, other text (`"yesterday"`) shows as it is
- Right-to-left: the trail moves to the right edge and the branch line bends the other way

### Notes for AI

- Give every commit its hash as `id`; opening, folding and the landing announcement track it
- Keep messages short and in the imperative, with file and branch names in backticks – "Fix rounding in `proration.ts`"
- Give each commit a `kind` from its message (feat, fix, refactor, perf, docs, test, chore, release); rename or add kinds with `kinds`
- Mark agents with `agent: true` (and their `color`), put a person working with an agent in `author` and the agent in `coAuthor`
- Put the commits a merge brought in on the merge commit (`commits`), not in the main list
- A merge commit does not open: pressing it folds its commits (`expanded`), and `open` with a merge id is ignored – give the merge a short message and put the details on the commits it brought in
- A `pending` commit shows "Committing" instead of its kind until it lands
- For a live agent, add the commit with `pending: true` when it starts and drop `pending` with the real `at`, `files`, `additions` and `deletions` when the commit exists – from real events, not a timer
- Swap `commits` in `onBranchChange`; set `hasMore` and `total` when you show only the latest page
