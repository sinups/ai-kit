# QuestionTool

QuestionTool lets the agent ask a clarifying question with suggested answer chips - keeps flows unambiguous without breaking the chat surface.

- Page: https://sinups.github.io/ai-kit/docs/question-tool
- Group: Tools
- Import: `import { QuestionTool } from "@sinups/ai-kit";`

### When to use

- The agent asks the person one or more questions with options, free text or both, inside the transcript
- Several questions in a row with a review step before the answers are sent (`input.review`)
- A choice where the agent has a suggestion: mark that option with `recommended` and say why in its `description`
- A visual decision (layouts, empty states, styles): `layout: 'tiles'` with a picture per option, `needsAttention` and `context` so it reads as waiting on the person

### When not to use

- A question shown above the composer rather than in the transcript – pass `questionBar` to `InputBar`, or use `QuestionPrompt` in your own panel
- A form requested by an MCP server – use `ElicitationForm`
- A yes or no on running a tool – use `ToolApprovalCard`
- Approving or changing a plan – use `PlanApproval`
- Several yes / no decisions that wait on a person – use `DecisionInbox`

### Usage

```tsx
import { QuestionTool, type QuestionAnswer, type QuestionToolPart } from "@sinups/ai-kit";

const part: QuestionToolPart = {
  type: "tool-Question",
  toolCallId: "question-1",
  state: "input-available",
  input: {
    questions: [
      {
        kind: "single",
        title: "Which direction should I take?",
        options: [
          { id: "patch", label: "Small patch", description: "Keep the current API", recommended: true },
          { id: "refactor", label: "Full refactor" },
        ],
        allowCustom: true,
      },
      { kind: "text", title: "Anything else I should know?" },
    ],
    onSubmitAnswer: (answer: QuestionAnswer) => console.log(answer),
  },
};

export function Example() {
  return <QuestionTool part={part} />;
}
```

### Notes

Renders the questions of an "ask the user" tool call and folds into the list of answers once every question is answered. The card moves through the questions by itself; pass `input.questionIndex` with `onPreviousQuestion` and `onNextQuestion` only when the host must own the position. Fields of `part.input`: `questions`, `onSubmitAnswer(answer)` for each question, `review` with `onSubmitAnswers(answers)` for a step that lists the answers before they are sent, `showProgress` for numbered steps, `allowSkip`, `submitLabel`, `nextLabel`, `skipLabel`, `reviewTitle`, `reviewSubmitLabel`, `reviewEditLabel`, `stepsLabel`. Fields of one question: `kind` (`single`, `multi` or `text`), `title`, `description`, `options`, `control` (`button` for lettered rows, `checkbox` for boxes), `allowCustom` with `customLabel` and `customPlaceholder`, `minSelections`, `maxSelections`, `placeholder`, `allowNotes` with `notesPlaceholder`. Fields of one option: `id`, `label`, `description`, `recommended`, `preview` (`{ kind: "markdown" | "code", content, language? }`). An answer is `{ kind, selectedIds?, text?, notes? }`; a skipped question is `{ kind: "skip" }`. Props of the card besides `part`: `needsAttention` swaps the `Question` caption for an amber `Needs you` badge, `context` adds quiet text after it (the project or screen the question is about), `onLater` adds a `Later` button; all three show only while the question is open. Question fields for a picture choice: `layout: "tiles"` draws the options as picture tiles in a grid (`image` with `imageAlt`, or `media` as any React node), numbered 1–9; `optionKeys` (`letters` or `numbers`) overrides the keys; `submitOnSelect` sends a `single` answer as soon as a tile or row is picked. For a reloaded transcript put the answers into `part.output.answers`, keyed by the 1-based question number, or one answer into `part.output.answer`. Every string comes from `labels`.

### Examples

#### Picture choice that needs you, in the chat

```tsx
// The card and the composer share one width: the InputBar keeps 12px on each side, so the card gets mx-3 (12px)
<Stack maw={624} mx="auto" gap="sm">
<QuestionTool
  className="mx-3"
  needsAttention
  context="Client dashboard"
  onLater={() => setLater(true)}
  part={{
    type: "tool-Question",
    toolCallId: "question-0",
    input: {
      allowSkip: false, // the card has Later; the custom answer covers "none of these"
      questions: [
        {
          kind: "single",
          title: "Which empty state for the dashboard?",
          layout: "tiles",
          submitOnSelect: true,
          allowCustom: true,
          customPlaceholder: "Something else…",
          options: [
            { id: "illustration", label: "Illustration", image: "/empty/illustration.png" },
            { id: "checklist", label: "Setup checklist", image: "/empty/checklist.png", recommended: true },
            { id: "sample", label: "Sample data", image: "/empty/sample.png" },
          ],
        },
        { kind: "single", title: "Where should the empty state link to?", options: [{ id: "docs", label: "Getting started guide" }, { id: "import", label: "Import data" }] },
      ],
      onSubmitAnswer: (answer) => sendToolResult(answer),
    },
  }}
/>
<InputBar
  status="ready"
  placeholder="Ask for anything..."
  contentWidth="100%"
  onSend={send}
  onStop={stop}
  onAttach={attach}
  leftActions={<ModeSelector modes={approvalModes} defaultValue="ask" />}
  rightActions={
    <>
      <ModelPicker models={models} defaultValue="auto" />
      <MicButton state={micState} onToggle={toggleMic} />
    </>
  }
/>
</Stack>
```

#### One choice, with a recommended option and a custom answer

```tsx
<QuestionTool
  part={{
    type: "tool-Question",
    toolCallId: "question-1",
    input: {
      questions: [
        {
          kind: "single",
          title: "Which direction should I take for the session store?",
          description: "Sessions live in memory today and are lost on every deploy",
          options: [
            { id: "patch", label: "Small patch", description: "Move sessions to Redis and keep the current API", recommended: true },
            { id: "refactor", label: "Full refactor", description: "Replace the session layer with signed tokens in every service" },
            { id: "later", label: "Leave it for now" },
          ],
          allowCustom: true,
          customPlaceholder: "Something else…",
        },
        {
          kind: "single",
          title: "How cautious should the rollout be?",
          options: [
            { id: "safe", label: "Safe and incremental", description: "One region a day" },
            { id: "fast", label: "Fast rollout", description: "Every region at once" },
          ],
        },
      ],
      onSubmitAnswer: (answer) => sendToolResult(answer),
    },
  }}
/>
```

#### Several choices

```tsx
<QuestionTool
  part={{
    type: "tool-Question",
    toolCallId: "question-2",
    input: {
      questions: [
        {
          kind: "multi",
          title: "Which environments should get the migration?",
          options: [
            { id: "dev", label: "Development" },
            { id: "staging", label: "Staging" },
            { id: "prod", label: "Production", description: "Needs a maintenance window" },
          ],
          minSelections: 1,
          allowCustom: true,
        },
      ],
      onSubmitAnswer: (answer) => sendToolResult(answer),
    },
  }}
/>
```

#### Free text with a note

```tsx
<QuestionTool
  part={{
    type: "tool-Question",
    toolCallId: "question-3",
    input: {
      questions: [
        {
          kind: "text",
          title: "Anything else I should know before I start?",
          placeholder: "For example: keep the API stable, no new dependencies",
          allowNotes: true,
        },
      ],
      onSubmitAnswer: (answer) => sendToolResult(answer),
    },
  }}
/>
```

#### Options as checkboxes

```tsx
<QuestionTool
  part={{
    type: "tool-Question",
    toolCallId: "question-4",
    input: {
      questions: [
        {
          kind: "multi",
          control: "checkbox",
          title: "Which environments should get the migration?",
          options: [
            { id: "dev", label: "Development" },
            { id: "staging", label: "Staging" },
            { id: "prod", label: "Production", description: "Needs a maintenance window" },
          ],
        },
      ],
    },
  }}
/>
```

#### Options with a preview

```tsx
<QuestionTool
  part={{
    type: "tool-Question",
    toolCallId: "question-5",
    input: {
      questions: [
        {
          kind: "single",
          title: "How should the settings page lay out its sections?",
          options: [
            {
              id: "tabs",
              label: "Tabs",
              description: "One section at a time",
              preview: { kind: "code", language: "tsx", content: '<Tabs defaultValue="general">…</Tabs>' },
            },
            {
              id: "sidebar",
              label: "Sidebar",
              description: "Sections listed on the left",
              preview: { kind: "markdown", content: "**Sidebar navigation**\n\n- Sections on the left" },
            },
          ],
        },
      ],
    },
  }}
/>
```

#### Review before sending

```tsx
<QuestionTool
  part={{
    type: "tool-Question",
    toolCallId: "question-6",
    input: {
      questions,
      review: true,
      onSubmitAnswers: (answers) => sendToolResult(answers),
    },
  }}
/>
```

#### Answered, in a reloaded transcript

```tsx
<QuestionTool
  part={{
    type: "tool-Question",
    toolCallId: "question-7",
    state: "output-available",
    input: { questions },
    output: {
      answers: {
        1: { kind: "single", selectedIds: ["patch"] },
        2: { kind: "multi", selectedIds: ["dev", "staging"], notes: "Production next week" },
        3: { kind: "skip" },
      },
    },
  }}
/>
```

#### Long text in a narrow column

```tsx
<Box w={360}>
  <QuestionTool
    part={{
      type: "tool-Question",
      toolCallId: "question-8",
      input: {
        questions: [
          {
            kind: "single",
            title: "The migration renames three columns that the reporting service still reads. Should I keep the old names as views until reporting is updated, or rename everything now?",
            options: [
              { id: "views", label: "Keep the old names as views until the reporting service ships its own change", description: "Two releases, no downtime, and one more object to drop later", recommended: true },
              { id: "now", label: "Rename everything now", description: "One release, and reporting is down until its queries are fixed" },
            ],
            allowCustom: true,
          },
        ],
      },
    }}
  />
</Box>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| part (required) | `QuestionToolPart` |  | The question tool part, for example `tool-Question`: `input.questions` to ask and, once answered, `output.answer` or `output.answers` |
| chatStatus | `string` |  | Accepted for symmetry with the other tool cards; it changes nothing |
| context | `React.ReactNode` |  | Quiet text in the header after the caption that names what the question is about, for example the project |
| needsAttention | `boolean` |  | Shows the amber `Needs you` badge in the header instead of the `Question` caption while the question is open |
| onLater | `() => void` |  | Shows a `Later` button in the header while the question is open; the host hides or snoozes the card |
| labels | `Partial<QuestionToolLabels>` |  | Overrides of the default English labels |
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

- The question is a heading and the options are a group named by it; lettered options are buttons with `aria-pressed` and `aria-keyshortcuts`, and `control: 'checkbox'` uses Mantine `Radio` and `Checkbox` inputs
- After Next, Send or Skip focus moves to the next question: to its chosen option, else to its first answer control. After the last answer it moves to the review title or to the list of answers, so it never falls back to the page
- A polite status region announces the taken answer (`labels.announceAnswer`), and the position in the header (`2 of 3`) is announced when it changes
- The folded card is a group named `labels.summary` that lists each question with its answer
- The custom answer is named by `customLabel` or `labels.customAnswer`, the free-text answer by the question, the notes field by its placeholder
- The free-text fields show a focus ring in the color of `--ae-focus`; in the Modern look the row with the custom answer draws it
- Tiles are buttons named by their label with `aria-pressed` and `aria-keyshortcuts` (`1`–`9`); an `image` has an empty `alt` unless `imageAlt` is given, because the label already names the option
- `Needs you` and the context are plain text in the header; `Later` is a button named by `labels.header.later`
- Step buttons have `aria-label` (`Question 2, answered`) and `aria-current="step"`; the primary button stays disabled until the answer is valid
- On a touch screen the options, the fields and the buttons are at least 40px high and the header arrows have a 40px hit area
- In forced colors the chosen key uses `Highlight` and the custom answer keeps an outline

### Motion

- A new question, the review step and the list of answers fade in with the appear animation of the look (`--ae-anim-appear`)
- The card changes height over `--ae-duration-unfold` (420ms) on `--ae-ease` when the question changes or the card folds, so the transcript below does not jump
- Skip and Send shrink to 98% for 120ms while pressed; hover and focus colors change in 150ms
- With reduced motion the fade, the height change and the press are off; color changes stay

### Responsive behavior

- States: a question waiting for an answer, a chosen option, the review step, and the folded list of answers. Without `questions` the card renders nothing
- When the prompt is at least 640px wide, option previews sit beside the options; narrower, they open under the chosen option
- Tiles fill a grid of columns at least 112px wide (`--ae-question-tile-min-width`): three in a 400px card, two at 360px; the custom answer spans the whole row under them. In the Modern look the tiles share a wide row (`--ae-question-tiles-stretch: 1`), so three options in a 600px card are three 188px tiles and no empty column is left; in the Default look extra room stays as empty columns
- Long questions and option labels wrap. In the Modern look the description of an option takes its own line and is cut with an ellipsis; in the Default look it continues the label and wraps
- In the Modern look the header has no line, the question is 14px medium, option keys are filled 22px tiles and the folded card lists each question above its answer; in the Default look the folded card is one line (`1: … • 2: …`)
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Questions come from `part.input.questions` as `{ kind: 'single' | 'multi' | 'text', title, description?, options?, control?, layout?, optionKeys?, submitOnSelect?, allowCustom?, allowNotes?, minSelections?, maxSelections? }[]`; an option is `{ id, label, description?, recommended?, preview?, image?, imageAlt?, media? }`
- Answers leave through `part.input.onSubmitAnswer` (each question) or `onSubmitAnswers` (after `review`) – attach these callbacks when rendering and send the answer back as the tool result
- Do not pass `questionIndex`, `onPreviousQuestion` and `onNextQuestion` unless the host must own the position: the card moves through the questions by itself
- For a reloaded transcript put every answer in `part.output.answers` (keyed by the 1-based question number) so the card shows each question with its answer; `part.output.answer` holds a single answer
- Mark at most one option per question with `recommended`, and keep `description` to one short line
- Keep a choice to a handful of options; past 26 the keys turn into numbers without a letter shortcut, so a long list belongs in a `text` question or a picker of your own
- Use `control: 'checkbox'` when people expect boxes; the lettered rows are the default and are the ones with letter shortcuts
- `chatStatus` is accepted for symmetry with the other tool cards and changes nothing; there is no sending or error state, so show a failed tool result with `ErrorMessage` under the card
- For a visual choice use `layout: 'tiles'` and give every option an `image` (a URL) or `media` (a React node); without either the tile shows an empty frame. Add `submitOnSelect` when one click should answer; the custom answer still needs Send
- Pass `needsAttention` while the agent is blocked on the answer, `context` with the name of what it is working on, and `onLater` only if the host can put the question away and bring it back
- A picture choice reads best at about 600px: give the card the width of the chat column, not a 400px side widget, so each tile has room for its picture and its label on one line
- Draw `media` thumbnails with real contrast: bars in `color-mix(in srgb, var(--ae-fg) 14%, transparent)`, headings and the active item in about 42%, on `var(--ae-tool-bg)`; faint `--ae-border` lines disappear in the light look
- When the card already has `Later` and a custom answer, pass `allowSkip: false` in `part.input` to drop the Skip button
- Under the card in a chat, render the full composer (`InputBar` with `onAttach`, a `ModeSelector` in `leftActions`, `ModelPicker` and `MicButton` in `rightActions`) at the same width as the card: the InputBar keeps 12px on each side, so give the card `className="mx-3"` or a 12px margin
- Translate with `labels`: `pending`, `skipped`, `answered`, `summary`, `announceAnswer`, `steps`, `step`, `reviewTitle`, `reviewSubmit`, `reviewEdit`, `header` (`caption`, `previous`, `next`, `position`, `needsYou`, `later`) and `prompt`
