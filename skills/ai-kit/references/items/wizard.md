# Wizard

Wizard is a Mantine multi-step form for onboarding and agent setup: steps that fill and check off, sliding steps, per-step sync or async validation with inline errors, conditional steps, a review with Edit links, a success state, a modal variant and non-linear editing.

- Page: https://sinups.github.io/ai-kit/docs/wizard
- Group: Primitives
- Import: `import { Wizard } from "@sinups/ai-kit";`

### When to use

- Setup that takes several steps with validation between them – adding a server, creating an agent, onboarding a workspace
- Steps that appear or disappear depending on earlier answers, ending in a review before anything is created

### When not to use

- Two or three fields – a single form is faster
- A single confirmation – use `ConfirmDialog`
- Settings people edit in any order and save per section – use `SettingsLayout`
- A checklist of tasks people finish over days – use `SetupGuide` or `ProgressTracker`
- Ready-made flows already built on it – use `McpServerWizard`, `AgentCreateWizard` or `HookWizard`

### Usage

```tsx
"use client";

import { Button } from "@mantine/core";
import {
  Wizard,
  WizardChoiceCards,
  WizardReview,
  WizardSuccess,
  WizardTagsInput,
  WizardTextInput,
  type WizardStep,
} from "@sinups/ai-kit";

type Workspace = { name: string; slug: string; emails: string[]; autonomy: string };

const AUTONOMY = [
  { value: "ask", title: "Ask first", description: "Every tool call waits for approval" },
  { value: "edits", title: "Auto-edit", badge: "Recommended", description: "Edits files, asks before commands" },
  { value: "full", title: "Full auto", description: "Runs everything in a sandbox" },
];

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const STEPS: WizardStep<Workspace>[] = [
  {
    id: "workspace",
    label: "Workspace",
    heading: "Name your workspace",
    description: "This is where your agents and their sessions live.",
    validate: (values) => ({
      name: values.name.trim() ? "" : "Enter a name",
      slug: /^[a-z0-9-]+$/.test(values.slug) ? "" : "Lowercase letters, numbers and dashes",
    }),
    render: () => (
      <>
        <WizardTextInput name="name" label="Workspace name" placeholder="Northwind" />
        <WizardTextInput
          name="slug"
          label="Workspace URL"
          prefix="agents.app/"
          description="Lowercase letters, numbers and dashes"
        />
      </>
    ),
  },
  {
    id: "team",
    label: "Team",
    heading: "Invite your teammates",
    description: "They get an email with a link to join.",
    validate: (values) => {
      const wrong = values.emails.find((email) => !EMAIL.test(email));
      return wrong ? { emails: `${wrong} is not an email address` } : null;
    },
    render: () => (
      <WizardTagsInput
        name="emails"
        label="Email addresses"
        optional
        placeholder="name@company.com"
        description="Press Enter or comma to add"
      />
    ),
  },
  {
    id: "autonomy",
    label: "Autonomy",
    heading: "How much can agents do alone?",
    description: "You can change it per agent later.",
    render: () => <WizardChoiceCards name="autonomy" label="Autonomy" options={AUTONOMY} />,
  },
  {
    id: "review",
    label: "Review",
    heading: "Review and create",
    description: "Everything can be changed later in settings.",
    render: ({ values }) => (
      <WizardReview
        rows={[
          { label: "Workspace", value: values.name, detail: `agents.app/${values.slug}`, step: "workspace" },
          {
            label: "Teammates",
            value: values.emails.length ? `${values.emails.length} invites` : "Just you for now",
            detail: values.emails.join(", ") || undefined,
            step: "team",
          },
          {
            label: "Autonomy",
            value: AUTONOMY.find((option) => option.value === values.autonomy)?.title,
            step: "autonomy",
          },
        ]}
      />
    ),
  },
];

export function Onboarding() {
  return (
    <div style={{ maxWidth: 520 }}>
      <Wizard
        steps={STEPS}
        initialValues={{ name: "Northwind", slug: "northwind", emails: [], autonomy: "edits" }}
        labels={{ next: "Continue", finish: "Create workspace", submitting: "Creating…" }}
        onComplete={(values) => createWorkspace(values)}
        success={(values, reset) => (
          <WizardSuccess title={`${values.name} is ready`} description="Your agents can start working.">
            <Button variant="default" size="xs" onClick={reset}>
              Start over
            </Button>
          </WizardSuccess>
        )}
      />
    </div>
  );
}
```

### Notes

Use Wizard for multi-step flows: adding a server, creating a rule, configuring an agent. Every step validates before moving on (sync or async), `when` hides conditional steps, `review` appends a summary step, and a rejected `onComplete` is shown in an alert under the step. Steps show as a row from 420px of wizard width and collapse into a compact "Step 2 of 4" header below that. `WizardTextInput`, `WizardTagsInput` and `WizardChoiceCards` bind a field to the values and errors by `name`, `WizardReview` lists the answers with Edit buttons back to their steps, and `success` replaces the steps with a `WizardSuccess` view once `onComplete` succeeds. States: at rest the main button says Next (or `labels.next`); a validation that takes longer than 150ms shows a small spinner in the main button without hiding its label; while `onComplete` runs the button keeps its color, shows the spinner and `labels.submitting`, stays focused and ignores clicks; a rejected `onComplete` shows its message and keeps the values; `busy` locks navigation and fields while the host saves; an `optional` step gets a Skip button; the success view replaces the steps. `WizardModal` wraps the same flow in a modal that goes full screen on phones. Pass `nonLinear` when editing existing values: any step can be opened and Finish validates all steps, jumping to the first invalid one. `useWizard` exposes the state machine without the UI.

### Data model

`WizardStep<V>` (one per step): `id: string` (stable, used by `initialStep`, `step`, `goTo` and review rows), `label: string` (stepper and compact header), `heading?: ReactNode` (question at the top of the step; it takes the focus when the first field opens its list on focus), `description?: string` (line under the heading), `icon?: ReactNode` (replaces the step number in the stepper), `optional?: boolean` (Optional mark and a Skip button), `when?: (values) => boolean` (the step is shown only while it returns true), `validate?: (values) => WizardErrors | null | Promise<WizardErrors | null>` (an object of messages keyed by field `name`; `null`, `{}` or empty strings mean valid), `render: (ctx) => ReactNode`. `WizardStepContext<V>` passed to `render`: `values`, `setValue(key, value)`, `setValues(patch)`, `errors` (from the last validation of this step), `goTo(stepId)` (visited steps only), `isFirst`, `isLast`. Bound fields read `values[name]` and `errors[name]` by themselves: `WizardTextInput` (`name`, `prefix?`, `optional?` and the other `TextInput` props), `WizardTagsInput` (`name` of a `string[]`, `optional?` and the other `TagsInput` props), `WizardChoiceCards` (`name`, `label` for the radio group, `options: WizardChoiceOption[]` with `value`, `title`, `description?`, `aside?`, `badge?`, and `columns?`). For other Mantine controls use `values` and `setValue` from the context, as HookWizard does. `WizardReview` takes `rows: WizardReviewRow[]`, each `{ label: ReactNode; value: ReactNode; detail?: ReactNode; step?: string }`; `step` adds an Edit button that opens that step, a row without `step` has none. `WizardSuccess` takes `title`, `description?` and `children` (actions). The review step comes either from your own last step that renders `WizardReview`, or from the `review` prop with `reviewHeading` and `reviewDescription`; its id is `WIZARD_REVIEW_STEP_ID` (`wizard-review`). `WizardModal<V>` takes every Wizard prop plus `opened`, `onClose` (called after `onCancel`, also on Esc and the close button), `title?`, `size?` (`xl` by default) and `fullScreenQuery?` (`(max-width: 36em)` by default); it renders Cancel itself, so `onCancel` is optional there.

### Examples

#### Wide

```tsx
<Wizard
  steps={steps}
  initialValues={{ name: "", transport: "stdio", command: "", url: "", token: "" }}
  review={(values) => (
    <WizardReview
      rows={[
        { label: "Name", value: values.name, step: "basics" },
        { label: "Command", value: values.command, step: "command" },
      ]}
    />
  )}
  labels={{ finish: "Add server" }}
  onComplete={saveServer}
  success={(values) => <WizardSuccess title={`${values.name} is added`} />}
/>
```

#### Narrow

```tsx
<div style={{ width: 360 }}>
  <Wizard
    steps={steps}
    initialValues={initialValues}
    review={renderReview}
    labels={{ finish: "Add server" }}
    onComplete={saveServer}
  />
</div>
```

#### In a modal

```tsx
<WizardModal
  opened={opened}
  onClose={close}
  title="Add MCP server"
  steps={steps}
  initialValues={initialValues}
  review={renderReview}
  labels={{ finish: "Add server" }}
  onComplete={saveServer}
/>
```

#### Editing (non-linear)

```tsx
<Wizard
  nonLinear
  steps={steps}
  initialValues={existingServer}
  review={renderReview}
  labels={{ finish: "Save" }}
  onComplete={updateServer}
/>
```

#### Choice cards open

```tsx
<Wizard
  steps={steps}
  initialStep="autonomy"
  initialValues={{ name: "Northwind", slug: "northwind", emails: [], autonomy: "edits" }}
  labels={{ next: "Continue", finish: "Create workspace", submitting: "Creating…" }}
  onComplete={createWorkspace}
/>
```

#### Creating and a rejected finish

```tsx
<Wizard
  steps={steps}
  initialStep="review"
  initialValues={values}
  labels={{ finish: "Create workspace", submitting: "Creating…" }}
  onComplete={async (values) => {
    await createWorkspace(values);
  }}
  success={(values, reset) => <WizardSuccess title={`${values.name} is ready`} />}
/>
```

#### Empty optional field

```tsx
<Wizard
  steps={steps}
  initialStep="team"
  initialValues={{ name: "Northwind", slug: "northwind", emails: [], autonomy: "edits" }}
  labels={{ next: "Continue" }}
  onComplete={createWorkspace}
/>
```

#### Long values at 360px

```tsx
<div style={{ width: 360 }}>
  <Wizard
    steps={steps}
    initialStep="review"
    initialValues={{
      name: "Northwind Platform Engineering and Developer Experience",
      slug: "northwind-platform-engineering-developer-experience",
      emails: ["maya.kowalczyk@northwind.studio", "li.wei@northwind.studio"],
      autonomy: "full",
    }}
    onComplete={createWorkspace}
  />
</div>
```

#### Optional step, cancel and busy

```tsx
<Wizard
  steps={[...steps, { id: "notes", label: "Notes", optional: true, render: () => <WizardTextInput name="notes" label="House rules" /> }]}
  initialValues={{ name: "", slug: "", emails: [], autonomy: "edits", notes: "" }}
  busy={savingDraft}
  onCancel={close}
  onComplete={createWorkspace}
/>
```

#### Vertical

```tsx
<Wizard orientation="vertical" steps={steps} initialValues={initialValues} onComplete={createWorkspace} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| steps (required) | `WizardStep<V>[]` |  | Steps in order, hidden ones are filtered with `step.when` |
| initialValues (required) | `V` |  | Initial values when `values` is not controlled |
| values | `V` |  | Controlled values |
| onValuesChange | `(values: V) => void` |  | Called with the next values on every change |
| onComplete (required) | `(values: V) => void \| Promise<void>` |  | Called after the last step passes validation; while its promise runs the finish button shows `labels.submitting`, a rejected promise is shown in an alert |
| success | `(values: V, reset: () => void) => React.ReactNode` |  | Replaces the steps once `onComplete` succeeds; `reset` returns to the first step with the initial values |
| onCancel | `() => void` |  | Called by the cancel button, the button is rendered only when set |
| review | `(values: V) => React.ReactNode` |  | Renders a final `Review` step with a summary of the values; its id is `wizard-review` in `step` and `onStepChange` |
| reviewHeading | `React.ReactNode` |  | Heading of the `review` step, rendered like `WizardStep.heading` |
| reviewDescription | `string` |  | Line under the heading of the `review` step |
| initialStep | `string` |  | Id of the first step shown |
| step | `string` |  | Controlled id of the active step, pair it with `onStepChange` |
| onStepChange | `(stepId: string) => void` |  | Called with the id of the step the wizard moves to |
| labels | `Partial<WizardLabels>` |  | Overrides of the default English button and step labels |
| busy | `boolean` |  | Blocks navigation, cancel and the step content while the host is busy, for example saving a draft |
| nonLinear | `boolean` |  | Allows jumping to any step and finishing from any step, every visible step is validated on finish |
| scrollContent | `boolean` |  | Keeps the steps and the action buttons in place and scrolls only the step content; the parent must limit the height, as `WizardModal` does |
| orientation | `'auto' \| 'horizontal' \| 'vertical'` |  | `auto` shows the step row when the wizard is at least 420px wide and a compact "Step 2 of 4" header otherwise; `vertical` lists the steps beside the content and falls back to the compact header below 480px; `auto` by default |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Enter: In a field: continues to the next step, or finishes on the last one. A chip field or an open option list handles Enter first
- Tab: Moves through the step row, the fields, then Back, Cancel and the main button
- ← / → / ↑ / ↓: In `WizardChoiceCards`: moves between the cards and selects; Enter selects the focused card and continues
- , / Space: In `WizardTagsInput`: adds the typed entry as a chip; Backspace in the empty field removes the last chip

### Accessibility

- The steps are an ordered list; the current one has `aria-current="step"`, reachable ones are buttons that jump back, the rest are disabled; a completed step is read as "Workspace, completed" (`labels.completed`)
- In the compact layout the list stays for screen readers, out of the tab order, while "Step 2 of 4" shows on screen
- When the step changes, focus moves to the first field of the new step (an input, a chip field or the chosen card); a step without fields, like the review, focuses its heading, and "Step 2 of 4: Team" is announced in a polite status region
- When the first field opens its list on focus (it carries `data-opens-list-on-focus`, as the matcher of `HookWizard` and `PermissionRuleInput` do), focus goes to the step heading instead, or to the step body when the step has no visible heading, so no list opens over Back and Next; Tab reaches the field next. `Select`, `TagsInput` and `MultiSelect` open nothing on focus and keep the focus
- After a failed Continue, focus moves to the first field with `aria-invalid`; its message is linked by `aria-describedby`
- While `onComplete` runs, the main button keeps the focus and is `aria-disabled` and `aria-busy` instead of disabled, so keyboard users do not lose their place
- The step content is a `group` labeled by the step title; a failed `onComplete` is shown in an alert
- While `busy`, the step fields sit in a disabled `Fieldset` and the buttons are locked
- Edit buttons of `WizardReview` are named with their row, "Edit: Workspace", when the row `label` is a string
- In forced colors the step bars keep their fill (`Highlight` on `GrayText`)

### Motion

- A new step slides in from the side you are heading to with a short fade: 260ms and 16px in the default style, 360ms and 24px in the Modern style
- The content glides to the height of each step; the row with Back and Continue is never clipped
- A field that failed validation shakes once; chips of `WizardTagsInput` pop in
- In the Modern style each step's thin bar fills in blue as you reach it and a finished step's number turns into a check that draws itself
- The highlight of `WizardChoiceCards` glides between cards; the `WizardSuccess` check pops in
- With `prefers-reduced-motion` the slides, the height change, the shake, the bar fill and the pending spinner stop; colors still change

### Responsive behavior

- With `orientation="auto"` it shows the step row from 420 px wide and a compact "Step 2 of 4 · Team" header with step bars below that; in the Modern style the bars sit above an uppercase counter
- `orientation="vertical"` lists the steps beside the content
- `scrollContent` keeps the steps and buttons fixed and scrolls only the step; the parent must limit the height, as `WizardModal` does
- On touch screens the steps, fields, buttons and Edit buttons are at least 40px tall
- `WizardChoiceCards` stack under 360px of width and sit in a row above it
- The default style puts a white card on a gray tray with the step row above it; the Modern style is one card with step bars on top and a hairline above the buttons; inside `WizardModal` the Modern card drops its own edge because the modal already draws one

### Notes for AI

- Each step is `{ id, label, heading?, description?, render, validate?, when?, optional? }`; `validate` returns field errors by name or `null` and may be async
- Inside `render`, `WizardTextInput`, `WizardTagsInput` and `WizardChoiceCards` take a `name` and read the value and the error for it from the wizard; use them instead of wiring `value`, `onChange` and `error` by hand
- `WizardReview` rows with `step` get an Edit button that returns to that step; `success` with `WizardSuccess` replaces the steps after `onComplete` succeeds
- `onComplete` may return a promise; the main button shows `labels.submitting` with a spinner until it settles and a rejection is shown in the wizard; throw an `Error` with a readable message
- `step` and `onStepChange` control the active step by id; `initialStep` only sets the first one; `values` and `onValuesChange` control the answers
- Pass `busy` while the host saves a draft; do not unmount the wizard for it
- Use `WizardModal` for the modal version; it adds a Cancel button that closes the modal and blocks closing while `onComplete` runs
- The step added by `review` has the id `wizard-review`; that id arrives in `onStepChange` and can be passed to `step`; give it a header with `reviewHeading` and `reviewDescription`
- One header per step: put the question in `heading` and one sentence in `description` on the step itself; do not render your own title inside `render`, the wizard styles and focuses its heading in both looks
- Render the fields of a step as siblings (a fragment) so the space between them comes from the wizard (`--ae-wizard-content-gap`); the kit's `HookWizard` and `AddPermissionRuleWizard` are older and keep their own `Stack`, with its gap in `--ae-hook-wizard-field-gap` and `--ae-permission-rule-wizard-field-gap`
- An `Autocomplete` with options opens its list on focus: give it `data-opens-list-on-focus` when it can be the first field of a step, so the wizard focuses the step heading instead
- Summarize with `WizardReview` rows that point back with `step`; add warnings and examples after it as siblings
- Show either the hint or the error under a field, not both: pass `description={error ? undefined : hint}` (the `Wizard*` fields do this already)
- Footer buttons are the wizard's own: the main button is filled, Back, Cancel and Skip are quiet gray buttons in Default and raised surface buttons in Modern (`--ae-wizard-secondary-*`); do not restyle them in a module, a look changes them through those tokens
- Translate with `labels` (`WizardLabels`, English defaults in `DEFAULT_WIZARD_LABELS`): `back`, `next`, `finish`, `submitting`, `cancel`, `skip`, `review`, `optional`, `edit`, `stepCounter` and `stepAnnouncement` with `{current}`, `{total}`, `{label}`, `error`, `goToStep`, `completed`
- A look changes the stepper, card and fields through `--ae-wizard-*` tokens; do not restyle them with selectors
