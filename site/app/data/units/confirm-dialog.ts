import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: "ConfirmDialog",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `"use client";

import { useState } from "react";
import { Button, Code } from "@mantine/core";
import { ConfirmDialog } from "@sinups/ai-kit";

export function Example() {
  const [opened, setOpened] = useState(false);
  return (
    <>
      <Button color="red" variant="light" onClick={() => setOpened(true)}>
        Delete rule
      </Button>
      <ConfirmDialog
        opened={opened}
        onClose={() => setOpened(false)}
        title="Delete rule"
        message={<><Code>Bash(npm run test:*)</Code> will be removed from the project settings.</>}
        labels={{ confirm: "Delete" }}
        danger
        onConfirm={() => deleteRule("allow-test")}
      />
    </>
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "Ask for confirmation before a destructive or irreversible action. `onConfirm` may return a promise: the confirm button shows a loader until it settles, the dialog closes on success and shows the rejection message in an alert on failure, so the user can retry or cancel. Name the affected object in `title` and `message`. `danger` makes the confirm button red and moves the initial focus to Cancel. `labels` takes `confirm`, `cancel`, `error` (shown when the rejection has no message) and `close` (the name of the header close button). `modalProps` reaches the Mantine `Modal`, for example `centered`, `size` or `withinPortal`. In the Modern look the dialog is 400px wide and centered, has a close button in the header, shows the title and a grey message as one block and a tinted red confirm button that keeps its full colour while the action runs; below 520px it becomes a bottom sheet with the buttons sharing the row.",
      },
      {
        type: "example",
        title: "Destructive action",
        previewId: "ConfirmDialog/basic",
        code: `<ConfirmDialog
  opened={opened}
  onClose={close}
  title="Delete rule"
  message={<><Code>Bash(npm run test:*)</Code> will be removed from the project settings.</>}
  labels={{ confirm: "Delete" }}
  danger
  onConfirm={deleteRule}
/>`,
      },
      {
        type: "example",
        title: "Without danger",
        previewId: "ConfirmDialog/neutral",
        code: `<ConfirmDialog
  opened={opened}
  onClose={close}
  title="Move rule to user settings"
  message="The rule will apply in every project on this machine."
  labels={{ confirm: "Move" }}
  onConfirm={moveRule}
/>`,
      },
      {
        type: "example",
        title: "Running",
        previewId: "ConfirmDialog/pending",
        code: `<ConfirmDialog
  opened={opened}
  onClose={close}
  title="Delete rule"
  message={<><Code>Bash(npm run test:*)</Code> will be removed from the project settings.</>}
  labels={{ confirm: "Delete" }}
  danger
  onConfirm={() => api.deleteRule(id)}
/>`,
      },
      {
        type: "example",
        title: "Rejected action",
        previewId: "ConfirmDialog/rejected",
        code: `<ConfirmDialog
  opened={opened}
  onClose={close}
  title="Delete rule"
  message={<><Code>Bash(npm run test:*)</Code> will be removed from the project settings.</>}
  labels={{ confirm: "Delete" }}
  danger
  onConfirm={async () => {
    throw new Error(".agent/settings.json is read-only");
  }}
/>`,
      },
      {
        type: "example",
        title: "Title only",
        previewId: "ConfirmDialog/title-only",
        code: `<ConfirmDialog
  opened={opened}
  onClose={close}
  title="Clear this conversation?"
  labels={{ confirm: "Clear" }}
  danger
  onConfirm={clearConversation}
/>`,
      },
      {
        type: "example",
        title: "Long names",
        previewId: "ConfirmDialog/long",
        code: `<ConfirmDialog
  opened={opened}
  onClose={close}
  title="Delete the export of the billing migration review session and every attachment in it"
  message={<><Code>{path}</Code> and 14 attachments will be removed from the workspace.</>}
  labels={{ confirm: "Delete export" }}
  danger
  onConfirm={() => fs.unlink(path)}
/>`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  ConfirmDialog: {
    whenToUse: [
      "Confirming a destructive or irreversible action – deleting a rule, a server, a session",
      "Actions that run a request, where the dialog should wait and show the error if it fails",
    ],
    whenNotToUse: [
      "An action that can be undone – run it at once and offer Undo in a notification instead of asking first",
      "A form or several fields before the action – use `WizardModal` or a Mantine `Modal`",
      "Approving a tool call the agent wants to run – use `ToolApprovalCard` or `ToolApprovalFooter`",
      "Approving a plan – use `PlanApproval`",
      "Undoing chat turns – use `RewindDialog`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves between the buttons, Shift+Tab backwards; focus stays inside the dialog" },
      { keys: ["Enter", "Space"], action: "On the focused button: confirms or cancels" },
      { keys: ["Escape"], action: "Closes the dialog, unless the confirm action is still running" },
    ],
    accessibility: [
      "The dialog is a modal `dialog` named by `title` and described by the body; it is not an `alertdialog`, even with `danger`",
      "With `danger`, Cancel gets the initial focus, so Enter doesn't confirm a destructive action by accident; without `danger`, the confirm button does",
      "While the action runs, the confirm button is `aria-busy` with a loader and focus moves to the dialog itself instead of falling out of it, which shows no focus ring until the action settles; after a failure focus returns to the confirm button",
      "A failed `onConfirm` shows its message in an alert (`role=\"alert\"`) inside the dialog",
      "The header close button is named by `labels.close`; when the dialog closes, focus returns to the element that opened it",
    ],
    motion: [
      "The dialog fades in and rises 6 px from 97% scale over 240 ms on `--ae-ease`, and closes in 150 ms; the scrim fades with it",
      "As a bottom sheet in the Modern look it slides up from below the window instead",
      "Under `prefers-reduced-motion` the kit theme turns modal transitions off",
    ],
    responsive: [
      "Default: a 380px modal near the top of the window. Modern: 400px, centered",
      "Modern below 520px: a bottom sheet across the full width with rounded top corners; Cancel and the confirm button share the row",
      "On touch screens the buttons are at least 40px high and the header close button is 40px square",
      "Long titles, messages and error text wrap, including paths and ids without spaces",
      "Colors, radius and scrim follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Return the promise from `onConfirm`: the dialog closes when it resolves and stays open with the error when it rejects – don't close it yourself in `onConfirm`",
      "Name the affected thing in `title` and `message` – \"Delete rule `Bash(rm *)`\", not \"Are you sure?\"",
      "Set `danger` for deleting, overwriting or revoking; leave it off for moves and other safe confirmations",
      "Outside clicks and Escape are ignored while pending; an outside click closes the dialog at rest, pass `modalProps={{ closeOnClickOutside: false }}` to prevent that",
      "If the parent closes the dialog while the request runs, `onClose` is not called again when it settles",
      "Labels: `labels={{ confirm, cancel, error, close }}`",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "ConfirmDialog",
      description:
        "Modern look: the header close button is back, 16px from the top and 14px from the right edge. The main example is a neutral confirmation over the list it acts on, with the dark main button",
    },
    {
      name: "ConfirmDialog",
      description:
        "Modern look: a 400px centered dialog without a close button, the title 15/22 and a grey 13px message as one block 4px apart, buttons 20px below with an 8px gap, a tinted red confirm button instead of a filled one, and a bottom sheet across the full width below 520px with the buttons sharing the row. Both looks: focus no longer falls out of the dialog while the action runs and returns to the confirm button after a failure; the confirm button is `aria-busy` while pending; the header close button has a name and is disabled while pending; long words in the title, message and error wrap instead of being clipped; closing the dialog from outside during the request no longer calls `onClose` a second time when it settles; on touch screens the header close button is 40px square. New: `modalProps`, `labels.close`, the `ConfirmDialogModalProps` type; 23 --ae-confirm-dialog-* tokens for looks",
    },
  ],
  components: ["ConfirmDialog"],
};

export const heights: UnitHeights = {
  "confirm-dialog": "380px",
  "ConfirmDialog/basic": "320px",
  "ConfirmDialog/neutral": "300px",
  "ConfirmDialog/pending": "320px",
  "ConfirmDialog/rejected": "380px",
  "ConfirmDialog/title-only": "250px",
  "ConfirmDialog/long": "580px",
};
