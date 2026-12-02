# SessionList

SessionList shows past agent conversations grouped by date with fuzzy search, pinned and archived filters, and rename, pin, archive, delete and export actions.

- Page: https://sinups.github.io/ai-kit/docs/session-list
- Group: Sessions & tasks
- Import: `import { SessionList } from "@sinups/ai-kit";`

### When to use

- A history sidebar of past conversations grouped by date, with search and per-session actions
- Letting people pin, rename, export, archive or delete sessions in place

### When not to use

- Showing the content of one session before resuming it – use `SessionPreview` next to the list
- Searching inside the current conversation – use `TranscriptSearch`
- A generic list of other records – use `EntityList`

### Usage

```tsx
import { SessionList } from "@sinups/ai-kit";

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
}
```

### Notes

List past conversations for a history sidebar or page. Sessions are grouped by date (Pinned, Today, Yesterday, Previous 7 days, Previous 30 days, then by month), searched with fuzzy matching, and filtered into all, pinned or archived from a compact menu button in the header that shows the count. Rename, Pin, Archive, Delete (with confirmation) and Export actions appear only when their callbacks are set. Handles loading, error and empty states. Combine it with `SessionPreview` and `ExportDialog` inside `MasterDetail` for a full history page.

### Examples

#### Sidebar

```tsx
<SessionList sessions={sessions} selectedId={selectedId} onSelect={select} onRename={rename} onPin={pin} onArchive={archive} onDelete={remove} />
```

#### Loading, error and empty

```tsx
<>
  <SessionList sessions={[]} loading />
  <SessionList sessions={[]} error="Could not load the history" onRetry={reload} />
  <SessionList sessions={[]} />
</>
```

#### History page

```tsx
<>
  <MasterDetail
    list={<SessionList sessions={sessions} selectedId={selectedId} onSelect={select} onExport={setExporting} />}
    detail={selected ? <SessionPreview session={selected} messages={messages} onResume={resume} onExport={setExporting} /> : null}
    onBack={clearSelection}
  />
  <ExportDialog opened={exporting !== null} onClose={closeExport} title={exporting?.title} messages={messages} />
</>
```

#### History in a narrow widget

```tsx
<div style={{ width: 360, height: 600 }}>
  <MasterDetail list={sessionList} detail={sessionPreview} onBack={clearSelection} />
</div>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| sessions (required) | `SessionSummary[]` |  | Sessions to list, archived ones included |
| loading | `boolean` |  | Shows skeleton rows |
| error | `React.ReactNode` |  | Error message shown instead of the list |
| onRetry | `() => void` |  | Called by the retry button of the error alert |
| selectedId | `string \| null` |  | Id of the selected session |
| onSelect | `(session: SessionSummary) => void` |  | Called when a session is clicked or chosen with Enter |
| onRename | `(session: SessionSummary, title: string) => Promise<void> \| void` |  | Saves a new title, the Rename action is shown only when set |
| onPin | `(session: SessionSummary, pinned: boolean) => void` |  | Pins or unpins a session, the Pin action is shown only when set |
| onArchive | `(session: SessionSummary, archived: boolean) => void` |  | Archives or restores a session, the Archive action is shown only when set |
| onDelete | `(session: SessionSummary) => Promise<void> \| void` |  | Deletes a session after confirmation, the Delete action is shown only when set |
| onExport | `(session: SessionSummary) => void` |  | Opens the export flow for a session, the Export action is shown only when set |
| filter | `SessionFilter` |  | Selected filter, uncontrolled with `all` by default |
| onFilterChange | `(filter: SessionFilter) => void` |  | Called when the filter changes |
| toolbar | `React.ReactNode` |  | Content rendered next to the search input, for example a new chat button |
| withSearch | `boolean \| 'on-demand'` | `true` | Search field: `true` shows it above the list, `on-demand` shows a search button that opens a borderless field, `true` by default |
| withFilter | `boolean` | `true` | Shows the compact All / Pinned / Archived filter, `true` by default |
| now | `Date` |  | Reference time for date groups and relative times, the current time by default |
| locale | `string` | `'en'` | Locale of relative times and month names, `en` by default |
| labels | `Partial<SessionListLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Up / Down: Moves between sessions
- Home / End: Jumps to the first or last session
- Enter / Space: Opens the focused session
- Enter: While renaming: saves the new title
- Esc: While renaming: cancels; in the on-demand search: clears and closes it

### Accessibility

- Sessions are a `listbox` with `aria-selected` on the open session; date groups are `role="group"` labelled by their heading
- The filter button's label includes the current filter, such as "Filter sessions: Pinned", and the active option has `aria-current`
- A pinned session has a pin icon with an `aria-label`, so pinning isn't shown by position alone
- The rename field has its own label, and deleting asks for confirmation in a dialog

### Motion

- The row actions button fades in over 120 ms on hover or focus; this fade is not turned off by `prefers-reduced-motion`
- Relative times refresh once a minute while `now` is not passed

### Responsive behavior

- Titles and previews are cut to one line; the actions button is always visible on touch screens
- `withSearch="on-demand"` keeps a narrow sidebar to one header row with a search icon
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Pass every session, archived ones included; the filter decides what shows, and `archived` sessions appear only under Archived
- `updatedAt` drives the date groups and the relative time; it accepts a `Date`, an ISO string or a timestamp
- Each action appears only when its handler is passed: `onPin`, `onRename`, `onExport`, `onArchive`, `onDelete`
- Keep `selectedId` in sync with the open conversation so the right row is highlighted
