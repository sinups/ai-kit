import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from '@/app/data/units/types';

export const docs: UnitDocs = [
  {
    name: 'SessionList',
    blocks: [
      {
        type: 'code',
        title: 'Code',
        content: `import { SessionList } from "@sinups/ai-kit";

export function Example() {
  return (
    <SessionList
      sessions={sessions}
      selectedId={selectedId}
      onSelect={(session) => setSelectedId(session.id)}
      onRename={(session, title) => api.renameSession(session.id, title)}
      onPin={(session, pinned) => api.updateSession(session.id, { pinned })}
      onArchive={(session, archived) => api.updateSession(session.id, { archived })}
      onDelete={(session) => api.deleteSession(session.id)}
      onExport={(session) => setExporting(session)}
    />
  );
}`,
      },
      {
        type: 'usage',
        title: 'Usage',
        content:
          'History of past conversations for a sidebar or a history page. Pass every session, archived ones included: sessions are grouped by date (Pinned, Today, Yesterday, Previous 7 days, Previous 30 days, then by month) from `updatedAt`, searched with fuzzy matching over title, preview and tags, and filtered from a compact All / Pinned / Archived menu that shows the count of each. Rename (inline field), Pin, Export, Archive and Delete (with a confirmation dialog) appear in the row menu only when their callbacks are set. States: `loading` shows skeleton rows, `error` an alert with Retry when `onRetry` is set, no sessions the empty state, a search or filter with no match "No sessions found". A rename that rejects keeps the field open and focused with the error under it. `withSearch="on-demand"` replaces the field with a search button for narrow sidebars; `toolbar` adds your controls (for example New chat) next to the search. The list is a body, not a card: put it in a sidebar, a `MasterDetail` or your own `Paper`. In the Modern look the rows, date eyebrows and hover come from `EntityList`; the pin glyph is hidden inside the Pinned group, where the group label already says it, and stays in search results.',
      },
      {
        type: 'example',
        title: 'Sidebar',
        previewId: 'SessionList/basic',
        code: `<SessionList sessions={sessions} selectedId={selectedId} onSelect={select} onRename={rename} onPin={pin} onArchive={archive} onDelete={remove} />`,
      },
      {
        type: 'example',
        title: 'Loading, error and empty',
        previewId: 'SessionList/states',
        code: `<>
  <SessionList sessions={[]} loading />
  <SessionList sessions={[]} error="Could not load the history" onRetry={reload} />
  <SessionList sessions={[]} />
</>`,
      },
      {
        type: 'example',
        title: 'Search on demand',
        previewId: 'SessionList/on-demand',
        code: `<SessionList sessions={sessions} withSearch="on-demand" selectedId={selectedId} onSelect={select} onPin={pin} />`,
      },
      {
        type: 'example',
        title: 'History page',
        previewId: 'SessionList/history',
        code: `<>
  <MasterDetail
    list={<SessionList sessions={sessions} selectedId={selectedId} onSelect={select} onExport={setExporting} />}
    detail={selected ? <SessionPreview session={selected} messages={messages} onResume={resume} onExport={setExporting} /> : null}
    onBack={clearSelection}
  />
  <ExportDialog opened={exporting !== null} onClose={closeExport} title={exporting?.title} messages={messages} />
</>`,
      },
      {
        type: 'example',
        title: 'History in a narrow widget',
        previewId: 'SessionList/history-narrow',
        code: `<div style={{ width: 360, height: 600 }}>
  <MasterDetail list={sessionList} detail={sessionPreview} onBack={clearSelection} />
</div>`,
      },
    ],
  },
  {
    name: 'SessionPreview',
    blocks: [
      {
        type: 'code',
        title: 'Code',
        content: `import { SessionPreview } from "@sinups/ai-kit";

export function Example() {
  return (
    <SessionPreview
      session={session}
      messages={messages}
      loading={isLoading}
      error={loadError}
      onRetry={reload}
      onResume={(session) => openChat(session.id)}
      onExport={(session) => setExporting(session)}
    />
  );
}`,
      },
      {
        type: 'usage',
        title: 'Usage',
        content:
          'The detail pane of a past session before it is resumed: a title, a line of stats (relative time, message count, and `branch`, `tokenCount`, `cost`, `model` when set) and the first `maxMessages` messages (6 by default) with a "N more messages" line for the rest. Resume (the one filled button) and Export appear only when `onResume` and `onExport` are set. States: `loading` replaces the messages with skeletons, `error` with an alert that has Retry when `onRetry` is set. It is a body without its own card. In a pane narrower than 26rem the buttons move under the title instead of squeezing it. In the Modern look the padding grows to 16px and the stats lose their icons and are separated by a faint middle dot (the dot ends a stat, so a wrapped line never starts with one, and the model chip is preceded by one too), with aligned digits.',
      },
      {
        type: 'example',
        title: 'Conversation',
        previewId: 'SessionPreview/basic',
        code: `<SessionPreview session={session} messages={messages} onResume={resume} onExport={exportSession} />`,
      },
      {
        type: 'example',
        title: 'Loading and error',
        previewId: 'SessionPreview/states',
        code: `<>
  <SessionPreview session={session} loading onResume={resume} />
  <SessionPreview session={session} error="Could not load the conversation" onRetry={reload} onResume={resume} />
</>`,
      },
      {
        type: 'example',
        title: 'Narrow pane',
        previewId: 'SessionPreview/narrow',
        code: `<div style={{ width: 360 }}>
  <SessionPreview session={session} messages={messages} maxMessages={2} onResume={resume} onExport={exportSession} />
</div>`,
      },
    ],
  },
  {
    name: 'ExportDialog',
    blocks: [
      {
        type: 'code',
        title: 'Code',
        content: `import { ExportDialog } from "@sinups/ai-kit";

export function Example() {
  return (
    <ExportDialog
      opened={opened}
      onClose={close}
      title="Add retry to token refresh"
      messages={messages}
      defaultFormat="markdown"
    />
  );
}`,
      },
      {
        type: 'usage',
        title: 'Usage',
        content:
          'Export a conversation as Markdown, JSON or plain text. The person picks the format and whether tool calls, thinking and timestamps go in, reads a live preview and copies or downloads the result. Download saves through a temporary link unless `onDownload` is passed; the file name comes from `title` and the format. Choices start from `defaultFormat` and `defaultOptions` each time the dialog opens. The preview is a labelled region that takes focus, so it scrolls with the keyboard. Below 36em the dialog is full screen. In the Modern look the preview label is a small uppercase eyebrow and the preview sits in a well with a hairline edge; the modal, the format pills and the buttons come from the kit theme. The pure `exportConversation` helper builds the same text on a server.',
      },
      {
        type: 'example',
        title: 'Export dialog',
        previewId: 'ExportDialog/basic',
        code: `<ExportDialog
  opened={opened}
  onClose={close}
  messages={messages}
  title="Add retry to token refresh"
  onDownload={(filename, content, mimeType) => saveFile(filename, content, mimeType)}
/>`,
      },
    ],
  },
  {
    name: 'TaskElapsed',
    blocks: [
      {
        type: 'code',
        title: 'Code',
        content: `import { Group, Text } from "@mantine/core";
import { TaskElapsed, TaskKindIcon, type BackgroundTask } from "@sinups/ai-kit";

export function TaskRow({ task }: { task: BackgroundTask }) {
  return (
    <Group gap="sm" wrap="nowrap">
      <TaskKindIcon kind={task.kind} size="sm" />
      <Text size="sm" flex={1}>{task.title}</Text>
      <Text size="xs" c="dimmed" style={{ fontVariantNumeric: "tabular-nums" }}>
        <TaskElapsed task={task} />
      </Text>
    </Group>
  );
}`,
      },
      {
        type: 'usage',
        title: 'Usage',
        content:
          'Small pieces of task metadata for your own task rows. TaskElapsed prints the time between `startedAt` and `endedAt`, for example `1m 26s`. States: a `running` task without `endedAt` ticks every second and carries `data-live`; a task with `endedAt` shows the final time; a task under one second shows `0s`; a task without `startedAt` (queued) renders nothing. It is a bare `span`: wrap it in `Text` for size and color, and give the wrapper `font-variant-numeric: tabular-nums` so the digits do not shift while it ticks. Always set `endedAt` when a task finishes. TaskKindIcon shows the icon of a task kind (`shell`, `agent`, `remote`, `workflow`) in a small ThemeIcon, `size` is a Mantine size, `md` by default. TaskList, TaskDetail and AgentTree use both; the helpers are `getTaskElapsedMs`, `toTimestamp` and `useNow`.',
      },
      {
        type: 'example',
        title: 'Running, finished and queued',
        previewId: 'TaskElapsed/basic',
        code: `<Group gap="sm" wrap="nowrap">
  <TaskKindIcon kind="shell" size="sm" />
  <Text size="sm" flex={1}>yarn test --watch</Text>
  <Text size="xs" c="dimmed" style={{ fontVariantNumeric: "tabular-nums" }}>
    <TaskElapsed task={{ status: "running", startedAt }} />
  </Text>
</Group>`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  SessionList: {
    keyboard: [
      { keys: ['Down'], action: 'In the search field: moves to the current session in the list' },
      { keys: ['Up', 'Down'], action: 'Moves between sessions' },
      { keys: ['Home', 'End'], action: 'Jumps to the first or last session' },
      { keys: ['Enter', 'Space'], action: 'Opens the focused session' },
      {
        keys: ['Esc'],
        action:
          'In the search field: clears the query; in the on-demand search: clears and closes it and returns focus to the Search button; while renaming: cancels',
      },
      { keys: ['Enter'], action: 'While renaming: saves the new title' },
    ],
    accessibility: [
      'Sessions are a `listbox` with `aria-selected` on the open session; date groups are `role="group"` labelled by their heading',
      'The filter button\'s label includes the current filter, such as "Filter sessions: Pinned", and the active option has `aria-current`',
      'A pinned session has a pin glyph with an `aria-label`; in the Modern look the glyph is hidden inside the Pinned group, whose label already says it',
      'The rename field has its own label; while it saves it is read-only with `aria-busy`, so focus stays in it and a rejection shows the error next to the focused field',
      'Closing the on-demand search returns focus to the Search button instead of dropping it',
      'Deleting asks for confirmation in a dialog',
    ],
    motion: [
      'The row actions button shows on hover (mouse only) or focus: at once in the Default look, faded in over 160ms on `--ae-ease` in the Modern look (`--ae-session-list-actions-duration`); with `prefers-reduced-motion` it appears at once in both',
      'Relative times refresh once a minute while `now` is not passed',
    ],
    responsive: [
      'Titles and previews are cut to one line; the actions button is always visible on touch screens, and the on-demand Search and Close search buttons grow to 40px on a touch pointer',
      '`withSearch="on-demand"` keeps a narrow sidebar to one header row with a search icon',
      'Colors, radius and density follow the nearest `AiKitProvider`, in light and dark',
    ],
    notesForAi: [
      'Pass every session, archived ones included; the filter decides what shows, and `archived` sessions appear only under Archived',
      '`updatedAt` drives the date groups and the relative time; it accepts a `Date`, an ISO string or a timestamp',
      'Each action appears only when its handler is passed: `onPin`, `onRename`, `onExport`, `onArchive`, `onDelete`',
      'Return a promise from `onRename` and `onDelete`: a rejection keeps the rename field open with the message, or the delete dialog open with it',
      'Keep `selectedId` in sync with the open conversation so the right row is highlighted',
      'The list draws no card; place it inside the host surface (sidebar, `MasterDetail`, `Paper`)',
      'Search and the filter appear only once `sessions` has items; while it is empty or loading only the `toolbar` you pass stays above the list',
    ],
  },
  SessionPreview: {
    whenNotToUse: [
      'Continuing the conversation itself – render it in `AgentChat`',
      'Choosing an export format and downloading – use `ExportDialog`',
      'A list of sessions – use `SessionList`',
    ],
    accessibility: [
      'The title is a heading; the stats are plain text and read without their icons, and the Modern middle dot between them is silent for screen readers',
      'While loading, the skeleton container has `aria-busy`; an error is an `Alert` with a Retry button',
      'Messages render through `MessageList`, so they keep the same structure as the live chat',
    ],
    motion: ['No motion of its own; the skeleton pulse stops with `prefers-reduced-motion`'],
    responsive: [
      'Below 26rem of its own width the Resume and Export buttons move under the title, which keeps the full width',
      'Stats wrap onto more lines in a narrow pane; in the Modern look the wrapped lines sit 2px apart (`--ae-session-preview-meta-row-gap`)',
      'Colors, radius and density follow the nearest `AiKitProvider`, in light and dark',
    ],
    notesForAi: [
      '`session` is the same `SessionSummary` you pass to `SessionList`; load `messages` separately when a session is selected',
      'Only the first `maxMessages` messages render (negative values count as 0), with a "N more messages" line for the rest',
      'Resume and Export buttons appear only when `onResume` and `onExport` are passed',
      'Optional fields – `branch`, `tokenCount`, `cost`, `model` – are shown only when set',
      'Pass `now` in tests and screenshots so the relative time is stable',
    ],
  },
  ExportDialog: {
    keyboard: [
      {
        keys: ['Left', 'Right'],
        action: 'In the format control: switches between Markdown, JSON and plain text',
      },
      { keys: ['Space'], action: 'On an option switch: turns it on or off' },
      {
        keys: ['Tab'],
        action: 'Reaches the preview; arrow keys and Page Up / Page Down then scroll it',
      },
      { keys: ['Esc'], action: 'Closes the dialog' },
    ],
    accessibility: [
      'A Mantine `Modal` with focus trapped inside and the title as its accessible name',
      'The format control is labelled by `labels.format`; the preview is a focusable `region` labelled by `labels.preview`',
      'The Copy button changes its text to "Copied" after copying, not only its icon',
    ],
    responsive: [
      'Below 36em the dialog opens full screen; in the Modern look Copy and Download then share the button row equally (`--ae-export-dialog-narrow-action-flex`), in the Default look they stay at the right',
      'The preview keeps `previewHeight` (320 by default) and scrolls inside',
    ],
  },
  TaskElapsed: {
    accessibility: [
      'Plain text in a `span`, so it reads as part of the surrounding label',
      "A running timer carries `data-live`; it is not a live region, so screen readers don't announce every second",
    ],
    responsive: [
      'Inline text that takes the font of its parent; give the parent `font-variant-numeric: tabular-nums` so the digits do not shift while it ticks',
    ],
    notesForAi: [
      'Pass an object with `status`, `startedAt` and optional `endedAt`; timestamps are numbers or `Date`s',
      'It ticks only while `status` is `running` and `endedAt` is unset – always set `endedAt` when the task finishes, a finished task without it is measured to the current time on every render',
      'Renders nothing when `startedAt` is missing',
      'Use the interface font with tabular digits, not a monospace font',
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: 'SessionList',
      description:
        'Modern look: the pin glyph is hidden inside the Pinned group, where the group label already says it, and takes the idle icon color; the row actions fade in over 160ms on `--ae-ease`. In both looks: a rename keeps focus in the field while it saves and after a rejection (the field is read-only with `aria-busy` instead of disabled); closing the on-demand search returns focus to the Search button; Down in the search field moves into the list and Esc clears the query; the row actions appear on hover only with a mouse; on a touch pointer the on-demand Search and Close search buttons are 40px',
    },
    {
      name: 'SessionList',
      description:
        'Default change: Settings coherence: search and the filter are hidden while `sessions` is empty or loading, as in `McpServerList`, `SkillCatalog` and `AgentList`, instead of a search field and an `All 0` filter over nothing; a `toolbar` you pass stays',
    },
    {
      name: 'SessionPreview',
      description:
        'Modern look: 16px padding, stats separated by a faint middle dot at the end of each stat (a wrapped line does not start with a dot, screen readers skip the dot) without icons, tabular digits, wrapped stat lines 2px apart. In both looks: below 26rem the buttons move under the title instead of squeezing it to a narrow column; a negative `maxMessages` renders no messages instead of all but the last',
    },
    {
      name: 'ExportDialog',
      description:
        'Modern look: the Preview label is an uppercase eyebrow and the preview sits in an 8px well with a hairline edge; on a full-screen narrow dialog Copy and Download share the row. In both looks: the scrolling preview is a focusable labelled region, so it can be reached and scrolled with the keyboard',
    },
  ],
  components: ['SessionList', 'SessionPreview', 'ExportDialog'],
};

export const heights: UnitHeights = {
  'SessionList/states': 'calc(380px + clamp(0px, calc((768px - 100vw) * 1000), 288px))',
  'SessionList/on-demand': '620px',
  'session-preview': '700px',
  'SessionPreview/basic': '700px',
  'SessionPreview/states': '620px',
  'SessionPreview/narrow': '720px',
};
