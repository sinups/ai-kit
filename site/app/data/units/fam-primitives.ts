import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: "SettingsModal",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `"use client";

import { useState } from "react";
import { Button, Switch } from "@mantine/core";
import { SettingRow, SettingsModal, SettingsSection, type SettingsNavItem } from "@sinups/ai-kit";

const sections: SettingsNavItem[] = [
  { id: "general", label: "General" },
  { id: "models", label: "Models", description: "Default model and limits", group: "Agent" },
  { id: "mcp", label: "MCP servers", group: "Integrations", fill: true },
];

export function Example() {
  const [opened, setOpened] = useState(false);
  const [activeId, setActiveId] = useState("general");

  return (
    <>
      <Button onClick={() => setOpened(true)}>Settings</Button>
      <SettingsModal
        opened={opened}
        onClose={() => setOpened(false)}
        sections={sections}
        activeId={activeId}
        onActiveIdChange={setActiveId}
        withSearch
      >
        <SettingsSection title="Conversations">
          <SettingRow label="Stream responses" control={<Switch defaultChecked />} />
        </SettingsSection>
      </SettingsModal>
    </>
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "Use SettingsModal when settings open over the current screen instead of on their own route. It renders SettingsLayout inside a Mantine Modal with a fixed height, so switching sections does not resize the dialog. It accepts every SettingsLayout prop except `title`, which becomes the modal title (`Settings` by default). `size` sets the width (`70rem` by default); below `fullScreenQuery` (`(max-width: 48em)` by default) the modal goes full screen and the layout switches to its narrow form with a section picker. Sections with `fill: true` get the full height without the layout scroll area, which suits panels that scroll themselves, such as McpSettingsPanel or MemoryPanel. The navigation already names the open section, so a `SettingsSection` title inside names the group of rows (`Conversations`), not the section again.",
      },
      {
        type: "example",
        title: "Modal",
        previewId: "SettingsModal/basic",
        code: `<SettingsModal
  opened={opened}
  onClose={close}
  sections={sections}
  activeId={activeId}
  onActiveIdChange={setActiveId}
  withSearch
>
  <SettingsSection title="Defaults">
    <SettingRow label="Default model" description="Used for new conversations" control={<Select data={models} />} />
    <SettingRow label="Stream responses" control={<Switch defaultChecked />} />
  </SettingsSection>
</SettingsModal>`,
      },
      {
        type: "example",
        title: "Whole settings area: agents, skills, MCP, permissions, hooks, memory and usage",
        previewId: "SettingsModal/area",
        code: `const LIST_WIDTH = 300;

const sections: SettingsNavItem[] = [
  { id: "general", label: "General" },
  { id: "agents", label: "Agents", group: "Agent", fill: true },
  { id: "skills", label: "Skills", group: "Agent", fill: true },
  { id: "mcp", label: "MCP servers", group: "Integrations", fill: true },
  { id: "permissions", label: "Permissions", group: "Agent" },
  { id: "hooks", label: "Hooks", group: "Agent" },
  { id: "memory", label: "Memory", group: "Agent", fill: true },
  { id: "usage", label: "Usage", group: "Account" },
];

<SettingsModal opened={opened} onClose={close} sections={sections} activeId={activeId} onActiveIdChange={setActiveId}>
  {activeId === "general" && (
    <SettingsSection title="Conversations">
      <SettingRow label="Stream responses" control={<Switch defaultChecked />} />
    </SettingsSection>
  )}
  {activeId === "agents" && (
    <AgentsSettingsPanel
      listWidth={LIST_WIDTH}
      agents={agents}
      catalog={toolCatalog}
      models={models}
      onCreate={createAgent}
      onUpdate={updateAgent}
      onDelete={deleteAgent}
    />
  )}
  {activeId === "skills" && <SkillsSettingsPanel listWidth={LIST_WIDTH} skills={skills} onToggle={toggleSkill} />}
  {activeId === "mcp" && <McpSettingsPanel listWidth={LIST_WIDTH} servers={servers} onAdd={addServer} />}
  {activeId === "permissions" && (
    <Stack gap="lg">
      <PermissionModeSelector value={mode} onChange={setMode} />
      <PermissionRulesPanel rules={rules} denials={denials} directories={directories} onSaveRule={saveRule} onDeleteRule={deleteRule} />
    </Stack>
  )}
  {activeId === "hooks" && <HooksPanel hooks={hooks} onSave={saveHook} onDelete={deleteHook} onToggle={toggleHook} />}
  {activeId === "memory" && <MemoryPanel files={files} onSave={saveFile} onCreate={createFile} style={{ height: "100%" }} />}
  {activeId === "usage" && <UsagePanel withSurface={false} period={period} onPeriodChange={setPeriod} summary={summary} limits={limits} models={usage} daily={daily} />}
</SettingsModal>`,
      },
    ],
  },
  {
    name: "KeyValueEditor",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `"use client";

import { useState } from "react";
import { KeyValueEditor, headerKeyValidator, type KeyValuePair } from "@sinups/ai-kit";

export function Example() {
  const [env, setEnv] = useState<KeyValuePair[]>([
    { id: "1", key: "DATABASE_URL", value: "postgres://localhost:5432/app" },
    { id: "2", key: "API_KEY", value: "sk-live-123", secret: true },
  ]);
  const [headers, setHeaders] = useState<KeyValuePair[]>([]);
  return (
    <>
      <KeyValueEditor value={env} onChange={setEnv} addLabel="Add variable" allowSecrets />
      <KeyValueEditor value={headers} onChange={setHeaders} keyPlaceholder="Header" validateKey={headerKeyValidator} allowSecrets />
    </>
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "Edit environment variables or HTTP headers. The editor is controlled: `value` is the list of `{ id, key, value, secret? }` rows and `onChange` gets the whole new list after every edit. Keys are validated as you type – a value without a key, a key used twice (exact match) and whatever `validateKey` rejects (`envKeyValidator` by default, `headerKeyValidator` for headers) show an error under the key. With `allowSecrets` every row gets a lock button that switches the value to a password field. Pasting `.env` text or `Header: value` lines into a key field expands into rows, up to `maxRows`. Adding a row moves focus to its key; removing a row moves focus to the Remove button of the next row, of the previous one, or to the add button when the list becomes empty, so a touch screen does not open the keyboard after a delete. Key and value stack when the editor is narrower than 440px. In the Modern look the rows sit in a light well and the add action is a quiet full-width row; Default is unchanged. `parseKeyValueText` is exported for imports from files.",
      },
      {
        type: "example",
        title: "Environment variables",
        previewId: "KeyValueEditor/env",
        code: `<KeyValueEditor value={env} onChange={setEnv} keyPlaceholder="Name" addLabel="Add variable" allowSecrets />`,
      },
      {
        type: "example",
        title: "Headers",
        previewId: "KeyValueEditor/headers",
        code: `<KeyValueEditor
  value={headers}
  onChange={setHeaders}
  keyPlaceholder="Header"
  addLabel="Add header"
  validateKey={headerKeyValidator}
  allowSecrets
/>`,
      },
      {
        type: "example",
        title: "Empty, errors, limit and disabled",
        previewId: "KeyValueEditor/states",
        code: `<KeyValueEditor
  value={headers}
  onChange={setHeaders}
  keyPlaceholder="Header"
  addLabel="Add header"
  validateKey={headerKeyValidator}
  allowSecrets
  maxRows={2}
  disabled={readOnly}
/>`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  SettingsLayout: {
    motion: ["It has no motion of its own; the narrow section picker opens with the theme's menu motion"],
    responsive: [
      "Measures its own width: from `breakpoint` (720 px) the navigation sits beside the content, below it becomes a picker above the content",
      "It stays hidden until the first measurement, so the layout doesn't jump",
      "`SettingRow` puts the control beside the label from 480 px of row width and under it when narrower; on touch the theme makes controls 40 px tall",
      "Modern: the title and the navigation group labels become uppercase eyebrows, a section that stands alone is a 15/24 medium block title, while sections that share a page are labels of their group of rows at 13/20 medium, so a page has one heading, every section after the first starts 24 px lower so its heading reads as a new group (the gap and the heading size see `SettingsSection` elements only as direct siblings: a section wrapped in its own `div` gets no extra gap and counts as standing alone, so every wrapped section gets the 15/24 title), and the description sits right under each row label; Default keeps its sizes",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "It is controlled: keep `activeId` in state and render the active section's content as `children`",
      "Sections are `{ id, label, icon?, description?, badge?, group?, disabled?, fill? }`; `group` adds headings",
      "Use `fill` for sections that scroll themselves, such as a `MasterDetail` list",
      "The layout draws no card of its own – put it in a page, a `SettingsModal` or a host panel; give the parent a height",
      "One heading per section: don't add a `SettingsSection` title that repeats the navigation label of a section with a single group",
      "Render `SettingsSection` elements as direct siblings; for conditional sections use `{cond && <SettingsSection …/>}` instead of wrapping each in a `div`, or Modern loses the gap between groups and gives every section the 15/24 heading of a section that stands alone",
    ],
  },
  SettingsModal: {
    responsive: [
      "`70rem` wide by default; full screen below `fullScreenQuery`, `(max-width: 48em)` by default",
      "Inside, the layout switches between side navigation and section picker by its own width",
      "A line separates the modal header from the layout: 1 px in Default, a 0.5 px hairline in Modern",
      "The modal title is 14/20 medium in Default and a 15/22 medium dialog title in Modern",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    keyboard: [
      { keys: ["Escape"], action: "Closes the modal; focus returns to the button that opened it" },
      { keys: ["Tab"], action: "Moves through the close button, the navigation and the content; focus stays inside the modal" },
      { keys: ["Enter", "Space"], action: "On a section: opens it" },
    ],
    accessibility: [
      "A Mantine `Modal` titled by `title`, `Settings` by default, with its focus trap",
      "The close button is named by `closeLabel`, `Close settings` by default",
      "Inside, the navigation is a labeled `nav` landmark with `aria-current` on the active section",
    ],
    notesForAi: [
      "Takes every `SettingsLayout` prop plus `opened`, `onClose`, `size`, `fullScreenQuery` and `closeLabel`",
      "For the whole settings area put `AgentsSettingsPanel`, `SkillsSettingsPanel` and `McpSettingsPanel` in sections with `fill: true`: each brings its own list and detail, draws no card and fills the modal body; give them one `listWidth` so the divider stays in place between sections. Below 720px of panel width, and full screen on a phone, each shows one pane with a back button. `MemoryPanel` is a list and detail too and takes `fill: true`; `PermissionModeSelector` with `PermissionRulesPanel`, `HooksPanel` and `UsagePanel` go in ordinary sections and scroll with the body – pass `withSurface={false}` to `UsagePanel` so it does not draw a card inside the modal. In the Modern look every list here adds items with the same raised create button (New agent, Add server, Add rule, Add hook, New file)",
      "Do not nest `ModelSettingsPanel` in a section: it is a `SettingsLayout` with its own navigation; put `EffortSelector`, `OutputStylePicker`, `UsagePanel` or `StatusPanel` into plain sections instead",
      "Keep `activeId` outside the modal if the last opened section should survive closing it",
    ],
  },
  ChatInspectorLayout: {
    responsive: [
      "Measures its own width: below `breakpoint` (900 px), or with `compact`, the inspector moves into a drawer",
      "When wide, the inspector takes `defaultSize` percent of the width and can be dragged; dragging it below 240 px closes it",
      "The tab line and the splitter follow the theme divider, like the chat header border: 1 px `--ae-border` in Default, a 0.5 px `--ae-divider` hairline in Modern",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
  },
  KeyValueEditor: {
    whenToUse: [
      "Environment variables of an MCP server or a hook",
      "HTTP headers and other name–value pairs, some of them secret",
    ],
    whenNotToUse: [
      "Showing values read-only – use `SchemaValues`",
      "Fields described by a JSON schema – use `ElicitationForm`",
      "A single secret such as an API key – use a Mantine `PasswordInput`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves through key, value, secret and remove controls row by row" },
      {
        keys: ["Enter", "Space"],
        action:
          "On Add: adds a row and moves focus to its key field. On Remove: removes the row and moves focus to the Remove button of the next row, of the previous one, or to Add when the list is empty",
      },
    ],
    accessibility: [
      "Each input is labeled with its placeholder and row number, for example `Key 2`",
      "The secret toggle has `aria-pressed`; secret values use a password input",
      "Key errors are shown under the field through the input `error`",
      "Focus never falls back to the page after a row is removed: it lands on a neighbouring Remove button, never in a field, so a touch screen does not open its keyboard",
    ],
    motion: ["It has no motion of its own; errors appear with the theme's field message motion"],
    responsive: [
      "Key and value sit side by side from 440 px of container width and stack below it (container grid)",
      "Modern: the rows sit in a 3% well with a hairline edge, 12 px apart so stacked pairs stay distinct, and the add action is a quiet full-width row; an empty editor drops the well and shows only that row; Default keeps the tinted add button",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "`value` is `{ id, key, value, secret? }[]` and `onChange` gets the full list; create rows with `createKeyValuePair`",
      "Pasting `.env` text into a key field expands it into rows",
      "Empty and duplicate keys are always reported; duplicates are compared exactly, so `Accept` and `accept` are two keys; the default `validateKey` is `envKeyValidator` – pass `headerKeyValidator` for headers",
    ],
  },
  SchemaView: {
    accessibility: [
      "Expand buttons are labeled `Expand <name>` or `Collapse <name>` and carry `aria-expanded`",
      "Wide layouts use a real table with column headers",
      "Required parameters show a `required` badge, not only a color",
      "On touch the expand buttons get a 40 px target from the theme",
    ],
    motion: [
      "The chevron turns over 360 ms on the kit curve when a row opens; it turns instantly under `prefers-reduced-motion`",
    ],
    responsive: [
      "Measures its own width: from `breakpoint` (560 px) a table, below it stacked rows",
      "In the table a parameter name wraps only between words; in stacked rows a long type moves under the name instead of squeezing it, so short names never break letter by letter",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
  },
  SchemaValues: {
    accessibility: [
      "Expand buttons carry `aria-expanded`; reveal buttons are labeled `Show value: <name>` or `Hide value: <name>` and carry `aria-pressed`",
      "Show more and Show less carry `aria-expanded` and answer in a 40 px area on touch screens",
      "Missing optional fields read `labels.notSet`; extra keys get an `extra` badge",
    ],
    motion: [
      "The chevron turns over 360 ms on the kit curve when a row opens; it turns instantly under `prefers-reduced-motion`",
    ],
    responsive: [
      "Measures its own width: from `breakpoint` (560 px) a table, below it stacked rows",
      "Values longer than `maxValueLength` (160 characters) are cut behind Show more",
      "In the table a field name wraps only between words; in stacked rows a long type moves under the name instead of squeezing it",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Fields that look like credentials are masked by default; tune with `maskSecrets` and `isSecret`",
      "Revealed secrets, open rows and unfolded long values are reset only when the rendered content changes (another field or another value); passing an equal object inline on every render keeps them",
      "Use `hideMissing` to drop optional fields the call didn't set",
    ],
  },
  ValidationErrorsList: {
    responsive: [
      "Long file names are cut from the start, so the file name stays visible; the full path is in `title`",
      "Modern: each file is a card with the kit card shadow instead of a bordered box, rows are split by the theme hairline, and the counter next to the file name is a neutral chip; the severity stays on each row's icon",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
  },
  InvalidSettingsNotice: {
    responsive: [
      "Buttons wrap under the description when the alert is narrow",
      "Modern: the notice is a toast-like card (kit card shadow, no side stripe) with an ink title; the severity stays on the icon; Open file is the one filled button and takes the ink primary; the other actions stay quiet",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Pass `errors` to get the count, the severity and the details list; pass `count` alone when you only know the number",
      "An empty `errors` array counts as no details: the text falls back to `count` (or the unknown-count text) and the tone to `error`",
      "`onContinueWithout` may return a promise; its button shows a loader until it settles",
      "`severity` is derived from `errors` – any `error` makes the alert red",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "SettingsLayout",
      description:
        "Modern: the title and navigation group labels are eyebrows, a lone section heading is a 15/24 medium block title and sections that share a page are 13/20 medium group labels, sections after the first start 24px lower, and row descriptions sit right under their labels; the SettingsModal title is 15/22 and its header line a 0.5px hairline. SettingsModal names its close button (`closeLabel`, `Close settings` by default) in both looks. In the SettingsModal docs example the model picker takes the full row width when the row stacks on a phone",
    },
    {
      name: "SettingsModal",
      description:
        "Modern look (settings coherence): the modal title starts at the column padding (16px, new token `--ae-settings-layout-modal-header-padding-x`), on the same line as the navigation group labels and, full screen, as the section picker and the content. Default is unchanged",
    },
    {
      name: "SettingsLayout",
      description:
        "Modern look (settings coherence): in the narrow layout a `fill: true` section is inset by the column padding minus the 8px list padding (new token `--ae-settings-layout-narrow-fill-inset-x`), so the search, filter and New button of AgentsSettingsPanel, SkillsSettingsPanel and McpSettingsPanel share the 16px edge of the title and the section picker. Default is unchanged",
    },
    {
      name: "KeyValueEditor",
      description:
        "Fix: Removing a row keeps focus in the editor on the next or previous Remove button, or on Add, and no longer opens the on-screen keyboard. On touch screens the secret and Remove buttons sit 16 px apart, so their 40 px areas no longer overlap. Modern: rows sit in a light well (none while the list is empty) and Add is a quiet full-width row",
    },
    {
      name: "SchemaValues",
      description:
        "Fix: Revealed secrets are masked again when different values arrive, while an equal object passed again keeps them revealed; Show more and Show less answer in a 40 px area on touch screens; reveal and Show more buttons report their state; short field names no longer break letter by letter, in the table and in stacked rows; the chevron turns over 360ms on the kit curve",
    },
    {
      name: "SchemaView",
      description:
        "Fix: Short parameter names no longer break letter by letter, in the table and in stacked rows; the chevron turns over 360ms on the kit curve",
    },
    {
      name: "InvalidSettingsNotice",
      description:
        "Fix: An empty errors list no longer reads as 0 problems with a warning tone. Modern: the notice is a card with an ink title and no side stripe, and Open file takes the ink primary. On touch screens Dismiss answers in a 40 px area, also where that area reaches past the edge of the alert",
    },
    {
      name: "ChatInspectorLayout",
      description:
        "Modern: the splitter and the tab line are one 0.5px --ae-divider hairline, like the chat header border. The docs example moves the inspector into a drawer on a phone instead of squeezing the chat",
    },
    {
      name: "ChatInspectorLayout",
      description:
        "New: `drawerProps` reaches the compact-mode `Drawer` (for example `withinPortal={false}` or `zIndex`), so a host can keep the drawer inside its own frame without forking the layout",
    },
    {
      name: "ValidationErrorsList",
      description:
        "Modern: each file is a card with the kit card shadow and the problem counter is a neutral chip. On touch screens the Docs link answers in a 40 px area. The docs examples show the list without an outer frame, because in Modern each file already is a card",
    },
  ],
  components: [],
};

export const heights: UnitHeights = {
  "KeyValueEditor/states": "680px",
  "key-value-editor": "620px",
  "KeyValueEditor/headers": "560px",
  "SettingsLayout/rows": "560px",
  "schema-view": "max(620px, min(820px, calc((660px - 100vw) * 100)))",
  "SchemaView/narrow": "820px",
  "schema-values": "max(724px, min(1120px, calc((720px - 100vw) * 100)))",
  "SchemaValues/narrow": "1120px",
  "chat-inspector-layout": "664px",
  "validation-errors-list": "464px",
};
