# PromptHistorySearch

A fuzzy search dialog over prompts the user already sent.

- Page: https://sinups.github.io/ai-kit/docs/prompt-history-search
- Group: Input
- Import: `import { PromptHistorySearch } from "@sinups/ai-kit";`

### When to use

- Finding a prompt sent earlier by typing part of it
- A history search opened from your own hotkey or menu, outside `InputBar`

### When not to use

- Inside `InputBar` – pass `history` and it opens this dialog on `historySearchHotkey`
- Searching the messages of the open chat – use `TranscriptSearch`
- Running app commands – use `CommandPalette`

### Usage

```tsx
"use client";

import { useState } from "react";
import { Button } from "@mantine/core";
import { PromptHistorySearch } from "@sinups/ai-kit";

export function Example({ history, setDraft }: { history: string[]; setDraft: (value: string) => void }) {
  const [opened, setOpened] = useState(false);

  return (
    <>
      <Button variant="default" onClick={() => setOpened(true)}>
        Search prompts
      </Button>
      <PromptHistorySearch
        opened={opened}
        onClose={() => setOpened(false)}
        history={history}
        onSelect={setDraft}
      />
    </>
  );
}
```

### Notes

A fuzzy search dialog over prompts the user already sent. Pass `history` oldest first; the dialog lists unique prompts newest first, skips empty ones, shows the first line of each (cut at 160 characters) and marks multi-line prompts with a line count. Typing filters by the whole prompt, not only the first line, and highlights matched characters. Picking a prompt calls `onSelect` with the full text and closes the dialog. With no history the list says `labels.noHistory`; a query without matches says `labels.empty`. The dialog is named by `labels.title`. It is built on CommandPalette, so it looks like it in both looks and goes full screen on phones; `modalProps` reaches the Mantine `Modal`. InputBar already includes it: pass `history` to InputBar and Mod+R opens this dialog, while ArrowUp and ArrowDown browse history inline. Use `historySearchHotkey` to change or disable the hotkey, or `onHistorySearch` to open your own dialog. Related helpers for custom composers: `navigatePromptHistory`, `canBrowseOlder`, `canBrowseNewer`, `getSearchablePrompts`.

### Examples

#### Dialog

```tsx
<PromptHistorySearch
  opened={opened}
  onClose={close}
  history={history}
  onSelect={setDraft}
/>
```

#### No history yet

```tsx
<PromptHistorySearch
  opened={opened}
  onClose={close}
  history={[]}
  onSelect={setDraft}
  labels={{ noHistory: "No prompts sent yet" }}
/>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| opened (required) | `boolean` |  | Whether the dialog is open |
| onClose (required) | `() => void` |  | Called on Escape, outside click and after a prompt is picked |
| history (required) | `string[]` |  | Previously sent prompts, oldest first |
| onSelect (required) | `(prompt: string) => void` |  | Called with the picked prompt |
| labels | `Partial<PromptHistorySearchLabels>` |  | Overrides of the default English labels |
| modalProps | `CommandPaletteModalProps` |  | Props passed to the Mantine `Modal` of the dialog, for example `withinPortal` or `fullScreen` |

### Keyboard

- ArrowUp / ArrowDown: Moves through the matching prompts
- Enter: Picks the highlighted prompt and closes the dialog
- Escape: Closes the dialog

### Accessibility

- The dialog is named by `labels.title` (`Prompt history`)
- The search field is a `combobox` with `aria-activedescendant` pointing at the highlighted option
- Results are a `listbox` labeled by `labels.results`; matched characters are marked
- Multi-line prompts say how many lines they have in their description

### Motion

- Opens with the Mantine modal transition; the kit theme turns it off under `prefers-reduced-motion`

### Responsive behavior

- Full screen below 36em; long first lines are cut at 160 characters
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `history` is oldest first, like in `InputBar`; the dialog lists it newest first and drops duplicates and empty prompts
- `onSelect` gets the full prompt text; put it into the composer and move the caret to the end
- Translate all labels together: `search`, `results`, `empty`, `noHistory`, `title`, `close` and `lines` (keep `{lines}` in it)
