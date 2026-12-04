"use client";

import { useState, type ReactNode } from "react";
import { Button, SegmentedControl, Switch } from "@mantine/core";
import {
  Wizard,
  WizardChoiceCards,
  WizardReview,
  WizardSuccess,
  WizardTagsInput,
  WizardTextInput,
  type WizardStep,
} from "@sinups/ai-kit";
import { noop, PreviewControls, wait } from "@/app/components/previews/frames";

type Workspace = { name: string; slug: string; emails: string[]; autonomy: string; notes: string };

const AUTONOMY = [
  { value: "ask", title: "Ask first", description: "Every tool call waits for approval" },
  {
    value: "edits",
    title: "Auto-edit",
    badge: "Recommended",
    description: "Edits files, asks before commands",
  },
  { value: "full", title: "Full auto", description: "Runs everything in a sandbox" },
];

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const INITIAL: Workspace = {
  name: "Northwind",
  slug: "northwind",
  emails: [],
  autonomy: "edits",
  notes: "",
};

const LONG: Workspace = {
  name: "Northwind Platform Engineering and Developer Experience",
  slug: "northwind-platform-engineering-developer-experience",
  emails: [
    "maya.kowalczyk@northwind.studio",
    "jonathan.oyelaran-whitfield@northwind.studio",
    "li.wei@northwind.studio",
  ],
  autonomy: "full",
  notes: "",
};

function reviewRows(values: Workspace) {
  return (
    <WizardReview
      rows={[
        {
          label: "Workspace",
          value: values.name,
          detail: `agents.app/${values.slug}`,
          step: "workspace",
        },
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
  );
}

function buildSteps({ withNotes = false }: { withNotes?: boolean } = {}): WizardStep<Workspace>[] {
  return [
    {
      id: "workspace",
      label: "Workspace",
      heading: "Name your workspace",
      description: "This is where your agents and their sessions live.",
      validate: async (values) => {
        await wait(400);
        return {
          name: values.name.trim() ? "" : "Enter a name",
          slug: /^[a-z0-9-]+$/.test(values.slug) ? "" : "Lowercase letters, numbers and dashes",
        };
      },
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
    ...(withNotes
      ? [
          {
            id: "notes",
            label: "Notes",
            heading: "Anything agents should know?",
            description: "Shown at the start of every session.",
            optional: true,
            render: () => (
              <WizardTextInput name="notes" label="House rules" placeholder="Run tests before a commit" />
            ),
          } satisfies WizardStep<Workspace>,
        ]
      : []),
    {
      id: "review",
      label: "Review",
      heading: "Review and create",
      description: "Everything can be changed later in settings.",
      render: ({ values }) => reviewRows(values),
    },
  ];
}

const STEPS = buildSteps();
const STEPS_WITH_NOTES = buildSteps({ withNotes: true });

function Frame({ children, narrow = false }: { children: ReactNode; narrow?: boolean }) {
  return (
    <div className={narrow ? "mx-auto w-[360px] max-w-full p-4" : "mx-auto w-full max-w-[520px] p-4"}>
      {children}
    </div>
  );
}

function success(values: Workspace, reset: () => void) {
  return (
    <WizardSuccess title={`${values.name} is ready`} description="Your agents can start working.">
      <Button variant="default" size="xs" onClick={reset}>
        Start over
      </Button>
    </WizardSuccess>
  );
}

function OpenPreview() {
  return (
    <Frame>
      <Wizard
        steps={STEPS}
        initialStep="autonomy"
        initialValues={INITIAL}
        labels={{ next: "Continue", finish: "Create workspace", submitting: "Creating…" }}
        onComplete={() => wait(900)}
        success={success}
      />
    </Frame>
  );
}

function FinishPreview() {
  const [outcome, setOutcome] = useState<"succeeds" | "fails">("fails");
  return (
    <div className="w-full">
      <PreviewControls justify="flex-start">
        <SegmentedControl
          size="xs"
          value={outcome}
          onChange={(value) => setOutcome(value as "succeeds" | "fails")}
          data={[
            { value: "fails", label: "Server fails" },
            { value: "succeeds", label: "Server succeeds" },
          ]}
        />
      </PreviewControls>
      <Frame>
        <Wizard
          key={outcome}
          steps={STEPS}
          initialStep="review"
          initialValues={INITIAL}
          labels={{ next: "Continue", finish: "Create workspace", submitting: "Creating…" }}
          onComplete={async () => {
            await wait(1800);
            if (outcome === "fails") {
              throw new Error("The workspace URL is already taken");
            }
          }}
          success={success}
        />
      </Frame>
    </div>
  );
}

function LongPreview() {
  return (
    <Frame narrow>
      <Wizard
        steps={STEPS}
        initialStep="review"
        initialValues={LONG}
        labels={{ next: "Continue", finish: "Create workspace", submitting: "Creating…" }}
        onComplete={() => wait(900)}
        success={success}
      />
    </Frame>
  );
}

function EmptyPreview() {
  return (
    <Frame>
      <Wizard
        steps={STEPS}
        initialStep="team"
        initialValues={INITIAL}
        labels={{ next: "Continue", finish: "Create workspace", submitting: "Creating…" }}
        onComplete={() => wait(900)}
        success={success}
      />
    </Frame>
  );
}

function OptionalPreview() {
  const [busy, setBusy] = useState(false);
  return (
    <div className="w-full">
      <PreviewControls justify="flex-start">
        <Switch
          size="xs"
          label="Saving a draft (busy)"
          checked={busy}
          onChange={(event) => setBusy(event.currentTarget.checked)}
        />
      </PreviewControls>
      <Frame>
        <Wizard
          steps={STEPS_WITH_NOTES}
          initialStep="notes"
          initialValues={INITIAL}
          busy={busy}
          labels={{ next: "Continue", finish: "Create workspace", submitting: "Creating…" }}
          onCancel={noop}
          onComplete={() => wait(900)}
          success={success}
        />
      </Frame>
    </div>
  );
}

function VerticalPreview() {
  return (
    <div className="mx-auto w-full max-w-[720px] p-4">
      <Wizard
        orientation="vertical"
        steps={STEPS}
        initialValues={INITIAL}
        labels={{ next: "Continue", finish: "Create workspace", submitting: "Creating…" }}
        onComplete={() => wait(900)}
        success={success}
      />
    </div>
  );
}

export function renderWizardPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "Wizard/open":
      return <OpenPreview />;
    case "Wizard/finish":
      return <FinishPreview />;
    case "Wizard/empty":
      return <EmptyPreview />;
    case "Wizard/long":
      return <LongPreview />;
    case "Wizard/optional":
      return <OptionalPreview />;
    case "Wizard/vertical":
      return <VerticalPreview />;
    default:
      return undefined;
  }
}
