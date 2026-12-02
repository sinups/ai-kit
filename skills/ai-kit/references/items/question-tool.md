# QuestionTool

QuestionTool lets the agent ask a clarifying question with suggested answer chips - keeps flows unambiguous without breaking the chat surface.

- Page: https://sinups.github.io/ai-kit/docs/question-tool
- Group: Tools
- Import: `import { QuestionTool } from "@sinups/ai-kit";`

### When to use

- The agent asks the person one or more questions with options, free text or both, inside the transcript
- Several questions in a row with a review step before the answers are sent (`input.review`)

### When not to use

- A question shown above the composer rather than in the transcript – use `QuestionPrompt`
- A form requested by an MCP server – use `ElicitationForm`
- A yes or no on running a tool – use `ToolApprovalCard`

### Usage

```tsx
import { useState } from "react";
import { QuestionTool } from "@sinups/ai-kit";

const questions = [
  {
    kind: "single",
    title: "Which direction should I take?",
    options: [
      { id: "small", label: "Small patch" },
      { id: "full", label: "Full refactor" },
    ],
    allowCustom: true,
  },
  {
    kind: "single",
    title: "How cautious should the rollout be?",
    options: [
      { id: "safe", label: "Safe and incremental" },
      { id: "fast", label: "Fast rollout" },
    ],
    allowCustom: true,
  },
];

export function Example() {
  const [questionIndex, setQuestionIndex] = useState(1);
  const totalQuestions = questions.length;

  const part = {
    type: "tool-Question",
    toolCallId: "question-1",
    state: "input-available",
    input: {
      questions,
      questionIndex,
      totalQuestions,
      onPreviousQuestion: () =>
        setQuestionIndex((prev) => Math.max(1, prev - 1)),
      onNextQuestion: () =>
        setQuestionIndex((prev) => Math.min(totalQuestions, prev + 1)),
      submitLabel: "Submit",
      skipLabel: "Skip",
      onSubmitAnswer: (answer) => console.log(answer),
    },
  };

  return <QuestionTool part={part} />;
}
```

### Notes

Support single, multi, and free-text questions. It auto-advances and summarizes by default; wire questionIndex + totalQuestions for controlled navigation.

### Examples

#### Single choice

```tsx
<QuestionTool
  part={questionSinglePart}
/>
```

#### Multiple choice

```tsx
<QuestionTool
  part={questionMultiPart}
/>
```

#### Text answer

```tsx
<QuestionTool
  part={questionTextPart}
/>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| part (required) | `QuestionToolPart` |  |  |
| chatStatus | `string` |  |  |
| labels | `Partial<QuestionToolLabels>` |  | Overrides of the default English labels |
| className | `string` |  |  |
| style | `React.CSSProperties` |  |  |

### Keyboard

- Tab: Moves through the options, the text fields and the Skip and Send buttons
- Enter / Space: Picks an option or presses the focused button

### Accessibility

- Lettered options are buttons with `aria-pressed`; `control: 'checkbox'` uses real Mantine `Radio` and `Checkbox` inputs
- Question navigation is a `role="navigation"` group; step buttons have `aria-label` ("Question 2, answered") and `aria-current="step"`
- Answered steps show a check icon, and the notes field is labelled by its placeholder text

### Motion

- No motion of its own beyond short color changes on hover and a slight press on the buttons

### Responsive behavior

- When the prompt is at least 640px wide, option previews sit beside the options; narrower, they open under the chosen option
- Once answered, the card folds into a one-line summary of the answers
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Questions come from `part.input.questions` as `{ kind: 'single' | 'multi' | 'text', title, options? }[]`
- Answers leave through `part.input.onSubmitAnswer` (each question) or `onSubmitAnswers` (after review) – attach these callbacks when rendering and send the answer back as the tool result
- Put the final answer in `part.output.answer` so a reloaded transcript shows the summary instead of an open form
