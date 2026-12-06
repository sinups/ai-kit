import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: "PermissionRulesPanel",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `import { PermissionRulesPanel } from "@sinups/ai-kit";

export function Example() {
  return (
    <PermissionRulesPanel
      rules={rules}
      denials={recentDenials}
      directories={directories}
      knownTools={toolNames}
      onSaveRule={(rule, mode) => (mode === "edit" ? api.updateRule(rule) : api.addRule(rule))}
      onDeleteRule={(rule) => api.deleteRule(rule.id)}
      onMoveRule={(rule, scope) => api.moveRule(rule.id, scope)}
      onAddDirectory={(directory) => api.addDirectory(directory)}
      onRemoveDirectory={(directory) => api.removeDirectory(directory.path)}
    />
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "Manage tool permission rules like `Bash(npm run test:*)`. Tabs split rules into Allow, Ask and Deny with counts (hidden while `loading` or `error` is set), show recently denied tool calls (Allow this opens the rule wizard prefilled from the denial) and additional working directories. Inside a tab rules are grouped by scope (session, local, project, user, read-only policy), and each rule shows a plain-words effect under it. Rules are added or edited in `AddPermissionRuleWizard`, moved between scopes and deleted after a confirmation; omit a callback to hide its action. The panel has no card of its own: put it on a settings page or inside `SettingsModal`. In the Modern look the heading carries the total number of rules, rule patterns are plain monospace text, Allow this on a denial is a quiet secondary button and a summary line closes the panel (\"6 rules · 1 managed by policy\"). States: `loading` shows skeleton rows, `error` an alert with Retry when `onRetry` is set, an empty tab an empty state with Add rule, and a failed row action a dismissible alert.",
      },
      {
        type: "example",
        title: "Wide",
        previewId: "PermissionRulesPanel/wide",
        code: `<PermissionRulesPanel rules={rules} denials={denials} directories={directories} knownTools={tools} onSaveRule={saveRule} onDeleteRule={deleteRule} onMoveRule={moveRule} />`,
      },
      {
        type: "example",
        title: "Narrow",
        previewId: "PermissionRulesPanel/narrow",
        code: `<div style={{ width: 360 }}>
  <PermissionRulesPanel rules={rules} denials={denials} knownTools={tools} onSaveRule={saveRule} onDeleteRule={deleteRule} />
</div>`,
      },
      {
        type: "example",
        title: "Loading, error and empty",
        previewId: "PermissionRulesPanel/states",
        code: `<PermissionRulesPanel rules={[]} loading />
<PermissionRulesPanel rules={[]} error="Could not read .agent/settings.json" onRetry={reload} />
<PermissionRulesPanel rules={[]} denials={[]} onSaveRule={saveRule} />`,
      },
    ],
  },
  {
    name: "PermissionModeSelector",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `"use client";

import { useState } from "react";
import { PermissionModeSelector, type PermissionMode } from "@sinups/ai-kit";

export function Example() {
  const [mode, setMode] = useState<PermissionMode>("default");
  return <PermissionModeSelector value={mode} onChange={setMode} />;
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "Switch the agent permission mode: Default, Accept edits, Plan or Bypass. The description of the selected mode is shown under the control and announced to screen readers, and a dangerous mode (Bypass, or any mode marked `dangerous` in `labels.modes`) adds a warning in words. `variant=\"auto\"` renders a segmented control from `breakpoint` (440 px of its own width by default) and a select below that; `segmented` and `select` force one of them. `variant=\"pills\"` shows the modes as separate grey pills with the selected one raised on the surface with a hairline edge, like an autonomy dial (Always ask, If risky, Full auto): it suits two or three short labels, keeps the radio group and its arrow keys, and wraps pills to a new line when they don't fit. `withLabel={false}` hides the label but keeps it as the accessible name, and `withDescription={false}` hides the description line (it is still announced; the danger warning stays). Props: `value` and `onChange` (controlled, a `PermissionMode`: `default`, `acceptEdits`, `plan`, `bypass`), `modes` (the offered modes, in order), `label` (`Permission mode`), `variant` (`auto`, `segmented`, `pills`, `select`), `breakpoint`, `withLabel`, `withDescription`, `disabled`, `labels` (`PermissionModeSelectorLabels`: `modes` – per-mode `label`, `description` and `dangerous`, and `dangerWarning`; English defaults in `DEFAULT_PERMISSION_MODE_SELECTOR_LABELS`, mode defaults in `PERMISSION_MODES`), `className`, `style`. The selector has no card or header of its own: the main preview puts it in a 470 px card under the agent's name, keeps `variant=\"auto\"` and lowers `breakpoint` to 400 so the segments fit the card's 436 px inner width and a narrow screen gets the select and lists what the agent runs on its own and what it asks about in the chosen mode – that list is your data, built from your tools and the mode. In the Modern look the segments sit in a grey tray and the selected one is raised in white with a shadow.",
      },
      {
        type: "example",
        title: "Segmented",
        previewId: "PermissionModeSelector/segmented",
        code: `<PermissionModeSelector value={mode} onChange={setMode} variant="segmented" />`,
      },
      {
        type: "example",
        title: "Select",
        previewId: "PermissionModeSelector/select",
        code: `<PermissionModeSelector value={mode} onChange={setMode} variant="select" />`,
      },
      {
        type: "example",
        title: "Pills: an autonomy dial with three modes",
        previewId: "PermissionModeSelector/pills",
        code: `<PermissionModeSelector
  variant="pills"
  value={mode}
  onChange={setMode}
  modes={["default", "acceptEdits", "bypass"]}
  withLabel={false}
  withDescription={false}
  label="Autonomy"
  labels={{
    modes: {
      default: { label: "Always ask", description: "Asks before each tool that no rule allows." },
      acceptEdits: {
        label: "If risky",
        description: "Edits files on its own and asks before commands and other tools.",
      },
      bypass: {
        label: "Full auto",
        description: "Runs every tool without asking. Deny rules still apply.",
        dangerous: false,
      },
    },
  }}
/>`,
      },
      {
        type: "example",
        title: "Pills with a dangerous mode selected",
        previewId: "PermissionModeSelector/pills-danger",
        code: `<PermissionModeSelector
  variant="pills"
  value="bypass"
  onChange={setMode}
  modes={["default", "acceptEdits", "bypass"]}
  withLabel={false}
  label="Autonomy"
/>`,
      },
      {
        type: "example",
        title: "Dangerous mode",
        previewId: "PermissionModeSelector/bypass",
        code: `<PermissionModeSelector value="bypass" onChange={setMode} />`,
      },
    ],
  },
  {
    name: "HooksPanel",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `import { HooksPanel } from "@sinups/ai-kit";

export function Example() {
  return (
    <HooksPanel
      hooks={hooks}
      knownTools={toolNames}
      onSave={(hook, mode) => (mode === "edit" ? api.updateHook(hook) : api.addHook(hook))}
      onDelete={(hook) => api.deleteHook(hook.id)}
      onToggle={(hook, enabled) => api.setHookEnabled(hook.id, enabled)}
    />
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "Configure lifecycle hooks such as PreToolUse, PostToolUse, SessionStart or Stop. Every event is a collapsible section with its label, raw event name and the number of hooks; events with hooks start open. Each hook shows its matcher (or its type for events without matchers), the command or prompt, and its scope, and can be switched on and off, edited in `HookWizard` or deleted after a confirmation; each action appears only when its handler is passed. The panel has no card of its own. In the Modern look the heading carries the total number of hooks, zero counts lose their chip and stay readable at the muted text color, a switched-off hook keeps full contrast and shows its state by the switch, matchers are plain monospace text and a summary line closes the panel (\"4 hooks · 1 off\"). States: `loading` shows a placeholder named by `labels.loading` (full-width bars in Default, the same circle-and-two-lines rows as `PermissionRulesPanel` in Modern), `error` an alert with Retry when `onRetry` is set, no hooks an empty state with Add hook, and a failed toggle or delete a dismissible alert.",
      },
      {
        type: "example",
        title: "Wide",
        previewId: "HooksPanel/wide",
        code: `<HooksPanel hooks={hooks} knownTools={tools} onSave={saveHook} onDelete={deleteHook} onToggle={toggleHook} />`,
      },
      {
        type: "example",
        title: "Narrow",
        previewId: "HooksPanel/narrow",
        code: `<div style={{ width: 360 }}>
  <HooksPanel hooks={hooks} onSave={saveHook} onToggle={toggleHook} />
</div>`,
      },
      {
        type: "example",
        title: "Loading, error and empty",
        previewId: "HooksPanel/states",
        code: `<HooksPanel hooks={[]} loading />
<HooksPanel hooks={[]} error="Could not read the hooks settings" onRetry={reload} />
<HooksPanel hooks={[]} onSave={saveHook} />`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  PermissionRulesPanel: {
    accessibility: [
      "Each tab's rules are a `listbox` named after the behavior, with scope groups as `role=\"group\"` labelled by their heading",
      "The tab list carries `aria-label` from `labels.tabs`; in the narrow layout it becomes a `Select` with the same label",
      "Policy rules show a lock badge and the text \"Managed by policy\", and their row has no actions",
      "A row being saved shows a loader labelled with `labels.pending`; a failed action shows an `Alert` whose close button is named by `labels.dismiss`",
      "The count next to the heading is hidden from screen readers because the tabs already announce the counts",
    ],
    responsive: [
      "Below 560 px the tabs turn into a `Select` with counts in the labels, and the directory form wraps onto several lines",
      "Long rules and paths wrap instead of overflowing; a denial's input is cut with an ellipsis",
      "On touch screens rows grow to at least 40 px",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "`rules` is one flat array of `PermissionRule` (`id`, `behavior`, `toolName`, optional `specifier`, `scope`); the panel splits it by behavior and groups by scope itself",
      "Each action appears only when its handler is passed: `onSaveRule`, `onDeleteRule`, `onMoveRule`, `onAddDirectory`, `onRemoveDirectory`",
      "`onSaveRule` gets a second argument, `create` or `edit`; return a promise and a rejection keeps the wizard open with the message",
      "The Recent denials and Workspace tabs exist only when `denials` and `directories` are passed, even as empty arrays; a `tab` or `defaultTab` pointing to a missing tab falls back to Allow",
      "The summary words come from `labels.summaryRule`, `labels.summaryRules` and `labels.summaryPolicy`; translate them together with the other labels",
      "Denial times (`at`, an ISO string) are shown in `locale`, `en` by default; pass the user's locale together with translated labels",
    ],
  },
  AddPermissionRuleWizard: {
    notesForAi: [
      "Control it with `opened` and `onClose`; `onSubmit` receives a complete `PermissionRule` with an id from `createId` or the edited rule's id",
      "An `initialRule` with `id` puts the wizard in edit mode – title and finish button change to the edit labels",
      "Pass the tools your agent really has as `knownTools`; unknown tool names get a warning under the field",
      "Step headings and their lines come from `labels.*Heading` and `labels.*Description` and become the step header of `Wizard`; they are shown in the Modern look only (`--ae-permission-rule-wizard-intro-display`), so translate them together with the other labels",
      "The review table lists the effect, rule, behavior and scope; in Modern each row has an Edit button back to its step (`--ae-permission-rule-wizard-review-edit-display`)",
      "The `policy` scope is never offered by default; change the list with `scopes` and the preselected one with `defaultScope`. When `defaultScope` is not in `scopes`, the first offered scope is preselected",
    ],
  },
  HooksPanel: {
    accessibility: [
      "Events are a Mantine `Accordion`; each header shows the event label, its raw name and the number of hooks",
      "Each enable switch has an `aria-label` that names the hook, such as \"Enabled: Bash\"",
      "The command and prompt icons carry `aria-label`s, and a disabled hook shows its switch off; Default also dims the row, Modern keeps its text at full contrast",
      "The loading placeholder is a `role=\"status\"` `aria-busy` container named by `labels.loading`; a failed action shows an `Alert` whose close button is named by `labels.dismiss`",
      "The count next to the heading is hidden from screen readers because every event header already says how many hooks it has",
      "The Add hook button inside an event is named with that event, such as \"Add hook: Before tool use\"; the one next to the heading keeps the plain label",
    ],
    notesForAi: [
      "`hooks` is a flat array of `HookConfig` (`id`, `event`, `type`, `command` or `prompt`, `scope`, optional `matcher`, `timeout`, `enabled`)",
      "A hook is enabled unless `enabled` is `false`; without `onToggle` the switch is read-only",
      "Events with hooks open by default; pass `defaultExpanded` to choose which ones",
      "Handlers can return promises – the row shows a loader while they run, and `onSave` gets `create` or `edit` as its second argument",
      "The summary words come from `labels.summaryHook`, `labels.summaryHooks` and `labels.summaryDisabled`",
      "Row menu items publish `data-action` `edit` and `delete` for tests and analytics",
      "Add hook next to the heading is a secondary button, as the create buttons of `McpServerList`, `SkillCatalog` and `AgentList`; with no hooks yet it moves into the empty state as the one filled button",
    ],
    responsive: [
      "Fills its container; matchers are cut with an ellipsis and commands keep to one line",
      "The command or prompt icon sits on the look's tile: a bare 16 px glyph in Default, a 24 px surface in Modern like the server rows of `McpServerList`; it is the `EntityListItem` look tile (`iconTile=\"look\"`), colored by `--ae-entity-list-icon-tile-color` (`--ae-hooks-panel-icon-color` is a deprecated alias)",
      "Add hook next to the heading is the `light` variant in Default and the raised control surface in Modern through the shared `--ae-entity-list-create-*` tokens; `--ae-hooks-panel-add-*` are deprecated aliases that win over them",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
  },
  PermissionModeSelector: {
    whenToUse: [
      "Letting people pick how freely the agent runs tools in this session: default, accept edits, plan or bypass",
      "A settings row or a composer toolbar popover that needs the mode with its explanation",
      "An autonomy dial at the top of an agent card (Always ask, If risky, Full auto) – `variant=\"pills\"` with your own labels",
    ],
    accessibility: [
      "The segmented control and the pills are one radio group labelled by `label` through `aria-labelledby`; with `withLabel={false}` the label stays in the page for screen readers only",
      "The select uses the label as its name, visible or hidden",
      "The description of the selected mode is an `aria-live=\"polite\"` region, so a change is announced, also when `withDescription={false}` hides it",
      "A dangerous mode adds a red warning `Alert` in words under the control; in `pills` the selected pill also turns light red with red text, while `segmented` and `select` keep their usual neutral look",
      "In forced colors the selected pill keeps an outline from the system highlight color",
    ],
    keyboard: [
      { keys: ["Left", "Right"], action: "In the segmented control and the pills: moves to the next or previous mode and selects it" },
      { keys: ["Up", "Down"], action: "In the select: moves through modes while the dropdown is open" },
      { keys: ["Enter"], action: "In the select: opens the dropdown or picks the highlighted mode" },
    ],
    motion: [
      "The segmented control's indicator slides to the selected mode over 320 ms on the kit curve; with `prefers-reduced-motion` it moves instantly",
      "In `pills` the raised surface slides from pill to pill the same way and passes under the grey pills",
    ],
    responsive: [
      "With `variant=\"auto\"` it is a segmented control from `breakpoint` (440 px of its own width by default) and a select below that; lower `breakpoint` in a narrow card when your mode labels are short",
      "On touch screens the segments and the select are at least 40 px tall",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Controlled only: `value` is a `PermissionMode` and `onChange` returns the new one",
      "Limit the offered modes with `modes`, for example drop `bypass` outside a sandbox",
      "Rename modes or change their descriptions through `labels.modes`; set `dangerous` there to show the warning for your own risky mode",
      "It has no card, header or list of capabilities: compose them around it (a `Paper variant=\"card\"` about 470 px wide, the agent name, then the selector and what runs without asking in the chosen mode), as the main preview does",
      "The four default modes need about 440 px of width as segments, or `Accept edits` is cut; in a narrower card keep `auto` (it shows the select), offer fewer `modes`, or lower `breakpoint` only when your labels are shorter",
      "While `auto` measures its width on the first render the control is hidden for one frame; pass `variant` when the width is known",
      "`variant=\"pills\"` is never picked by `auto`; use it with two or three short labels. Map your autonomy levels onto modes through `modes` and `labels.modes` (for example Always ask → `default`, If risky → `acceptEdits`, Full auto → `bypass`) and set `dangerous: false` on a mode when your card explains the risk itself",
      "For a dial without a visible field label pass `withLabel={false}` and a meaningful `label` (`Autonomy`): it still names the radio group",
      "`withDescription={false}` only hides the line: the description is still announced when the mode changes. When you rename a mode in `labels.modes`, also pass its `description` in your words, or a screen reader hears the built-in text of the mode (\"Skip all permission prompts…\" for a Full auto pill)",
      "A selected `dangerous` mode always shows the red warning `Alert` under the control. Only `pills` also colors the control itself (a light red raised pill with a red edge and red text); in `segmented` and `select` the selected mode looks like any other. `dangerous: false` turns off both",
    ],
  },
  HookWizard: {
    notesForAi: [
      "Control it with `opened` and `onClose`; `onSubmit` receives a complete `HookConfig`; a rejected promise keeps the wizard open with the message",
      "The matcher step appears only for events that support matchers (PreToolUse, PostToolUse)",
      "Step headings and their lines come from `labels.*Heading` and `labels.*Description` and become the step header of `Wizard`; they are shown in the Modern look only (`--ae-hook-wizard-intro-display`)",
      "The review table lists the answers with the example input the hook receives below it; in Modern each row has an Edit button back to its step (`--ae-hook-wizard-review-edit-display`)",
      "The matcher field opens its tool list on focus and carries `data-opens-list-on-focus`, so the wizard does not focus it when the step opens: the step heading takes the focus in Modern, the step itself in Default; Tab reaches the field",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "PermissionRulesPanel",
      description:
        "Modern look: Add rule is the shared create button (`EntityListCreateButton`), raised like Add hook, New agent and Add server, instead of the ink primary button. Default keeps the filled button",
    },
    {
      name: "HookWizard",
      description:
        "Fix in both looks: the selected radio of a choice card follows the kit primary color like a plain `Radio`, through the kit theme. In Modern it is the ink dot (it was the raw Mantine blue); in Default dark it is the darker dark-scheme blue; Default light is unchanged",
    },
    {
      name: "PermissionModeSelector",
      description:
        "Docs: the notes no longer claim a red segment in `segmented` – only `pills` colors a dangerous mode, and the warning Alert always carries the danger; new example of pills with a dangerous mode selected",
    },
    {
      name: "PermissionRulesPanel",
      description:
        "Modern look on the affectUI memory panel: a 15px heading with the number of rules (hidden when there are none), a 12px description, rule patterns as plain monospace text, Allow this on a denial as a secondary surface button instead of a blue tint, and a summary line under the lists. In both looks: the close button of the action error now dismisses it and is named by the new label `dismiss`; a `tab` or `defaultTab` that points to a hidden tab falls back to Allow instead of showing nothing; tab counts are hidden while `loading` or `error` is set instead of showing 0. New labels `dismiss`, `summaryRule`, `summaryRules`, `summaryPolicy`",
    },
    {
      name: "HooksPanel",
      description:
        "Modern look on the affectUI memory panel: a 15px heading with the number of hooks, a zero count without a chip at the muted text color, matchers as plain monospace text, quiet Add hook buttons inside events, a left-aligned empty event line and a summary line under the events. Loading rows in Modern match `PermissionRulesPanel`. In both looks the close button of the action error now dismisses it and the loading placeholder is a status named by the new label `loading`. New labels `summaryHook`, `summaryHooks`, `summaryDisabled`, `loading`. In both looks the Add hook button inside an event is named with that event for screen readers (\"Add hook: Before tool use\")",
    },
    {
      name: "HooksPanel",
      description:
        "Deprecated: Settings lists share one create button and one icon tile: Add hook next to the heading reads the shared `--ae-entity-list-create-*` tokens, and the hook icon is the `EntityListItem` look tile (`iconTile=\"look\"`) instead of a private copy. Row menu items publish `data-action` `edit` and `delete`. `--ae-hooks-panel-add-*` and `--ae-hooks-panel-icon-color` are deprecated aliases that still win when a look sets them. No visible change in either look",
    },
    {
      name: "HooksPanel",
      description:
        "Default change: Settings coherence: Add hook next to the heading is a secondary button like the other settings lists – `light` in Default (was filled), the raised control surface in Modern (was filled black) through `--ae-hooks-panel-add-*`; the empty state keeps a filled Add hook. The hook icon sits on the look's tile (24 px in Modern, unchanged bare glyph in Default). In Modern a hook row is 44 px like the other rows (was 45: the command line had its own line height)",
    },
    {
      name: "AddPermissionRuleWizard",
      description:
        "Modern look (affectUI stepper form): every step opens with a heading and a line under it, the selected behavior is marked by the primary radio instead of a green, yellow or red one, the review is a card with a 96 px label column, rule pattern in plain monospace and rows divided by hairlines, and rule examples have the control radius. A step heading sits one content gap above the first field. New labels `behaviorHeading`, `behaviorDescription`, `ruleHeading`, `ruleDescription`, `scopeHeading`, `scopeDescription`, `reviewHeading`, `reviewDescription`. When `defaultScope` is not among `scopes`, the first offered scope is preselected instead of a scope the step does not show. Settings flow made one in Modern: the step header is the one of `Wizard`, the review rows have Edit buttons back to their step, choice cards take the kit card radius and fields the form gap (new tokens `--ae-permission-rule-wizard-review-edit-display`, `-choice-radius`, `-field-gap`). Default looks as before. In both looks the rule list no longer opens over the buttons when the step opens: the field is not focused, Tab reaches it",
    },
    {
      name: "HookWizard",
      description:
        "Modern look (affectUI stepper form): every step opens with a heading and a line under it, and the review is a card with a 96 px label column, no grey label background and the command or prompt in plain monospace. A step heading sits one content gap above the first field. New labels `eventHeading`, `eventDescription`, `matcherHeading`, `matcherDescription`, `actionHeading`, `actionDescription`, `scopeHeading`, `scopeDescription`, `reviewHeading`, `reviewDescription`. Settings flow made one in Modern: the step header is the one of `Wizard`, the review rows have Edit buttons back to their step, choice cards take the kit card radius and fields the form gap (new tokens `--ae-hook-wizard-review-edit-display`, `-choice-radius`, `-field-gap`). Default looks as before. In both looks the matcher list no longer opens over the buttons when the step opens: the field is not focused, Tab reaches it",
    },
    {
      name: "PermissionRuleInput",
      description:
        "Modern look: the unknown tool and broad rule warning uses the kit warning color. New prop `openOnFocus` (`true` by default): pass `false` when the host focuses the field itself, so the suggestions open only on click or typing",
    },
    {
      name: "PermissionModeSelector",
      description:
        "Modern look: the description of the selected mode has a 16px line height, and the segments sit in a grey tray with the selected one raised in white (the kit `tray` segmented variant, no change in Default). New optional prop `breakpoint` – the width from which `variant=\"auto\"` shows the segments, 440 by default. New `variant=\"pills\"`: separate grey pills with the selected one raised, like the affectUI autonomy dial; new optional props `withLabel` and `withDescription` (both `true` by default). In `pills` a selected `dangerous` mode shows a light red pill with a red edge and red text (before, the raised pill covered the red and the mode looked like the others); new token `permission-mode-pill-danger-bg`. Default and the other variants are unchanged",
    },
    {
      name: "PermissionRulesPanel",
      description:
        "New `locale` prop for the times of Recent denials. Default change: the times are written in `en` by default instead of the browser locale, so the server render and the browser show the same text; pass the user's locale for local formats",
    },
  ],
  components: [
    "PermissionRulesPanel",
    "HooksPanel",
    "AddPermissionRuleWizard",
    "HookWizard",
    "PermissionRuleInput",
    "PermissionModeSelector",
  ],
};

export const heights: UnitHeights = {
  "PermissionRulesPanel/states": "540px",
  "HooksPanel/states": "540px",
  "hooks-panel": "clamp(930px, calc(1090px - 13vw), 1045px)",
  "HooksPanel/wide": "1040px",
  "HooksPanel/narrow": "1160px",
  "PermissionModeSelector/bypass": "320px",
  "PermissionModeSelector/pills": "260px",
  "PermissionModeSelector/pills-danger": "260px",
  "permission-mode-selector": "620px",
};
