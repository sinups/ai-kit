# ExportDialog

ExportDialog exports a conversation as Markdown, JSON or text with options for tool calls, thinking and timestamps, a live preview, copy and download.

- Page: https://sinups.github.io/ai-kit/docs/export-dialog
- Group: Sessions & tasks
- Import: `import { ExportDialog } from "@sinups/ai-kit";`

### When to use

- Saving a conversation as Markdown, JSON or plain text with a live preview
- Letting people choose whether tool calls, thinking and timestamps go into the export

### When not to use

- Copying a single message – use `MessageActions`
- Browsing past sessions – use `SessionList` and `SessionPreview`

### Usage

```tsx
import { ExportDialog } from "@sinups/ai-kit";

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
}
```

### Notes

Export a conversation as Markdown, JSON or plain text. The person picks the format and whether tool calls, thinking and timestamps go in, reads a live preview and copies or downloads the result. Download saves through a temporary link unless `onDownload` is passed; the file name comes from `title` and the format. Choices start from `defaultFormat` and `defaultOptions` each time the dialog opens. The preview is a labelled region that takes focus, so it scrolls with the keyboard. Below 36em the dialog is full screen. In the Modern look the preview label is a small uppercase eyebrow and the preview sits in a well with a hairline edge; the modal, the format pills and the buttons come from the kit theme. The pure `exportConversation` helper builds the same text on a server.

### Examples

#### Export dialog

```tsx
<ExportDialog
  opened={opened}
  onClose={close}
  messages={messages}
  title="Add retry to token refresh"
  onDownload={(filename, content, mimeType) => saveFile(filename, content, mimeType)}
/>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| opened (required) | `boolean` |  | Whether the dialog is open |
| onClose (required) | `() => void` |  | Called when the dialog closes |
| messages (required) | `ChatMessage[]` |  | Conversation to export |
| title | `string` |  | Conversation title, written at the top of the export and used for the file name |
| defaultFormat | `ExportFormat` | `'markdown'` | Format selected when the dialog opens, `markdown` by default |
| defaultOptions | `Partial<ExportToggles>` |  | Options selected when the dialog opens, tool calls and timestamps on, thinking off by default |
| onDownload | `(filename: string, content: string, mimeType: string) => void` | `downloadFile` | Saves the file, downloads it through a temporary link by default |
| previewHeight | `number` | `320` | Maximum height of the preview, `320` by default |
| labels | `Partial<ExportDialogLabels>` |  | Overrides of the default English labels |

### Keyboard

- Left / Right: In the format control: switches between Markdown, JSON and plain text
- Space: On an option switch: turns it on or off
- Tab: Reaches the preview; arrow keys and Page Up / Page Down then scroll it
- Esc: Closes the dialog

### Accessibility

- A Mantine `Modal` with focus trapped inside and the title as its accessible name
- The format control is labelled by `labels.format`; the preview is a focusable `region` labelled by `labels.preview`
- The Copy button changes its text to "Copied" after copying, not only its icon

### Motion

- The modal opens with Mantine's transition; with `prefers-reduced-motion` it appears instantly

### Responsive behavior

- Below 36em the dialog opens full screen; in the Modern look Copy and Download then share the button row equally (`--ae-export-dialog-narrow-action-flex`), in the Default look they stay at the right
- The preview keeps `previewHeight` (320 by default) and scrolls inside

### Notes for AI

- Pass the conversation as `messages` in the same shape as `AgentChat`; the export is built in the browser
- `title` goes at the top of the file and into the file name
- By default Download saves through a temporary link; pass `onDownload` to save through your own API or a desktop shell
- Choices reset each time the dialog opens; set starting values with `defaultFormat` and `defaultOptions`
