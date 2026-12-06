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
- Several yes / no decisions that wait on a person – use `DecisionInbox`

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
| questions (required) | `QuestionConfig[]` |  | Questions of the session; only the one at `questionIndex` is shown |
| questionIndex | `number` | `1` | 1-based index of the active question, `1` by default |
| totalQuestions | `number` |  | Number of questions in the session; decides Next or Submit and the navigation, `questions.length` by default |
| onPreviousQuestion | `() => void` |  | Shows the Previous button when there is more than one question; the host moves `questionIndex` back |
| onNextQuestion | `() => void` |  | Shows the Next button when there is more than one question; the host moves `questionIndex` forward without answering |
| initialAnswer | `QuestionAnswer` |  | Answer used to pre-fill the form when revisiting a question. Read only on mount: hosts remount the prompt (via `key`) when the active question changes. |
| submitLabel | `string` |  | Label for the primary action on the LAST question, `labels.submit` by default |
| nextLabel | `string` |  | Label for the primary action when there are more questions ahead, `labels.next` by default. The host (for example QuestionTool) is expected to advance to the next question after `onSubmit` fires. |
| skipLabel | `string` |  | `labels.skip` by default |
| allowSkip | `boolean` | `true` | Whether the skip button is shown, `true` by default |
| labels | `Partial<QuestionPromptLabels>` |  | Overrides of the default English labels |
| onSubmit (required) | `(answer: QuestionAnswer) => void` |  | Called with the answer of the active question |
| onSkip | `() => void` |  | Called when the skip button is pressed. When provided, `onSubmit` is NOT called for the skip. When omitted, skipping is reported as `onSubmit({ kind: 'skip' })`. |
| autoFocus | `boolean` | `false` | Moves focus to the chosen option, or to the first answer control, when the prompt mounts. Set it for the question that replaces an answered one, so focus does not fall back to the page. |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves through the options, the text fields and the Skip and Send buttons
- Enter / Space: Picks or toggles the focused option, or presses the focused button
- A / B / C: With focus on a lettered option: picks the option with that letter and moves focus to it; the letter after the last option moves focus to the custom answer. Only the first 26 options get a letter; later ones are numbered and have no shortcut
- 1 / 2 / 3: With focus on a numbered option (`layout: 'tiles'` or `optionKeys: 'numbers'`): picks the option with that number; with `submitOnSelect` the answer is sent at once. Only the first 9 options get a number key
- ↑ / ↓: Move focus between the lettered options and the custom answer
- ← / →: In the tiles layout: move focus between the tiles and the custom answer
- Home / End: Move focus to the first or the last lettered option
- Enter: In the custom answer: sends the answer when it is valid
- mod / Enter: In the free-text answer and in the notes field: sends the answer; Enter alone adds a line

### Accessibility

- The question is a heading and the options are a group named by it; lettered options are buttons with `aria-pressed` and `aria-keyshortcuts`
- `control="checkbox"` renders native radio buttons for `single` and checkboxes for `multi`
- The custom answer is named by `customLabel` or `labels.customAnswer`, the free-text answer by the question, the notes field by its placeholder; the primary button stays disabled until the answer is valid
- The free-text fields show a focus ring; pass `autoFocus` to the prompt that replaces an answered one so focus lands on its first answer control
- On a touch screen the options, the fields and the buttons are at least 40px high

### Motion

- The question and its answer controls fade in with the appear animation of the look when the prompt mounts
- Skip and Send shrink to 98% for 120ms while pressed; colors fade over 150ms
- With reduced motion the fade and the press are off

### Responsive behavior

- From 640 px wide, option previews sit beside the options; narrower, the preview opens under the chosen option
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- `onSubmit` gets `{ kind, selectedIds?, text?, notes? }`; a custom answer arrives as text
- When there are more questions, advance `questionIndex` after `onSubmit`; the button reads `labels.next` until the last one
- `initialAnswer` is read on mount only – give the prompt a `key` per question when you revisit answers, and pass `autoFocus` to every prompt after the first
- An option takes `recommended` for a `Recommended` chip and `description` for a second line; the question takes `description` for context
