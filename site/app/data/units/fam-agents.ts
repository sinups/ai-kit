import { SKILLS_COMPONENT_DOCS } from "@/app/data/component-docs-agents";
import type { ComponentDoc } from "@/app/data/component-docs";
import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

type DocBlock = NonNullable<ComponentDoc["blocks"]>[number];

function withExamples(name: string, examples: DocBlock[]): ComponentDoc {
  const base = SKILLS_COMPONENT_DOCS.find((doc) => doc.name === name);
  if (!base) throw new Error(`Missing docs for ${name}`);
  return { ...base, blocks: [...(base.blocks ?? []), ...examples] };
}

export const docs: UnitDocs = [
  withExamples("SkillsSettingsPanel", [
    {
      type: "example",
      title: "Uncontrolled selection and locale",
      previewId: "SkillsSettingsPanel/uncontrolled",
      code: `<SkillsSettingsPanel
  skills={skills}
  defaultSelectedId="code-review"
  locale="de-DE"
  catalogVariant="grid"
  onToggle={toggle}
  style={{ height: 560 }}
/>`,
    },
  ]),
  withExamples("SkillPicker", [
    {
      type: "example",
      title: "Disabled",
      previewId: "SkillPicker/disabled",
      code: `<SkillPicker skills={skills} value={["code-review", "pdf"]} onChange={setValue} label="Skills" disabled />`,
    },
  ]),
];

const PROVIDER_LOOK =
  "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark; in the Modern look values come from `--ae-*` tokens";

export const guides: UnitGuides = {
  AgentAvatar: {
    responsive: [
      "Fixed size set by `size`, `md` by default, or a number in px",
      "In Modern the avatar is a white tile with a hairline ring and 500-weight initials in the agent color: `sm` 20 px, `md` 24 px, `lg` 40 px, set by `--ae-agent-avatar-size-*`; a numeric `size` keeps its px value",
      "In Modern the radius grows with the tile – 6 px up to `md`, 8 px at `lg`, 10 px at `xl` (`--ae-agent-avatar-radius*`) – and initials never go below 10 px (`--ae-agent-avatar-min-font-size`)",
      PROVIDER_LOOK,
    ],
    notesForAi: [
      "Pass any object with `name`, and optionally `displayName`, `color` and `icon` – a full `AgentDefinition` works",
      "`icon` wins over initials; initials come from `displayName` or `name` with hyphens read as spaces",
      "`color` is a Mantine color name, `gray` when omitted",
      "The avatar is decorative (`aria-hidden`): its initials do not have to meet text contrast, the name next to it does",
    ],
  },

  AgentList: {
    responsive: [
      "The title stays on one line with an ellipsis; the description is clamped to two lines and the model sits in a right column. When the list is 24rem wide or less (a 360 px screen, the list column of AgentsSettingsPanel) the right column goes and the model opens the second line whole, with the description wrapping after it, so the name keeps its width",
      "The source filter is a segmented control when the list is at least 480 px wide, a select otherwise",
      "In Modern a row is two even lines, 44 px: the name, then the model, a `·` and the description cut by an ellipsis (`--ae-agent-list-*`); the model takes at most half of that line so the description stays readable at 360 px, and the right column only holds the actions menu. An agent without a description shows the model alone on the second line",
      "New agent above the list is a secondary button, as Add server in `McpServerList` and New skill in `SkillCatalog`: the `light` variant in Default, the raised control surface in Modern. The look sets it through the shared `--ae-entity-list-create-*` tokens; `--ae-agent-list-create-*` still work as deprecated aliases that win over them",
      PROVIDER_LOOK,
    ],
    notesForAi: [
      "Each action appears only when its handler is set: `onCreate`, `onEdit`, `onDuplicate`, `onDelete`; menu items publish `data-action` `edit`, `duplicate`, `delete`",
      "Search, the source filter and New agent above the list appear only once `agents` has items; while it is empty or loading the empty state carries the only New agent button",
      "Search and the source filter keep their own state; pass `agents` unfiltered",
      "Pass `models` so rows show readable model names instead of ids; `inherit` shows `labels.inheritModel`",
      "Turn off grouping with `groupBySource={false}` – each row then gets a source badge",
      "`getRowProps(agent)` adds attributes to every row, for example `data-cy` handles; `AgentsSettingsPanel` passes its own `getRowProps` on",
    ],
  },

  AgentDetail: {
    accessibility: [
      "The agent name is an `h2`, clamped to one line with the full name in its `title`",
      "The tool list toggle has `aria-expanded` and `aria-controls`",
      "Read-only agents show a Read-only badge with a lock and no Edit or Delete",
    ],
    responsive: [
      "The header actions wrap under the name on narrow widths; the name is clamped to one line",
      "Setting rows put the value beside the label from 480 px of row width and under it below that",
      "In Modern the name is 15/24, the avatar is a 40 px tile and hairlines separate the header, the description, the configuration and the system prompt",
      "Headings inside the system prompt come from `Markdown`; in Modern they can be larger than the agent name until `Markdown` adopts the Modern heading scale",
      PROVIDER_LOOK,
    ],
  },

  ToolSelector: {
    motion: [
      "Groups unfold with `Collapse` on `--ae-ease`; the chevron turns in 360 ms on the same curve; both are instant under `prefers-reduced-motion`",
    ],
  },

  SkillsSettingsPanel: {
    notesForAi: [
      "New skill and Duplicate appear only with `onCreate`, Edit only with `onUpdate`; resolve `onCreate` with the skill to select it",
      "`isEditable` decides where Edit and Remove are offered – user and project skills by default",
      "Pass `availableTools` so the editor's Allowed tools select has options",
      "Use `catalogVariant=\"grid\"` for cards instead of rows",
      "`selectedId` with `onSelectedIdChange` controls the selection; `defaultSelectedId` opens a skill on the first render without controlling it",
      "Pass `locale` so the Updated date in the detail matches the rest of the product and the server render",
      "Nothing selected on a wide screen shows a \"Select a skill\" placeholder; rename it with `labels.emptyTitle` and `labels.emptyDescription`, or with `labels.masterDetail`, which also covers the back button",
      "In a settings modal with `AgentsSettingsPanel` and `McpSettingsPanel` pass the same `listWidth` to all three so the divider stays in place between sections, and put the panel in a `SettingsNavItem` with `fill: true`",
    ],
  },

  SkillCatalog: {
    accessibility: [
      "The `list` variant is a `listbox` named by the `list` label (`Skills`) with `option` rows; in the `grid` variant each card title is a button with `aria-pressed`",
      "The selected card is tinted; in Default it is also outlined, in Modern the tint is laid over the raised card surface; in forced colors it gets a Highlight outline",
      "Switches and actions buttons are labelled with the skill name",
      "A failed toggle shows a dismissible alert above the list",
      "Loading is marked `aria-busy`",
    ],
    motion: [
      "Cards change background, border and shadow in 150 ms `ease`, hover only for a mouse; menus scale in; nothing animates under `prefers-reduced-motion`",
    ],
    responsive: [
      "Grid cards use one column, two from 520 px and three from 820 px of container width",
      "Search, source filter and New skill share one row from 35 rem of container width and stack below",
      "In Modern a `list` row clamps its description to one line (`--ae-skill-list-description-lines`), so skill rows are 44 px like agent rows; Default keeps two lines",
      "In Modern grid cards are raised surfaces without a border (`--ae-skill-card-*`): the skill glyph sits on a 24 px tile, the description is 12/16, the shadow deepens on hover and the selected card gets the selection tint over its surface",
      "In Modern the glyph of a `list` row sits on the same 24 px tile as the server icon in `McpServerList` and the hook icon in `HooksPanel`, drawn by `EntityListItem iconTile=\"look\"` and colored by `--ae-entity-list-icon-tile-color` (`--ae-skill-catalog-icon-color` is a deprecated alias); in Default it is a bare 16 px glyph",
      "New skill above the list is a secondary button: the `light` variant in Default, the raised control surface in Modern through the shared `--ae-entity-list-create-*` tokens; `--ae-skill-catalog-create-*` are deprecated aliases that win over them",
      PROVIDER_LOOK,
    ],
    notesForAi: [
      "Return a promise from `onToggle` – the switch shows a loader until it settles and an alert if it rejects",
      "`query` and `source` work uncontrolled; pass them with their `on…Change` handlers to keep them in the URL",
      "Search, the source filter and New skill appear only once `skills` has items; while it is empty or loading the empty state carries the only New skill button",
      "Rows are grouped by source only while the search is empty",
      "Add test handles with `getRowProps`, for example `data-cy` per skill",
    ],
  },

  SkillEditor: {
    keyboard: [
      { keys: ["Enter"], action: "In Name: submits the form. In Tags: adds the typed tag" },
      { keys: ["←", "→"], action: "On the Write / Preview tabs: switches tabs" },
    ],
    notesForAi: [
      "`onSave` receives a normalized `SkillDraft`; Save stays disabled for an existing skill until something changes",
      "Pass `existingNames` so duplicate names are caught before saving",
      "Use `onDirtyChange` to guard your own navigation; Cancel already asks before discarding",
      "The editor reads `skill` and `initialDraft` once, when it mounts: when the host switches to another skill, render it with `key={skill.id}` (as `SkillsSettingsPanel` does), otherwise the form keeps the previous skill",
      "The form grows with its content (the instructions area up to 24 rows); in a fixed-height pane put it in a `ScrollArea`",
    ],
  },

  AgentEditor: {
    notesForAi: [
      "`onSave` gets a valid `AgentDraft`; reject the promise to show the message in an alert, the draft stays",
      "Pass `existingNames` so the slug is checked for uniqueness; the name is locked for existing agents unless `allowRename`",
      "Use `onDirtyChange` to guard your own navigation; Cancel already asks before discarding",
      "Skills appear only when `skills` is non-empty or the draft already has some",
      "The editor reads `agent` and `initialDraft` once, when it mounts: when the host switches to another agent, render it with `key={agent.id}` (as `AgentsSettingsPanel` does), otherwise the form keeps the previous agent",
      "The full form is tall – identity, instructions, tools, model and appearance – and Save is at its end; in a fixed-height pane or a drawer put it in a `ScrollArea`, as the code and the examples do",
      "`agent` is an `AgentDefinition` (`id`, `name` slug, `description` of 20+ characters, `systemPrompt`, `tools: string[] | \"all\"`, `source`, optional `model`, `disallowedTools`, `skills`, `color`, `icon`, `maxTurns`, `readOnly`); `onSave` gets an `AgentDraft` – the same fields without `id`, `source`, `readOnly` and `updatedAt`, with arrays and strings always present",
      "`models` are `ModelOption` objects (`id`, `name`, optional `version`); the select stores `id` in `draft.model` and always offers `inherit` first; a model id the agent has that is not in `models` is kept and shown as its id",
      "Build a draft for your own form or the server with `createAgentDraft(agent)` and check it with `validateAgentDraft(draft, { existingNames, messages })` – the same rules the editor uses. It returns `{}` when valid, otherwise one message per field: `name` is required, matches `AGENT_NAME_PATTERN` (`/^[a-z][a-z0-9-]{1,63}$/`, 2–64 lowercase letters, digits and hyphens starting with a letter) and is not in `existingNames`; `description` has at least `AGENT_DESCRIPTION_MIN_LENGTH` (20) characters after trimming; `systemPrompt` is not blank; `tools` is not `[]`; when `tools` is a list, a name that is also in `disallowedTools` is an error on `disallowedTools`; `maxTurns`, when set, is a whole number of 1 or more. `onSave` gets the draft as typed, without trimming",
      "Translate the validation messages through `labels.validation` (`AgentValidationMessages`: `nameRequired`, `nameFormat`, `nameTaken`, `descriptionTooShort` with `{min}`, `systemPromptRequired`, `toolsRequired`, `toolsConflict` with `{tools}`, `maxTurns`); errors show only after the first Save",
    ],
  },

  SkillDetail: {
    responsive: [
      "Long names and paths wrap anywhere instead of overflowing",
      "In Modern the skill name is 15/24 (`--ae-skill-detail-title-*`), the same in `SkillEditor`",
      PROVIDER_LOOK,
    ],
  },

  SkillPicker: {
    accessibility: [
      "Options carry `aria-selected` and a check mark for picked skills",
      "The field is labelled by `label` when it's a string, by `placeholder` otherwise",
      "Disabled skills stay pickable and carry a Disabled badge",
      "A disabled picker does not open its options on click",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "SkillsSettingsPanel",
      description:
        "Docs: the usage lists the fields of a `Skill`, as the MCP panel does for `McpServer`",
    },
    {
      name: "AgentAvatar",
      description:
        "Modern look: a white tile with a hairline ring, 500-weight initials of at least 10 px, a smaller scale (`sm` 20, `md` 24, `lg` 40 px) and a radius that grows with the size (6, 8 at `lg`, 10 at `xl`) through `--ae-agent-avatar-*`. Default is unchanged",
    },
    {
      name: "AgentList",
      description:
        "Modern look: the model moves from the right column into the second line (`model · description`, one line with an ellipsis), so rows are an even 44 px and long names are no longer cut by the model column. The model takes at most half of the line, and an agent without a description shows the model alone on the second line. Default is unchanged",
    },
    {
      name: "AgentDetail",
      description:
        "Modern look: the agent name is 15/24 and hairlines separate the header and each section. In both looks the clamped name keeps the full text in its `title`",
    },
    {
      name: "ToolSelector",
      description: "Default change: The group chevron turns in 360 ms on `--ae-ease` instead of 150 ms `ease`. On touch screens (`pointer: coarse`) the group expand button is 40×40 px in both looks; with a mouse it stays 24×24 px in Default and 28×28 px in Modern",
    },
    {
      name: "SkillCatalog",
      description:
        "Modern look: grid cards are raised surfaces without a border whose shadow deepens on hover, the skill glyph sits on a 24 px tile, the description is 12/16 and the selected card gets the selection tint over its surface. In both looks the selected grid card is tinted and outlined again (the theme hid it), hover applies only to a mouse, forced colors outline the selected card, and the list is named `Skills` instead of repeating the search label. In Modern a `list` row clamps its description to one line, matching agent rows. New optional label `list`",
    },
    {
      name: "SkillDetail",
      description: "Modern look: the skill name is 15/24, also in the `SkillEditor` heading",
    },
    {
      name: "SkillsSettingsPanel",
      description: "New props `defaultSelectedId` and `locale`, passed to the detail",
    },
    {
      name: "SkillPicker",
      description: "Fix: A disabled picker no longer opens its options on click",
    },
    {
      name: "AgentList",
      description:
        "Default change: Settings coherence: New agent above the list is a secondary button like Add server and New skill – `light` in Default (was filled), the raised control surface in Modern (was filled black) through `--ae-agent-list-create-*`. Search, filter and New agent are hidden while `agents` is empty or loading, so the empty state holds the only New agent button. Menu items publish `data-action`",
    },
    {
      name: "AgentList",
      description:
        "Deprecated: Settings lists share one create button: New agent is drawn by the kit's create button of entity lists and reads the shared `--ae-entity-list-create-*` tokens, which Modern sets once for every list. `--ae-agent-list-create-*` are deprecated aliases: a look that sets them still wins. No visible change in either look",
    },
    {
      name: "SkillCatalog",
      description:
        "Deprecated: Settings lists share one create button and one icon tile: New skill reads the shared `--ae-entity-list-create-*` tokens, and the row glyph is the `EntityListItem` look tile (`iconTile=\"look\"`, `--ae-entity-list-icon-tile-*`) instead of a private copy. Menu items of a grid card publish `data-action` like the list rows. `--ae-skill-catalog-create-*` and `--ae-skill-catalog-icon-color` are deprecated aliases that still win when a look sets them. No visible change in either look",
    },
    {
      name: "SkillCatalog",
      description:
        "Default change: Settings coherence: the row glyph sits on the look's tile – a 24 px surface in Modern like server and hook rows, a bare 16 px glyph in Default (was 18 px). New skill takes the raised control surface in Modern through `--ae-skill-catalog-create-*`; the empty state button is filled like the other empty states (was `light`). Search, source filter and New skill are hidden while `skills` is empty or loading, instead of showing `All sources (0)` and a second New skill",
    },
    {
      name: "SkillDetail",
      description:
        "Fix: `locale` is `en` by default instead of the browser locale, so the update date and the usage count read the same in the server render and in the browser; pass the user's locale for local formats. `SkillsSettingsPanel` passes its `locale` on",
    },
    {
      name: "AgentsSettingsPanel",
      description:
        "New: props `listWidth` (320 by default) and labels `emptyTitle`, `emptyDescription` and `masterDetail`, so a host can line the list up with the other settings panels and translate the empty detail",
    },
    {
      name: "AgentsSettingsPanel",
      description:
        "Default change: nothing selected on a wide screen shows \"Select an agent\" with the agent icon instead of the generic \"Select an item\", like \"Select a server\" in McpSettingsPanel",
    },
    {
      name: "SkillsSettingsPanel",
      description:
        "Default change: nothing selected on a wide screen shows \"Select a skill\" with the skill glyph instead of the generic \"Select an item\"; new labels `emptyTitle` and `emptyDescription` (`labels.masterDetail` still wins)",
    },
    {
      name: "AgentDetail",
      description:
        "Fix in both looks: the Show / Hide tools button lines its text up with the values on the right and with the labels when the row stacks on a narrow screen, instead of sitting 8px inside them",
    },
    {
      name: "AgentList",
      description: "New: prop `getRowProps(agent)` adds attributes to every row, like `getRowProps` of McpServerList and SkillCatalog",
    },
    {
      name: "AgentList",
      description:
        "Fix: on a list 24rem wide or less in Default the model opens the second line whole (\"Mistral Small 24B\") with the description wrapping after it, instead of being cut at half the line. Modern is unchanged",
    },
    {
      name: "AgentsSettingsPanel",
      description: "New: prop `getRowProps`, passed to the rows of the agent list",
    },
    {
      name: "AgentDetail",
      description:
        "Fix in both looks: the actions menu button in the header lines its icon up with the right edge of the values below, like Show",
    },
    {
      name: "AgentDetail",
      description:
        "Refactor: the pane padding reads the new kit token `--ae-detail-pad` (12px) instead of `p=\"md\"`, shared with AgentEditor, SkillDetail, SkillEditor and the Modern detail of McpSettingsPanel. No visible change",
    },
    {
      name: "SkillDetail",
      description: "Refactor: the pane padding reads `--ae-detail-pad` (12px) instead of `p=\"md\"`. No visible change",
    },
  ],
  components: [
    "AgentsSettingsPanel",
    "AgentAvatar",
    "AgentList",
    "AgentDetail",
    "ToolSelector",
    "SkillCatalog",
    "SkillDetail",
    "SkillsSettingsPanel",
    "SkillPicker",
  ],
};

export const heights: UnitHeights = {
  "SkillsSettingsPanel/uncontrolled": "600px",
  "SkillPicker/disabled": "220px",
  "tool-selector": "max(clamp(830px, calc((760px - 100vw) * 100), 1060px), clamp(0px, calc(min(100vw - 1023px, 1031px - 100vw) * 1000), 1000px))",
  "ToolSelector/wide": "max(clamp(830px, calc((760px - 100vw) * 100), 1060px), clamp(0px, calc(min(100vw - 1023px, 1031px - 100vw) * 1000), 1000px))",
  "ToolSelector/narrow": "clamp(980px, calc(1100px - 30vw), 1010px)",
  "agent-editor": "680px",
  "AgentEditor/edit": "680px",
  "AgentEditor/create": "680px",
  "AgentEditor/narrow": "680px",
  "agent-detail": "clamp(660px, calc(980px - 25vw), 900px)",
  "AgentDetail/basic": "clamp(660px, calc(980px - 25vw), 900px)",
  "AgentDetail/read-only": "clamp(640px, calc(860px - 25vw), 780px)",
  "AgentList/states": "clamp(380px, calc((640px - 100vw) * 1000), 670px)",
  "agent-identity-fields": "clamp(720px, calc(1040px - 26vw), 960px)",
  "AgentIdentityFields/wide": "clamp(720px, calc(1040px - 26vw), 960px)",
  "AgentIdentityFields/narrow": "clamp(900px, calc(1000px - 8vw), 960px)",
  "skill-catalog": "clamp(590px, calc(720px - 15vw), 680px)",
  "SkillCatalog/list": "clamp(590px, calc(720px - 15vw), 680px)",
  "SkillCatalog/grid": "clamp(540px, calc(1080px - 55vw), 900px)",
  "SkillCatalog/states": "clamp(380px, calc((640px - 100vw) * 1000), 790px)",
  "skill-detail": "clamp(680px, calc(880px - 25vw), 800px)",
  "SkillDetail/basic": "clamp(680px, calc(880px - 25vw), 800px)",
  "skill-editor": {
    default: "clamp(760px, calc(1000px - 25vw), 920px)",
    modern: "clamp(792px, calc(1032px - 25vw), 952px)",
  },
  "SkillEditor/edit": {
    default: "clamp(760px, calc(1000px - 25vw), 920px)",
    modern: "clamp(792px, calc(1032px - 25vw), 952px)",
  },
  "SkillEditor/create": {
    default: "clamp(760px, calc(880px - 25vw), 800px)",
    modern: "clamp(792px, calc(912px - 25vw), 832px)",
  },
};
