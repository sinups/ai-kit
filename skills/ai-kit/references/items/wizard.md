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

Use Wizard for multi-step flows: adding a server, creating a rule, configuring an agent. Every step validates before moving on (sync or async), `when` hides conditional steps, `review` appends a summary step, and a rejected `onComplete` is shown in an alert. Steps show as a row from 420px of wizard width and collapse into a compact "Step 2 of 4" header below that. `WizardTextInput`, `WizardTagsInput` and `WizardChoiceCards` bind a field to the values and errors by `name`, `WizardReview` lists the answers with Edit links back to their steps, and `success` replaces the steps with a `WizardSuccess` view once `onComplete` succeeds. `WizardModal` wraps the same flow in a modal that goes full screen on phones. Pass `nonLinear` when editing existing values: any step can be opened and Finish validates all steps, jumping to the first invalid one. `useWizard` exposes the state machine without the UI.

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
| review | `(values: V) => React.ReactNode` |  | Renders a final `Review` step with a summary of the values |
| initialStep | `string` |  | Id of the first step shown |
| step | `string` |  | Controlled id of the active step, pair it with `onStepChange` |
| onStepChange | `(stepId: string) => void` |  | Called with the id of the step the wizard moves to |
| labels | `Partial<WizardLabels>` |  | Overrides of the default English button and step labels |
| busy | `boolean` |  | Blocks navigation, cancel and the step content while the host is busy, for example saving a draft |
| nonLinear | `boolean` |  | Allows jumping to any step and finishing from any step, every visible step is validated on finish |
| scrollContent | `boolean` |  | Keeps the steps and the action buttons in place and scrolls only the step content; the parent must limit the height, as `WizardModal` does |
| orientation | `'auto' \| 'horizontal' \| 'vertical'` |  | `auto` shows the step row when the wizard is at least 420px wide and a compact "Step 2 of 4" header otherwise; `vertical` lists the steps beside the content; `auto` by default |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Enter: In a field: continues to the next step, or finishes on the last one. A chip field or an open option list handles Enter first
- Tab: Moves through the step row, the fields, then Back, Cancel and the main button
- ← / → / ↑ / ↓: In `WizardChoiceCards`: moves between the cards and selects; Enter selects the focused card and continues
- , / Space: In `WizardTagsInput`: adds the typed entry as a chip; Backspace in the empty field removes the last chip

### Accessibility

- The steps are an ordered list; the current one has `aria-current="step"`, reachable ones are buttons that jump back, the rest are disabled
- In the compact layout the list stays for screen readers while "Step 2 of 4" shows on screen
- When the step changes, focus moves to the first field of the new step, or to its heading, and "Step 2 of 4: Team" is announced in a polite status region
- After a failed Continue, focus moves to the first field with `aria-invalid`; its message is linked by `aria-describedby`
- The step content is a `group` labeled by the step title; a failed `onComplete` is shown in an alert
- While `busy` or saving, the step fields sit in a disabled `Fieldset` and the buttons are locked

### Motion

- A new step slides in from the side you are heading to with a short fade
- The content glides to the height of each step; the row with Back and Continue is never clipped
- A field that failed validation shakes once; chips of `WizardTagsInput` pop in
- In the Clean style each step's thin bar fills in blue as you reach it and a finished step's number turns into a check that draws itself
- The outline of `WizardChoiceCards` moves between cards; the `WizardSuccess` check pops in
- With `prefers-reduced-motion` the animations are off and changes are instant

### Responsive behavior

- With `orientation="auto"` it shows the step row from 420 px wide and a compact "Step 2 of 4 · Team" header with step bars below that
- `orientation="vertical"` lists the steps beside the content
- `scrollContent` keeps the steps and buttons fixed and scrolls only the step; the parent must limit the height, as `WizardModal` does
- The default style puts a white card on a gray tray with the step row above it; the Clean style is one card with step bars on top and a line above the buttons

### Notes for AI

- Each step is `{ id, label, heading?, description?, render, validate?, when?, optional? }`; `validate` returns field errors by name or `null` and may be async
- Inside `render`, `WizardTextInput`, `WizardTagsInput` and `WizardChoiceCards` take a `name` and read the value and the error for it from the wizard; use them instead of wiring `value`, `onChange` and `error` by hand
- `WizardReview` rows with `step` get an Edit link that returns to that step; `success` with `WizardSuccess` replaces the steps after `onComplete` succeeds
- `onComplete` may return a promise; the main button shows `labels.submitting` until it settles and a rejection is shown in the wizard
- `step` and `onStepChange` control the active step by id; `initialStep` only sets the first one
- Use `WizardModal` for the modal version
