import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: "Wizard",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `"use client";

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

const EMAIL = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;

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
      return wrong ? { emails: \`\${wrong} is not an email address\` } : null;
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
          { label: "Workspace", value: values.name, detail: \`agents.app/\${values.slug}\`, step: "workspace" },
          {
            label: "Teammates",
            value: values.emails.length ? \`\${values.emails.length} invites\` : "Just you for now",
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
          <WizardSuccess title={\`\${values.name} is ready\`} description="Your agents can start working.">
            <Button variant="default" size="xs" onClick={reset}>
              Start over
            </Button>
          </WizardSuccess>
        )}
      />
    </div>
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "Use Wizard for multi-step flows: adding a server, creating a rule, configuring an agent. Every step validates before moving on (sync or async), `when` hides conditional steps, `review` appends a summary step, and a rejected `onComplete` is shown in an alert under the step. Steps show as a row from 420px of wizard width and collapse into a compact \"Step 2 of 4\" header below that. `WizardTextInput`, `WizardTagsInput` and `WizardChoiceCards` bind a field to the values and errors by `name`, `WizardReview` lists the answers with Edit buttons back to their steps, and `success` replaces the steps with a `WizardSuccess` view once `onComplete` succeeds. States: at rest the main button says Next (or `labels.next`); a validation that takes longer than 150ms shows a small spinner in the main button without hiding its label; while `onComplete` runs the button keeps its color, shows the spinner and `labels.submitting`, stays focused and ignores clicks; a rejected `onComplete` shows its message and keeps the values; `busy` locks navigation and fields while the host saves; an `optional` step gets a Skip button; the success view replaces the steps. `WizardModal` wraps the same flow in a modal that goes full screen on phones. Pass `nonLinear` when editing existing values: any step can be opened and Finish validates all steps, jumping to the first invalid one. `useWizard` exposes the state machine without the UI.",
      },
      {
        type: "example",
        title: "Wide",
        previewId: "Wizard/wide",
        code: `<Wizard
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
  success={(values) => <WizardSuccess title={\`\${values.name} is added\`} />}
/>`,
      },
      {
        type: "example",
        title: "Narrow",
        previewId: "Wizard/narrow",
        code: `<div style={{ width: 360 }}>
  <Wizard
    steps={steps}
    initialValues={initialValues}
    review={renderReview}
    labels={{ finish: "Add server" }}
    onComplete={saveServer}
  />
</div>`,
      },
      {
        type: "example",
        title: "In a modal",
        previewId: "Wizard/modal",
        code: `<WizardModal
  opened={opened}
  onClose={close}
  title="Add MCP server"
  steps={steps}
  initialValues={initialValues}
  review={renderReview}
  labels={{ finish: "Add server" }}
  onComplete={saveServer}
/>`,
      },
      {
        type: "example",
        title: "Editing (non-linear)",
        previewId: "Wizard/non-linear",
        code: `<Wizard
  nonLinear
  steps={steps}
  initialValues={existingServer}
  review={renderReview}
  labels={{ finish: "Save" }}
  onComplete={updateServer}
/>`,
      },
      {
        type: "example",
        title: "Choice cards open",
        previewId: "Wizard/open",
        code: `<Wizard
  steps={steps}
  initialStep="autonomy"
  initialValues={{ name: "Northwind", slug: "northwind", emails: [], autonomy: "edits" }}
  labels={{ next: "Continue", finish: "Create workspace", submitting: "Creating…" }}
  onComplete={createWorkspace}
/>`,
      },
      {
        type: "example",
        title: "Creating and a rejected finish",
        previewId: "Wizard/finish",
        code: `<Wizard
  steps={steps}
  initialStep="review"
  initialValues={values}
  labels={{ finish: "Create workspace", submitting: "Creating…" }}
  onComplete={async (values) => {
    await createWorkspace(values);
  }}
  success={(values, reset) => <WizardSuccess title={\`\${values.name} is ready\`} />}
/>`,
      },
      {
        type: "example",
        title: "Empty optional field",
        previewId: "Wizard/empty",
        code: `<Wizard
  steps={steps}
  initialStep="team"
  initialValues={{ name: "Northwind", slug: "northwind", emails: [], autonomy: "edits" }}
  labels={{ next: "Continue" }}
  onComplete={createWorkspace}
/>`,
      },
      {
        type: "example",
        title: "Long values at 360px",
        previewId: "Wizard/long",
        code: `<div style={{ width: 360 }}>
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
</div>`,
      },
      {
        type: "example",
        title: "Optional step, cancel and busy",
        previewId: "Wizard/optional",
        code: `<Wizard
  steps={[...steps, { id: "notes", label: "Notes", optional: true, render: () => <WizardTextInput name="notes" label="House rules" /> }]}
  initialValues={{ name: "", slug: "", emails: [], autonomy: "edits", notes: "" }}
  busy={savingDraft}
  onCancel={close}
  onComplete={createWorkspace}
/>`,
      },
      {
        type: "example",
        title: "Vertical",
        previewId: "Wizard/vertical",
        code: `<Wizard orientation="vertical" steps={steps} initialValues={initialValues} onComplete={createWorkspace} />`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  Wizard: {
    whenToUse: [
      "Setup that takes several steps with validation between them – adding a server, creating an agent, onboarding a workspace",
      "Steps that appear or disappear depending on earlier answers, ending in a review before anything is created",
    ],
    whenNotToUse: [
      "Two or three fields – a single form is faster",
      "A single confirmation – use `ConfirmDialog`",
      "Settings people edit in any order and save per section – use `SettingsLayout`",
      "A checklist of tasks people finish over days – use `SetupGuide` or `ProgressTracker`",
      "Ready-made flows already built on it – use `McpServerWizard`, `AgentCreateWizard` or `HookWizard`",
    ],
    keyboard: [
      { keys: ["Enter"], action: "In a field: continues to the next step, or finishes on the last one. A chip field or an open option list handles Enter first" },
      { keys: ["Tab"], action: "Moves through the step row, the fields, then Back, Cancel and the main button" },
      { keys: ["←", "→", "↑", "↓"], action: "In `WizardChoiceCards`: moves between the cards and selects; Enter selects the focused card and continues" },
      { keys: [",", "Space"], action: "In `WizardTagsInput`: adds the typed entry as a chip; Backspace in the empty field removes the last chip" },
    ],
    accessibility: [
      "The steps are an ordered list; the current one has `aria-current=\"step\"`, reachable ones are buttons that jump back, the rest are disabled; a completed step is read as \"Workspace, completed\" (`labels.completed`)",
      "In the compact layout the list stays for screen readers, out of the tab order, while \"Step 2 of 4\" shows on screen",
      "When the step changes, focus moves to the first field of the new step (an input, a chip field or the chosen card); a step without fields, like the review, focuses its heading, and \"Step 2 of 4: Team\" is announced in a polite status region",
      "After a failed Continue, focus moves to the first field with `aria-invalid`; its message is linked by `aria-describedby`",
      "While `onComplete` runs, the main button keeps the focus and is `aria-disabled` and `aria-busy` instead of disabled, so keyboard users do not lose their place",
      "The step content is a `group` labeled by the step title; a failed `onComplete` is shown in an alert",
      "While `busy`, the step fields sit in a disabled `Fieldset` and the buttons are locked",
      "Edit buttons of `WizardReview` are named with their row, \"Edit: Workspace\", when the row `label` is a string",
      "In forced colors the step bars keep their fill (`Highlight` on `GrayText`)",
    ],
    motion: [
      "A new step slides in from the side you are heading to with a short fade: 260ms and 16px in the default style, 360ms and 24px in the Modern style",
      "The content glides to the height of each step; the row with Back and Continue is never clipped",
      "A field that failed validation shakes once; chips of `WizardTagsInput` pop in",
      "In the Modern style each step's thin bar fills in blue as you reach it and a finished step's number turns into a check that draws itself",
      "The highlight of `WizardChoiceCards` glides between cards; the `WizardSuccess` check pops in",
      "With `prefers-reduced-motion` the slides, the height change, the shake, the bar fill and the pending spinner stop; colors still change",
    ],
    responsive: [
      "With `orientation=\"auto\"` it shows the step row from 420 px wide and a compact \"Step 2 of 4 · Team\" header with step bars below that; in the Modern style the bars sit above an uppercase counter",
      "`orientation=\"vertical\"` lists the steps beside the content",
      "`scrollContent` keeps the steps and buttons fixed and scrolls only the step; the parent must limit the height, as `WizardModal` does",
      "On touch screens the steps, fields, buttons and Edit buttons are at least 40px tall",
      "`WizardChoiceCards` stack under 360px of width and sit in a row above it",
      "The default style puts a white card on a gray tray with the step row above it; the Modern style is one card with step bars on top and a hairline above the buttons; inside `WizardModal` the Modern card drops its own edge because the modal already draws one",
    ],
    notesForAi: [
      "Each step is `{ id, label, heading?, description?, render, validate?, when?, optional? }`; `validate` returns field errors by name or `null` and may be async",
      "Inside `render`, `WizardTextInput`, `WizardTagsInput` and `WizardChoiceCards` take a `name` and read the value and the error for it from the wizard; use them instead of wiring `value`, `onChange` and `error` by hand",
      "`WizardReview` rows with `step` get an Edit button that returns to that step; `success` with `WizardSuccess` replaces the steps after `onComplete` succeeds",
      "`onComplete` may return a promise; the main button shows `labels.submitting` with a spinner until it settles and a rejection is shown in the wizard; throw an `Error` with a readable message",
      "`step` and `onStepChange` control the active step by id; `initialStep` only sets the first one; `values` and `onValuesChange` control the answers",
      "Pass `busy` while the host saves a draft; do not unmount the wizard for it",
      "Use `WizardModal` for the modal version; it adds a Cancel button that closes the modal and blocks closing while `onComplete` runs",
      "The step added by `review` has the id `wizard-review`; that id arrives in `onStepChange` and can be passed to `step`",
      "Translate with `labels` (`WizardLabels`, English defaults in `DEFAULT_WIZARD_LABELS`): `back`, `next`, `finish`, `submitting`, `cancel`, `skip`, `review`, `optional`, `edit`, `stepCounter` and `stepAnnouncement` with `{current}`, `{total}`, `{label}`, `error`, `goToStep`, `completed`",
      "A look changes the stepper, card and fields through `--ae-wizard-*` tokens; do not restyle them with selectors",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "Wizard",
      description:
        "Modern look rebuilt on the affectUI stepper: one card on the tool surface, step bars with a 10px uppercase counter and label, the current number in the text accent, 20px padding, a 15px medium heading, 16px between fields, a hairline above a 48px footer, raised Back, Cancel and Skip buttons, choice cards with a tinted highlight, an accent badge and a 14px radio, a review without a border on a raised surface with 12px labels and Edit buttons, a 36px check on a soft success tint on the success view, the compact counter under its bars, and a flat card inside `WizardModal`. Steps slide 24px in 360ms in Modern. In both looks: while `onComplete` runs the main button keeps its color and focus, shows a spinner with the submitting label and is `aria-disabled` instead of disabled; a quick validation no longer flashes a loading state, a slow one shows the spinner after 150ms with the label still visible; going back slides from the left to the end instead of restarting from the right; choice card content sits at the top of the card; the review step focuses its heading instead of the first Edit; completed steps are read as completed; Edit in `WizardReview` is a small button with a hover tint; on touch screens the steps are 40px tall and hover colors apply only to a mouse; step bars stay visible in forced colors. New label `completed` Edit buttons of WizardReview are named with their row, for example Edit: Workspace.",
    },
  ],
  components: ["Wizard"],
};

export const heights: UnitHeights = {
  wizard: "580px",
  "Wizard/open": "600px",
  "Wizard/finish": "560px",
  "Wizard/empty": "480px",
  "Wizard/long": "640px",
  "Wizard/optional": "520px",
  "Wizard/vertical": "520px",
};
