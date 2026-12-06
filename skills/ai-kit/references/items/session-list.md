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

History of past conversations for a sidebar or a history page. Pass every session, archived ones included: sessions are grouped by date (Pinned, Today, Yesterday, Previous 7 days, Previous 30 days, then by month) from `updatedAt`, searched with fuzzy matching over title, preview and tags, and filtered from a compact All / Pinned / Archived menu that shows the count of each. Rename (inline field), Pin, Export, Archive and Delete (with a confirmation dialog) appear in the row menu only when their callbacks are set. States: `loading` shows skeleton rows, `error` an alert with Retry when `onRetry` is set, no sessions the empty state, a search or filter with no match "No sessions found". A rename that rejects keeps the field open and focused with the error under it. `withSearch="on-demand"` replaces the field with a search button for narrow sidebars; `toolbar` adds your controls (for example New chat) next to the search. The list is a body, not a card: put it in a sidebar, a `MasterDetail` or your own `Paper`. In the Modern look the rows, date eyebrows and hover come from `EntityList`; the pin glyph is hidden inside the Pinned group, where the group label already says it, and stays in search results.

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

#### Search on demand

```tsx
<SessionList sessions={sessions} withSearch="on-demand" selectedId={selectedId} onSelect={select} onPin={pin} />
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

- Down: In the search field: moves to the current session in the list
- Up / Down: Moves between sessions
- Home / End: Jumps to the first or last session
- Enter / Space: Opens the focused session
- Esc: In the search field: clears the query; in the on-demand search: clears and closes it and returns focus to the Search button; while renaming: cancels
- Enter: While renaming: saves the new title

### Accessibility

- Sessions are a `listbox` with `aria-selected` on the open session; date groups are `role="group"` labelled by their heading
- The filter button's label includes the current filter, such as "Filter sessions: Pinned", and the active option has `aria-current`
- A pinned session has a pin glyph with an `aria-label`; in the Modern look the glyph is hidden inside the Pinned group, whose label already says it
- The rename field has its own label; while it saves it is read-only with `aria-busy`, so focus stays in it and a rejection shows the error next to the focused field
- Closing the on-demand search returns focus to the Search button instead of dropping it
- Deleting asks for confirmation in a dialog

### Motion

- The row actions button shows on hover (mouse only) or focus: at once in the Default look, faded in over 160ms on `--ae-ease` in the Modern look (`--ae-session-list-actions-duration`); with `prefers-reduced-motion` it appears at once in both
- Relative times refresh once a minute while `now` is not passed

### Responsive behavior

- Titles and previews are cut to one line; the actions button is always visible on touch screens, and the on-demand Search and Close search buttons grow to 40px on a touch pointer
- `withSearch="on-demand"` keeps a narrow sidebar to one header row with a search icon
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Pass every session, archived ones included; the filter decides what shows, and `archived` sessions appear only under Archived
- `updatedAt` drives the date groups and the relative time; it accepts a `Date`, an ISO string or a timestamp
- Each action appears only when its handler is passed: `onPin`, `onRename`, `onExport`, `onArchive`, `onDelete`
- Return a promise from `onRename` and `onDelete`: a rejection keeps the rename field open with the message, or the delete dialog open with it
- Keep `selectedId` in sync with the open conversation so the right row is highlighted
- The list draws no card; place it inside the host surface (sidebar, `MasterDetail`, `Paper`)
- Search and the filter appear only once `sessions` has items; while it is empty or loading only the `toolbar` you pass stays above the list
