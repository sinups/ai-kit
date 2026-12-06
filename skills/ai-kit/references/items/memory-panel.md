# MemoryPanel

Let the user read and edit the instruction files the agent loads as memory.

- Page: https://sinups.github.io/ai-kit/docs/memory-panel
- Group: Settings
- Import: `import { MemoryPanel } from "@sinups/ai-kit";`

### When to use

- A screen for the agent's memory files by scope – user, project, local and agent – with a Markdown preview
- Letting people edit memory in place – pass `onSave`
- Opening a file from a "Saved to memory" notice – control `selectedId`
- A memory card of remembered facts, as in a chat assistant, where people add, correct, pause and forget sentences – pass `facts`

### When not to use

- The notice in the transcript that something was saved – use `MemoryNotice`
- Only one file in your own layout – use `MemoryFileDetail`
- A summary of loaded memory files – use `StatusPanel` with `memoryFiles`

### Usage

```tsx
"use client";

import { useState } from "react";
import { MemoryPanel, type MemoryFile } from "@sinups/ai-kit";

export function Example({
  files,
  loading,
  error,
  reload,
  save,
  reveal,
}: {
  files: MemoryFile[];
  loading: boolean;
  error?: string;
  reload: () => void;
  save: (file: MemoryFile, content: string) => Promise<void>;
  reveal: (file: MemoryFile) => void;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  return (
    <MemoryPanel
      files={files}
      loading={loading}
      error={error}
      onRetry={reload}
      selectedId={selectedId}
      onSelectedIdChange={setSelectedId}
      onSave={save}
      onOpenLocation={reveal}
      style={{ height: 560 }}
    />
  );
}
```

### Notes

Let the user read and edit the instruction files the agent loads as memory. Files are grouped by scope in a fixed order: User, Project, Local and Agent (agent files show the agent name). The list is searchable by path, agent name and content. Selecting a file opens MemoryFileDetail with the rendered Markdown. From `breakpoint` (720px of panel width by default) the list and the file sit side by side, with a placeholder when nothing is selected; below it the file replaces the list and a back button returns. The panel fills its container, so give it a height. Edit appears only with `onSave`; a rejected save keeps the editor open with the message, and leaving a file with unsaved edits asks for confirmation. `onOpenLocation` and `onCreate` add Open location and New file actions. States: `loading` shows skeleton rows, `error` shows an alert with Retry (`onRetry`), an empty `files` list shows an empty state. `selectedId` can be controlled, for example to open the file named in a Saved to memory notice. Helpers: `sortMemoryFiles`, `matchesMemoryQuery`, `getMemoryFileName`, `formatMemoryUpdatedAt`. Facts mode: pass `facts` (an array of `MemoryFact`: `id`, `text`, optional `source`, `createdAt`, `category`, `paused`) instead of `files` and the panel lists remembered sentences, one per row, with "source · date" under each (`From chat · Sep 28`; the year shows only for other years). Facts are grouped under their `category` and, with two or more categories, filtered by tabs with counts (All, Preferences, Work…); with one category selected the list drops its group heading, since the tab already names it; a fact without a category goes under `labels.facts.otherCategory` when others have one. A paused fact shows its sentence in the muted text color, which keeps 4.5:1, and a Paused badge. Every callback adds one capability and returns an optional promise: `onAddFact(text)` shows a New memory row that opens an inline editor; `onEditFact(fact, text)` makes rows open the same editor with the sentence; `onForgetFact(fact)` adds Forget to the row menu; `onRestoreFact(fact, index)` adds a "Forgot … Undo" strip after a forget and gets the position the fact had in `facts`, so you can put it back in place; `onPauseFact(fact, paused)` adds Pause and Resume. The host owns `facts`: add, change, remove or restore the fact when the promise resolves. A rejection keeps the editor open and shows the message. `loading`, `error` with `onRetry` and an empty `facts` work as in files mode. Labels of this mode are in `labels.facts` (defaults in `DEFAULT_MEMORY_PANEL_FACTS_LABELS`). Helpers: `formatMemoryFactMeta`, `formatMemoryFactDate`, `getMemoryFactCategories`, `matchesMemoryFactQuery`.

### Examples

#### Wide

```tsx
<MemoryPanel
  files={files}
  selectedId={selectedId}
  onSelectedIdChange={setSelectedId}
  onSave={save}
  onOpenLocation={reveal}
  onCreate={createFile}
  style={{ height: 560 }}
/>
```

#### Narrow

```tsx
<div style={{ width: 360, height: 560 }}>
  <MemoryPanel files={files} onSave={save} onOpenLocation={reveal} style={{ height: "100%" }} />
</div>
```

#### Loading, error, empty

```tsx
<>
  <MemoryPanel files={[]} loading style={{ height: 300 }} />
  <MemoryPanel
    files={[]}
    error="Could not read ~/.agent/AGENTS.md: permission denied"
    onRetry={reload}
    onCreate={createFile}
    style={{ height: 300 }}
  />
  <MemoryPanel files={[]} onCreate={createFile} style={{ height: 300 }} />
</>
```

#### Facts: remembered sentences to add, edit, pause and forget

```tsx
import { useState } from 'react';
import { Badge, Divider, Group, Paper, Stack, Switch, Text } from '@mantine/core';
import { MemoryPanel, type MemoryFact } from '@sinups/ai-kit';

export function MemoryFacts({
  initialFacts,
  remember,
  update,
  forget,
  restore,
}: {
  initialFacts: MemoryFact[];
  remember: (text: string) => Promise<MemoryFact>;
  update: (fact: MemoryFact, text: string) => Promise<void>;
  forget: (fact: MemoryFact) => Promise<void>;
  restore: (fact: MemoryFact) => Promise<void>;
}) {
  const [facts, setFacts] = useState(initialFacts);
  const [enabled, setEnabled] = useState(true);
  return (
    <Paper variant="card" w={400} maw="100%">
      <Group justify="space-between" wrap="nowrap" p="md" pb="xs">
        <Group gap={8}>
          <Text component="h2" fw={500}>Memory</Text>
          <Badge variant="light" color="gray" size="sm" circle>{facts.length}</Badge>
        </Group>
        <Switch
          label="Use memory"
          labelPosition="left"
          checked={enabled}
          onChange={(event) => setEnabled(event.currentTarget.checked)}
        />
      </Group>
      <Divider />
      <MemoryPanel
        facts={facts}
        style={{ height: 420 }}
        onAddFact={async (text) => {
          const fact = await remember(text);
          setFacts((items) => [...items, fact]);
        }}
        onEditFact={async (fact, text) => {
          await update(fact, text);
          setFacts((items) => items.map((item) => (item.id === fact.id ? { ...item, text } : item)));
        }}
        onForgetFact={async (fact) => {
          await forget(fact);
          setFacts((items) => items.filter((item) => item.id !== fact.id));
        }}
        onRestoreFact={async (fact, index) => {
          await restore(fact);
          setFacts((items) => [...items.slice(0, index), fact, ...items.slice(index)]);
        }}
        onPauseFact={(fact, paused) =>
          setFacts((items) => items.map((item) => (item.id === fact.id ? { ...item, paused } : item)))
        }
      />
    </Paper>
  );
}
```

#### Memory card: a switch, scope tabs and a count

```tsx
import { useState } from 'react';
import { Badge, Box, Divider, Group, Paper, SegmentedControl, Stack, Switch, Text } from '@mantine/core';
import {
  MEMORY_SCOPE_LABELS,
  MEMORY_SCOPE_ORDER,
  MemoryPanel,
  type MemoryFile,
  type MemoryScope,
} from '@sinups/ai-kit';

export function MemoryCard({
  files,
  enabled,
  onEnabledChange,
  save,
}: {
  files: MemoryFile[];
  enabled: boolean;
  onEnabledChange: (enabled: boolean) => void;
  save: (file: MemoryFile, content: string) => Promise<void>;
}) {
  const [scope, setScope] = useState<'all' | MemoryScope>('all');
  const shown = scope === 'all' ? files : files.filter((file) => file.scope === scope);
  const count = (value: 'all' | MemoryScope) =>
    value === 'all' ? files.length : files.filter((file) => file.scope === value).length;
  return (
    <Paper variant="card" w={440} maw="100%">
      <Stack gap="sm" p="md">
        <Group justify="space-between" wrap="nowrap">
          <Group gap={8}>
            <Text component="h2" fw={500}>Memory</Text>
            <Badge variant="light" color="gray" size="sm" circle>{files.length}</Badge>
          </Group>
          <Switch
            label="Use memory"
            labelPosition="left"
            checked={enabled}
            onChange={(event) => onEnabledChange(event.currentTarget.checked)}
          />
        </Group>
        <SegmentedControl
          size="xs"
          value={scope}
          onChange={(value) => setScope(value as 'all' | MemoryScope)}
          data={[
            { value: 'all', label: `All ${count('all')}` },
            ...MEMORY_SCOPE_ORDER.map((value) => ({
              value,
              label: `${MEMORY_SCOPE_LABELS[value]} ${count(value)}`,
            })),
          ]}
        />
      </Stack>
      <Divider />
      <Box h={440}>
        <MemoryPanel files={shown} onSave={save} style={{ height: '100%' }} />
      </Box>
      <Divider />
      <Text size="xs" c="dimmed" px="md" py="sm">{files.length} files</Text>
    </Paper>
  );
}
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| files | `MemoryFile[]` | `NO_FILES` | Memory files of all scopes, `[]` by default; ignored when `facts` is set |
| facts | `MemoryFact[]` |  | Switches the panel to facts mode: remembered sentences with source and date, grouped and filtered by `category` |
| onAddFact | `(text: string) => void \| Promise<void>` |  | Facts mode: shows a New memory row; called with the trimmed text, a rejection keeps the editor open with the message |
| onEditFact | `(fact: MemoryFact, text: string) => void \| Promise<void>` |  | Facts mode: makes rows open an inline editor and adds Edit to the row menu |
| onForgetFact | `(fact: MemoryFact) => void \| Promise<void>` |  | Facts mode: adds Forget to the row menu; remove the fact from `facts` when it resolves |
| onRestoreFact | `(fact: MemoryFact, index: number) => void \| Promise<void>` |  | Facts mode: shows a "Forgot … Undo" strip after Forget; put the fact back into `facts` at `index`, its position before Forget |
| onPauseFact | `(fact: MemoryFact, paused: boolean) => void \| Promise<void>` |  | Facts mode: adds Pause and Resume to the row menu; set `paused` on the fact |
| loading | `boolean` |  | Shows skeleton rows in the list |
| error | `React.ReactNode` |  | Error message shown instead of the list |
| onRetry | `() => void` |  | Called by the retry button of the error alert |
| selectedId | `string \| null` |  | Selected file id, uncontrolled when omitted; set it to open a file, for example from a "Saved to memory" notice |
| onSelectedIdChange | `(id: string \| null) => void` |  | Called when the selected file changes |
| onSave | `(file: MemoryFile, content: string) => void \| Promise<void>` |  | Saves edited content, Edit is available only when set; a rejection keeps the editor open with the message |
| onOpenLocation | `(file: MemoryFile) => void` |  | Shows Open location for each file, for example to reveal it in the file manager or editor |
| onCreate | `() => void` |  | Shows a New file button |
| breakpoint | `number` |  | Component width in px from which list and detail sit side by side, `720` by default |
| listWidth | `number` | `340` | List pane width in px when wide, `340` by default |
| now | `number` |  | Current time used for relative update times, `Date.now()` by default |
| locale | `string` | `'en'` | Locale of relative update times, `en` by default |
| labels | `Partial<MemoryPanelLabels>` |  | Overrides of the default English labels of the panel |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element, give the panel a height |

### Keyboard

- Up / Down: Moves between files or facts
- Home / End: Jumps to the first or last row
- Enter / Space: Opens the focused file; in facts mode with `onEditFact`, opens the fact in the editor
- Ctrl / Enter: In the facts editor: saves (also ⌘ Enter)
- Esc: Closes the facts editor without saving, or the discard-changes confirmation

### Accessibility

- Files are a `listbox` labelled by `labels.list` and grouped by scope under labelled headings
- Each row's actions button names the file, such as "File actions: ~/.agent/AGENTS.md"
- Leaving the editor with unsaved changes asks for confirmation in a dialog
- Edit moves focus into the editor; Save and Cancel return it to Edit
- In facts mode the category tabs are a radio group named by `labels.facts.filter` (`Category`), each tab reads its name and count; the facts are a `listbox` labelled by `labels.facts.list` (`Memories`); each row menu is named by the fact, such as "Memory actions: Likes short answers"; the editor is a `Textarea` named `Memory` that takes focus when it opens; closing an edit returns focus to the edited row, closing a new memory returns it to New memory
- A paused fact shows a Paused badge in words, and its sentence takes the muted text color, which keeps 4.5:1 against the panel; the "Forgot … Undo" strip is a polite live region

### Motion

- No motion of its own; the confirmation, menus and the category tabs use Mantine and kit transitions, which switch instantly with `prefers-reduced-motion`

### Responsive behavior

- List and detail sit side by side from 720 px of the panel's width (`breakpoint`); below that they stack with a Back button
- Give the panel a height through `style` or its container – both panes scroll inside it
- In the Modern look New file is the raised create button of the other settings lists (New agent, Add server) and the detail pane uses the Modern `MemoryFileDetail` header
- In a card about 440 px wide the panel stays in one pane: the list, then the file with a Back button
- In facts mode the panel is one column at any width: the category tabs and the search stay pinned above the list, the list scrolls inside the given height, and New memory, the editor and the Undo strip stay pinned under it; a sentence wraps up to three lines, and the category tabs stay on one line, scroll sideways when they do not fit and fade at the edge that has more tabs behind it
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `facts` switches the panel to facts mode and `files` is then ignored. `MemoryFact` is `id`, `text`, optional `source` (the words before the date, such as `From chat` or `You added`), `createdAt` (ISO), `category` and `paused`
- Facts mode does not change `facts` itself: update your array when `onAddFact`, `onEditFact`, `onForgetFact`, `onRestoreFact` or `onPauseFact` resolves. A new fact from `onAddFact` needs its own `id` from your store
- Undo appears only with `onRestoreFact(fact, index)`; insert the fact back at `index` (`[...items.slice(0, index), fact, ...items.slice(index)]`), not at the end. The strip disappears on the next add, edit or forget
- Pass `now` so the year is hidden for dates of the current year in tests and screenshots
- In a memory card like affectUI, put a header with a count `Badge` and a "Use memory" `Switch` above the panel inside `Paper variant="card"` about 400 px wide and give the panel a height
- `files` is an array of `MemoryFile` (`id`, `scope`, `path`, `content`, optional `updatedAt`, `agentName`); one file holds many remembered facts as Markdown
- Edit appears only with `onSave`; a rejected promise keeps the editor open with the message
- New file and Open location appear only with `onCreate` and `onOpenLocation`
- Pass `now` in tests so relative update times don't change between runs
- The panel draws no card and no title. For a memory card like the main preview put it in `Paper variant="card"` about 440 px wide under your own header: a title with a `Badge` count, a `Switch` "Use memory" wired to your memory setting, and a `SegmentedControl` of scopes that filters `files` before you pass them; add a count line under a `Divider`
- The panel does not turn memory on or off: keep that setting in your app and stop loading or saving memory when it is off
- Give the panel a height (`style={{ height }}` or a sized container): the list scrolls inside it
- With a controlled `selectedId`, moving the selection away from the file being edited closes its editor without asking and drops the draft; opening that file again shows it read-only. Ask before you move the selection if the draft matters
