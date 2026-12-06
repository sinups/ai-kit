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
      "The title stays on one line with an ellipsis; the description is clamped to two lines and the model sits in a right column. When the list is 24rem wide or less (a 360 px screen, the list column of AgentsSettingsPanel) the right column goes and the model opens the second line, at most half of it, so the name keeps its width",
      "The source filter is a segmented control when the list is at least 480 px wide, a select otherwise",
      "In Modern a row is two even lines, 44 px: the name, then the model, a `·` and the description cut by an ellipsis (`--ae-agent-list-*`); the model takes at most half of that line so the description stays readable at 360 px, and the right column only holds the actions menu. An agent without a description shows the model alone on the second line",
      PROVIDER_LOOK,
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
      PROVIDER_LOOK,
    ],
  },

  SkillEditor: {
    keyboard: [
      { keys: ["Enter"], action: "In Name: submits the form. In Tags: adds the typed tag" },
      { keys: ["←", "→"], action: "On the Write / Preview tabs: switches tabs" },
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
      description: "The group chevron turns in 360 ms on `--ae-ease` instead of 150 ms `ease`",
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
      description: "A disabled picker no longer opens its options on click",
    },
  ],
  components: [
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
};
