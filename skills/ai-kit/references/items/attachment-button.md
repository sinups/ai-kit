# AttachmentButton

AttachmentButton opens the file picker for the agent composer and emits selected files ready to send with a message.

- Page: https://sinups.github.io/ai-kit/docs/attachment-button
- Group: Input
- Import: `import { AttachmentButton } from "@sinups/ai-kit";`

### When to use

- Your own toolbar that needs the same attach button as `InputBar`
- Opening the file dialog from `useFileIntake().open`

### When not to use

- Inside `InputBar` – pass `onAttach` and it renders this button
- Dropping files onto the chat – use `ChatDropZone`

### Usage

```tsx
import { AttachmentButton } from "@sinups/ai-kit";

export function Example() {
  return <AttachmentButton onClick={() => {}} />;
}
```

### Notes

Render the round plus attachment trigger used by InputBar. Use onClick to open your picker action.

### Examples

#### Default

```tsx
<AttachmentButton onClick={() => {}} />
```

#### Paperclip icon

```tsx
<AttachmentButton onClick={() => {}} icon="paperclip" />
```

#### Without handler

```tsx
<AttachmentButton />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| onClick | `() => void` |  | Called on click; open the file picker here |
| icon | `AttachmentButtonIcon \| React.ReactNode` | `'plus'` | Icon to render inside the button. - `'plus'` (default): a `+` glyph, matches the generic "add something" affordance. - `'paperclip'`: a paperclip glyph, matches the more literal "attach file" affordance. - Any ReactNode fully overrides the icon; built-in sizing and color apply only to presets. |
| labels | `Partial<AttachmentButtonLabels>` |  | Overrides of the default English labels |
| disabled | `boolean` |  | Turns the button off, for example while the composer is disabled |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Enter / Space: Calls `onClick`

### Accessibility

- A real button labeled by `labels.attach`, `Attach` by default
- The icon carries no text, so translate `labels.attach` with the rest of the UI
- `disabled` turns it off and takes it out of the Tab order

### Motion

- Hover fades the background over 150 ms; in the Modern look pressing scales it to 97 % over 120 ms on `--ae-ease`, which stops with `prefers-reduced-motion`

### Responsive behavior

- Round in Default, a rounded square of the field radius in the Modern look, at the control height of the kit
- On touch screens it answers in a 40 px area while keeping its size
- Colors follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `icon` takes `'plus'`, `'paperclip'` or any node; a custom node gets no built-in size or color
- The button does not open a file dialog itself – connect `onClick` to `useFileIntake().open` and render its `input`
