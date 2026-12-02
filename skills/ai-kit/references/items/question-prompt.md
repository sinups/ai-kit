# QuestionPrompt

The form for one question the agent asks the user.

- Page: https://sinups.github.io/ai-kit/docs/question-prompt
- Group: Input
- Import: `import { QuestionPrompt } from "@sinups/ai-kit";`

### When to use

- One question to the user with lettered options, checkboxes or a free-text answer
- A custom question panel outside a tool call, with your own navigation between questions

### When not to use

- A question that comes from an agent tool call – use `QuestionTool`
- Docking questions above the composer – pass `questionBar` to `InputBar`
- A form generated from a JSON schema – use `ElicitationForm`

### Usage

```tsx
import { QuestionPrompt, type QuestionConfig } from "@sinups/ai-kit";

const questions: QuestionConfig[] = [
  {
    kind: "single",
    title: "Which retry strategy should the upload client use?",
    options: [
      {
        id: "exponential",
        label: "Exponential backoff",
        preview: { kind: "code", language: "ts", content: "delay: (attempt) => 500 * 2 ** attempt" },
      },
      { id: "fixed", label: "Fixed delay" },
    ],
    allowCustom: true,
    allowNotes: true,
  },
];

export function Example({ answer }: { answer: (value: unknown) => void }) {
  return <QuestionPrompt questions={questions} onSubmit={answer} />;
}
```

### Notes

The form for one question the agent asks the user. `kind` is `single` (lettered options, one choice), `multi` (several choices, bounded by `minSelections` and `maxSelections`) or `text` (a free-text area). `control: "checkbox"` swaps the lettered rows for the boxes people already know — squares for `multi`, circles for `single` — with the same answer and the same bounds; the letters stay by default. `allowCustom` adds a typed answer as the last option and `allowNotes` adds an optional notes field. An option can carry a `preview` (Markdown or code): from 640px of prompt width it is shown beside the options, below that under the chosen or hovered option. The primary button reads Next while more questions follow and Send on the last one; it stays disabled until the answer is valid. Skip calls `onSkip`, or `onSubmit({ kind: "skip" })` when `onSkip` is not set. `initialAnswer` is read only on mount, so remount with `key` when the question changes. QuestionTool and InputBar `questionBar` use this component and handle multi-step navigation for you; render it directly only for a custom flow. Related helpers: `getInitialQuestionDraft`, `canSubmitQuestion`, `buildQuestionAnswer`, `formatQuestionAnswer`.

### Examples

#### Wide, with previews

```tsx
<QuestionPrompt questions={questions} onSubmit={setAnswer} />
```

#### Narrow

```tsx
<div style={{ width: 360 }}>
  <QuestionPrompt questions={questions} onSubmit={setAnswer} />
</div>
```

#### Free text

```tsx
<QuestionPrompt
  questions={[{ kind: "text", title: "What should the release be called?", placeholder: "For example 0.2.0" }]}
  allowSkip={false}
  submitLabel="Save"
  onSubmit={setAnswer}
/>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| questions (required) | `QuestionConfig[]` |  |  |
| questionIndex | `number` | `1` | 1-based index of the active question, `1` by default |
| totalQuestions | `number` |  |  |
| onPreviousQuestion | `() => void` |  |  |
| onNextQuestion | `() => void` |  |  |
| initialAnswer | `QuestionAnswer` |  | Answer used to pre-fill the form when revisiting a question. Read only on mount: hosts remount the prompt (via `key`) when the active question changes. |
| submitLabel | `string` |  | Label for the primary action on the LAST question, `labels.submit` by default |
| nextLabel | `string` |  | Label for the primary action when there are more questions ahead, `labels.next` by default. The host (for example QuestionTool) is expected to advance to the next question after `onSubmit` fires. |
| skipLabel | `string` |  | `labels.skip` by default |
| allowSkip | `boolean` | `true` | Whether the skip button is shown, `true` by default |
| labels | `Partial<QuestionPromptLabels>` |  | Overrides of the default English labels |
| onSubmit (required) | `(answer: QuestionAnswer) => void` |  |  |
| onSkip | `() => void` |  | Called when the skip button is pressed. When provided, `onSubmit` is NOT called for the skip. When omitted, skipping is reported as `onSubmit({ kind: 'skip' })`. |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves through the options, the custom answer, notes and the buttons
- Enter / Space: On a lettered option: picks or toggles it
- Space: With `control="checkbox"`: checks the focused box

### Accessibility

- Lettered options are buttons with `aria-pressed`; the letter badge and the pressed state both mark the choice
- `control="checkbox"` renders native radio buttons for `single` and checkboxes for `multi`
- The notes field is labeled by its placeholder; the primary button stays disabled until the answer is valid

### Motion

- Skip and Send shrink slightly while pressed; colors fade over 150 ms

### Responsive behavior

- From 640 px wide, option previews sit beside the options; narrower, the preview opens under the chosen option
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `onSubmit` gets `{ kind, selectedIds?, text?, notes? }`; a custom answer arrives as text
- When there are more questions, advance `questionIndex` after `onSubmit`; the button reads `labels.next` until the last one
- `initialAnswer` is read on mount only – give the prompt a `key` per question when you revisit answers
- Without `onSkip`, Skip calls `onSubmit({ kind: 'skip' })`
