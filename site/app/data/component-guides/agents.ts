import type { ComponentGuide } from "@/app/data/component-guides";

export const AGENTS_GUIDES: Record<string, ComponentGuide> = {
  AgentsSettingsPanel: {
    whenToUse: [
      "A settings screen where people browse, create, edit, duplicate and delete sub-agents in one place",
      "Products that want the list, detail, editor and creation wizard wired together with unsaved-changes and delete confirmations",
    ],
    whenNotToUse: [
      "Only a list of agents inside another screen – use `AgentList`",
      "A read-only page for one agent – use `AgentDetail`",
      "Showing which agents are running right now – use `AgentTree`",
    ],
    keyboard: [
      { keys: ["↑", "↓", "Home", "End"], action: "In the list: moves between agents" },
      { keys: ["Enter", "Space"], action: "On a list row: opens the agent in the detail pane" },
      { keys: ["Esc"], action: "Closes the creation wizard or a confirmation dialog" },
    ],
    accessibility: [
      "The list is a `listbox` of `option` rows with `aria-selected`, grouped by source under labelled `group` elements",
      "Leaving an editor with unsaved changes asks first in a confirmation dialog instead of dropping the edits",
      "Deleting asks in a dialog that names the agent; a rejected `onDelete` keeps the dialog open and shows the error",
    ],
    motion: [
      "Dialogs and the wizard fade and lift in; under `prefers-reduced-motion` they appear instantly",
      "Panes switch without animation",
    ],
    responsive: [
      "Below `breakpoint` (720 px of its own width by default) the list and detail share one pane with a Back button",
      "Fills the parent height – give the container a height, the list and detail scroll on their own",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Pass `onCreate`, `onUpdate` and `onDelete` that persist the change; resolve `onCreate` with the created agent so it gets selected",
      "`catalog` is the full list of `ToolCatalogItem` the agent may get – without it `tools: \"all\"` can't be expanded or summarized",
      "Offer the Generate with AI method by passing `onGenerate(task)` that returns a partial `AgentDraft`",
      "Control the selection with `selectedId` and `onSelectedIdChange` when it lives in the URL; leave both out otherwise",
    ],
  },

  AgentList: {
    whenToUse: [
      "A searchable list of agent definitions grouped by source – built-in, user, project, plugin",
      "The master pane of a custom agents screen when `AgentsSettingsPanel` does too much",
    ],
    whenNotToUse: [
      "The complete agents settings screen – use `AgentsSettingsPanel`",
      "Live sub-agent runs and their progress – use `AgentTree`",
      "Picking agents' tools – use `ToolSelector`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves into the list onto the selected or first row" },
      { keys: ["↑", "↓", "Home", "End"], action: "Moves between rows" },
      { keys: ["Enter", "Space"], action: "Selects the focused agent" },
      { keys: ["↑", "↓", "Esc"], action: "In the actions menu: moves between items, Esc closes it" },
    ],
    accessibility: [
      "Rows are `option` elements in a `listbox` labelled by `labels.list`; source headers label each `group`",
      "Every actions button is labelled with the agent name, for example \"Agent actions: Code reviewer\"",
      "A read-only agent carries a lock icon with `role=\"img\"` and the `readOnly` label; its Edit and Delete items are disabled",
      "Loading rows are marked `aria-busy`; an error shows in an alert with a Retry button when `onRetry` is set",
    ],
    motion: [
      "The actions menu scales in over 220 ms; under `prefers-reduced-motion` it opens without animation",
    ],
    responsive: [
      "The title stays on one line with an ellipsis and the description is clamped to two lines",
      "The source filter is a segmented control when the list is at least 480 px wide, a select otherwise",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Each action appears only when its handler is set: `onCreate`, `onEdit`, `onDuplicate`, `onDelete`",
      "Search and the source filter keep their own state; pass `agents` unfiltered",
      "Pass `models` so rows show readable model names instead of ids; `inherit` shows `labels.inheritModel`",
      "Turn off grouping with `groupBySource={false}` – each row then gets a source badge",
    ],
  },

  AgentDetail: {
    whenToUse: [
      "The detail pane for one agent: who it is, when it's used, model, tools, skills and system prompt",
      "A read-only view of built-in or plugin agents that people can duplicate but not edit",
    ],
    whenNotToUse: [
      "Editing the agent – use `AgentEditor`",
      "A list of several agents – use `AgentList`",
      "A running sub-agent in the transcript – use `SubagentTool`",
    ],
    keyboard: [
      { keys: ["Enter", "Space"], action: "On Use in chat, Edit, the tools Show/Hide toggle or the More actions button" },
      { keys: ["↑", "↓", "Esc"], action: "In the More actions menu: moves between Duplicate and Delete, Esc closes it" },
    ],
    accessibility: [
      "The agent name is an `h2`; When to use, Configuration and System prompt are headings, Configuration is a labelled `section`",
      "The tools toggle has `aria-expanded` and `aria-controls` pointing at the tool list",
      "Read-only state is a badge with a lock icon and the word, not a color",
      "The avatar is `aria-hidden`; the visible name and slug carry the identity",
    ],
    motion: [
      "The tool list unfolds with `Collapse`; under `prefers-reduced-motion` it opens instantly",
    ],
    responsive: [
      "The header actions wrap under the name on narrow widths; the name is clamped to one line",
      "Setting rows put the value beside the label from 480 px of row width and under it below that",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Edit and Delete are hidden for `readOnly` agents even when `onEdit` and `onDelete` are set",
      "Pass `catalog` so `tools: \"all\"` is expanded into names, minus `disallowedTools`",
      "Dates default to `locale=\"en\"` so server and client render the same text; pass `locale` or `formatDate` for others",
      "`systemPrompt` is rendered as Markdown",
    ],
  },

  AgentEditor: {
    whenToUse: [
      "Editing an existing agent or creating one on a full page or in a detail pane",
      "Duplicating an agent – pass the source values as `initialDraft` so they count as unsaved changes",
    ],
    whenNotToUse: [
      "Guided creation step by step, with an AI-generated draft – use `AgentCreateWizard`",
      "Only the name and description fields inside your own form – use `AgentIdentityFields`",
      "Viewing an agent without editing – use `AgentDetail`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves through the fields in section order: identity, instructions, tools, model and appearance" },
      { keys: ["←", "→"], action: "On the Write / Preview tabs of the system prompt: switches tabs" },
      { keys: ["Enter", "Space"], action: "On Save or Cancel" },
    ],
    accessibility: [
      "Each section is a `section` labelled by its heading",
      "\"Unsaved changes\" is announced through an `aria-live=\"polite\"` region",
      "Required fields are marked with an asterisk; errors appear only after the first save attempt, with a summary alert",
      "A read-only agent shows an alert and the whole form sits in a disabled `Fieldset`",
    ],
    motion: [
      "The tool groups and dialogs animate; under `prefers-reduced-motion` they switch instantly",
    ],
    responsive: [
      "Display name and slug, model and max turns sit in two columns from 32 rem of container width, one column below",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "`onSave` gets a valid `AgentDraft`; reject the promise to show the message in an alert, the draft stays",
      "Pass `existingNames` so the slug is checked for uniqueness; the name is locked for existing agents unless `allowRename`",
      "Use `onDirtyChange` to guard your own navigation; Cancel already asks before discarding",
      "Skills appear only when `skills` is non-empty or the draft already has some",
    ],
  },

  AgentCreateWizard: {
    whenToUse: [
      "Creating an agent in a modal, step by step: identity, prompt, tools, model, then a review",
      "Letting people describe a task and start from an AI-generated draft",
    ],
    whenNotToUse: [
      "Editing an agent that already exists – use `AgentEditor`",
      "A generic multi-step flow for something else – use `Wizard`",
      "Adding an MCP server – use `McpServerWizard`",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves through the step fields, then Back, Next or Create agent" },
      { keys: ["Enter", "Space"], action: "On a reachable step in the stepper: jumps to it" },
      { keys: ["Esc"], action: "Closes the wizard, except while the agent is being created" },
    ],
    accessibility: [
      "On every step change focus moves to the first field of the new step; when that field opens an option list on focus, the step heading takes the focus instead",
      "The step body is a `group` labelled with the step name; in the compact layout the header reads \"Step 2 of 5\" above the step bars",
      "Every step opens with a heading (`labels.*Heading`) and a line under it; the review rows have Edit buttons named with the row, \"Edit: Tools\"",
      "The review lists destructive tools by name in a warning alert before the agent is created",
    ],
    motion: [
      "The modal opens with Mantine's transition and the tool groups unfold; under `prefers-reduced-motion` both are instant",
      "Generate draft shows a loader in the button and locks the wizard until the draft arrives",
    ],
    responsive: [
      "The step row from 420 px of wizard width, a compact header with a counter and step bars below",
      "Full screen below 36 em of viewport width; only the step content scrolls, the stepper and buttons stay",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Control it with `opened` and `onClose`; `onClose` also fires after a successful `onCreate`",
      "The method step appears only when `onGenerate` is set; it must resolve with a partial `AgentDraft`",
      "Pass `existingNames` so a taken slug fails on the identity step, not on the server",
      "A rejected `onCreate` keeps the wizard open and shows the message",
      "While a draft is generating, Next, Back, Cancel and the method choice are disabled, but Escape and the close button still close the wizard; a draft that arrives after closing is dropped",
      "The Model step is optional and has a Skip button; Create agent validates every step again and jumps to the first invalid one",
      "Step headings and lines are labels: `methodHeading`, `identityHeading`, `promptHeading`, `toolsHeading`, `appearanceHeading`, `reviewHeading` and the matching `*Description`; translate them together",
    ],
  },

  AgentIdentityFields: {
    whenToUse: [
      "Display name, slug and When to use fields inside your own agent form",
      "Forms that need the slug derived from the display name until the person edits it",
    ],
    whenNotToUse: [
      "A complete agent form with validation and saving – use `AgentEditor`",
      "Creating an agent from scratch in a modal – use `AgentCreateWizard`",
    ],
    accessibility: [
      "Every field has a visible label; Name and When to use carry the required asterisk",
      "`errors` are passed to the Mantine inputs, which set `aria-invalid` and show the message under the field in place of its hint",
      "The slug input uses a monospace font so it reads as an identifier",
    ],
    motion: ["No motion of its own"],
    responsive: [
      "Display name and Name sit side by side from 32 rem of container width, stacked below with the same 16px between fields as the rest of the form",
      "On touch screens each color swatch has a 40px target",
      "When to use grows from two to six rows as the text gets longer",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Fully controlled: pass `draft`, `errors` and `onChange`, which receives a partial `AgentDraft` patch",
      "While `autoName` is `true` typing a display name also sets `name` to its slug; `onNameEdited` fires when the slug is typed by hand – flip `autoName` off then",
      "Set `nameDisabled` for existing agents whose slug can't change",
      "Get `errors` from `validateAgentDraft`, which the kit exports",
    ],
  },

  ToolSelector: {
    whenToUse: [
      "Choosing which tools an agent may call: every tool, or a selection grouped by source",
      "Catalogs that mix built-in and MCP tools and need search, per-group select-all and read-only/destructive markers",
    ],
    whenNotToUse: [
      "Allow and deny rules for tool calls – use `PermissionRulesPanel`",
      "Showing an MCP server's tools with their schemas – use `McpServerDetail`",
    ],
    keyboard: [
      { keys: ["←", "→"], action: "On the All tools / Selected control: switches the mode" },
      { keys: ["Space"], action: "On a group or tool checkbox: toggles it" },
      { keys: ["Enter", "Space"], action: "On the chevron button: expands or collapses the group" },
    ],
    accessibility: [
      "A group checkbox is checked, unchecked or `indeterminate` and sits next to a `3/8` count badge",
      "The expand button has `aria-expanded` and the label `expandGroup` or `collapseGroup`",
      "The \"3 of 12 selected\" counter is an `aria-live=\"polite\"` region",
      "Destructive and read-only tools carry text badges, not only a color",
      "On touch screens the expand button is at least 40px",
    ],
    motion: [
      "Groups unfold with `Collapse`, instant under `prefers-reduced-motion`; the chevron turn is a 150 ms transition",
    ],
    responsive: [
      "Tools are listed in two columns from 40 rem of container width, one column below",
      "Tool titles stay on one line with an ellipsis; descriptions are clamped to two lines",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "`value` is `\"all\"` or an array of tool names; `onChange` gets the next value in the same shape",
      "Switching from All tools back to Selected restores the previous selection, or every tool when there was none",
      "A search query opens every group; `defaultCollapsedGroups` only sets the first render",
      "`group` on each `ToolCatalogItem` decides the sections, for example `Built-in` or `MCP: git`",
      "While a search is typed, a group checkbox and its count cover only the matching tools of that group",
      "Give every catalog item a unique `name`: it is the React key and the value stored in the selection; names in `value` that are not in the catalog are kept and not counted",
      "There is no inner scroll: in a dialog or a settings panel put the selector inside the scrolling body, for example `ScrollArea`",
    ],
  },

  AgentAvatar: {
    whenToUse: [
      "Next to an agent's name in lists, headers, pickers and review summaries",
      "Telling agents apart at a glance by their color and emoji or initials",
    ],
    whenNotToUse: [
      "The live state of an agent run – use `AgentStatus`",
      "A tree of running agents – use `AgentTree`",
    ],
    accessibility: [
      "Rendered with `aria-hidden` – always show the agent name in text next to it",
    ],
    motion: ["No motion of its own"],
    responsive: [
      "Fixed size set by `size`, `md` by default, or a number in px",
      "Colors and radius follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Pass any object with `name`, and optionally `displayName`, `color` and `icon` – a full `AgentDefinition` works",
      "`icon` wins over initials; initials come from `displayName` or `name` with hyphens read as spaces",
      "`color` is a Mantine color name, `gray` when omitted",
    ],
  },

  SkillsSettingsPanel: {
    whenToUse: [
      "A settings screen where people browse, enable, create, edit, duplicate and remove skills",
      "Products that want the catalog, detail and editor wired together with unsaved-changes and remove confirmations",
    ],
    whenNotToUse: [
      "Only the searchable list or grid of skills – use `SkillCatalog`",
      "Attaching skills to an agent or a message – use `SkillPicker`",
      "Managing agents – use `AgentsSettingsPanel`",
    ],
    keyboard: [
      { keys: ["↑", "↓", "Home", "End"], action: "In the list catalog: moves between skills" },
      { keys: ["Enter", "Space"], action: "On a list row: opens the skill in the detail pane" },
      { keys: ["Esc"], action: "Closes a confirmation dialog" },
    ],
    accessibility: [
      "Each skill's switch is labelled \"Enabled: skill-name\" and shows a loader while `onToggle` is pending",
      "Leaving the editor with unsaved changes asks first in a confirmation dialog",
      "Removing asks in a dialog that names the skill; a rejected `onRemove` keeps it open with the error",
    ],
    motion: [
      "Dialogs fade in; under `prefers-reduced-motion` they appear instantly",
    ],
    responsive: [
      "Below `breakpoint` (720 px of its own width by default) the catalog and detail share one pane with a Back button",
      "The catalog pane is `listWidth` wide, 340 px by default; give the panel a height through `style` or its container",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "New skill and Duplicate appear only with `onCreate`, Edit only with `onUpdate`; resolve `onCreate` with the skill to select it",
      "`isEditable` decides where Edit and Remove are offered – user and project skills by default",
      "Pass `availableTools` so the editor's Allowed tools select has options",
      "Use `catalogVariant=\"grid\"` for cards instead of rows",
    ],
  },

  SkillCatalog: {
    whenToUse: [
      "A searchable list or grid of skills with a source filter and enable switches",
      "The master pane of a custom skills screen",
    ],
    whenNotToUse: [
      "The full screen with detail and editor – use `SkillsSettingsPanel`",
      "Picking skills inside a form – use `SkillPicker`",
    ],
    keyboard: [
      { keys: ["↑", "↓", "Home", "End"], action: "In the `list` variant: moves between rows" },
      { keys: ["Enter", "Space"], action: "On a row or a card title: selects the skill" },
      { keys: ["Space"], action: "On a switch: enables or disables the skill without selecting it" },
    ],
    accessibility: [
      "The `list` variant is a `listbox` of `option` rows; in the `grid` variant each card title is a button with `aria-pressed`",
      "Switches and actions buttons are labelled with the skill name",
      "A failed toggle shows a dismissible alert above the list",
      "Loading is marked `aria-busy`",
    ],
    motion: [
      "Cards fade their background on hover over 150 ms; menus scale in, without animation under `prefers-reduced-motion`",
    ],
    responsive: [
      "Grid cards use one column, two from 520 px and three from 820 px of container width",
      "Search, source filter and New skill share one row from 35 rem of container width and stack below",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Return a promise from `onToggle` – the switch shows a loader until it settles and an alert if it rejects",
      "`query` and `source` work uncontrolled; pass them with their `on…Change` handlers to keep them in the URL",
      "Rows are grouped by source only while the search is empty",
      "Add test handles with `getRowProps`, for example `data-cy` per skill",
    ],
  },

  SkillDetail: {
    whenToUse: [
      "The detail pane of one skill: status, metadata, allowed tools and Markdown instructions",
      "Letting people enable, disable or open the editor for a skill",
    ],
    whenNotToUse: [
      "Editing the skill – use `SkillEditor`",
      "Browsing many skills – use `SkillCatalog`",
    ],
    keyboard: [
      { keys: ["Enter", "Space"], action: "On Edit or Enable / Disable" },
    ],
    accessibility: [
      "The skill name is an `h3`; Allowed tools and Instructions are headings",
      "Enabled or Disabled is written in the status badge, not shown by color alone",
      "A failed toggle shows its message in an alert under the buttons",
    ],
    motion: [
      "The Enable / Disable button shows a loader while `onToggle` is pending",
    ],
    responsive: [
      "Long names and paths wrap anywhere instead of overflowing",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Buttons appear only with their handlers: `onEdit`, `onToggle`; add your own through `actions`",
      "`updatedAt` accepts a `Date`, ISO string or timestamp; dates and the usage count are formatted in `locale`, `en` by default so server and client render the same text — pass the user locale for other languages",
      "`content` is rendered as Markdown; an empty `allowedTools` means the skill asks before every tool",
    ],
  },

  SkillEditor: {
    whenToUse: [
      "Creating or editing a skill: name, description, tags, allowed tools and Markdown instructions",
      "Duplicating a skill with `initialDraft`",
    ],
    whenNotToUse: [
      "Showing a skill without editing – use `SkillDetail`",
      "The full skills screen – use `SkillsSettingsPanel`",
    ],
    keyboard: [
      { keys: ["Enter"], action: "In Name: submits the form" },
      { keys: ["Enter"], action: "In Tags: adds the typed tag" },
      { keys: ["←", "→"], action: "On the Write / Preview tabs: switches tabs" },
    ],
    accessibility: [
      "A real `form` with a submit button; Name and Description carry the required asterisk",
      "The name is checked on blur, every field after the first submit, with each message in place of the hint under its field",
      "Instructions is a labelled field like the others; its Write and Preview tabs sit under the label",
      "A rejected `onSave` shows its message in an alert and keeps the form open",
    ],
    motion: [
      "Dropdowns of Tags and Allowed tools scale in; under `prefers-reduced-motion` they open without animation",
    ],
    responsive: [
      "Fields take the full width; the instructions area grows from 8 to 24 rows",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "`onSave` receives a normalized `SkillDraft`; Save stays disabled for an existing skill until something changes",
      "Pass `existingNames` so duplicate names are caught before saving",
      "Use `onDirtyChange` to guard your own navigation; Cancel already asks before discarding",
    ],
  },

  SkillPicker: {
    whenToUse: [
      "Attaching several skills to an agent, a task or a message",
      "Long skill lists that need fuzzy search by name and tags",
    ],
    whenNotToUse: [
      "Browsing and managing skills – use `SkillCatalog`",
      "Running a command or skill from the composer – use `CommandPalette`",
    ],
    keyboard: [
      { keys: ["↑", "↓"], action: "Moves through matching skills" },
      { keys: ["Enter"], action: "Adds or removes the highlighted skill and keeps the list open" },
      { keys: ["Backspace"], action: "In an empty field: removes the last picked skill" },
      { keys: ["Esc"], action: "Closes the list" },
    ],
    accessibility: [
      "Options carry `aria-selected` and a check mark for picked skills",
      "The field is labelled by `label` when it's a string, by `placeholder` otherwise",
      "Disabled skills stay pickable and carry a Disabled badge",
    ],
    motion: [
      "The dropdown scales in over 220 ms; under `prefers-reduced-motion` it opens without animation",
    ],
    responsive: [
      "Picked skills wrap as pills inside the field; the dropdown scrolls past `maxDropdownHeight`, 240 px by default",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "`value` holds skill ids, not names; `onChange` gets the full next array",
      "Typing highlights the first match, so Enter picks it right away",
    ],
  },

  McpSettingsPanel: {
    whenToUse: [
      "A settings screen for MCP servers: list, server detail, tool detail and the add and edit wizard",
      "Products that let people connect, authenticate, disable and remove servers in one place",
    ],
    whenNotToUse: [
      "Only the list of servers – use `McpServerList`",
      "Approving servers found in a project – use `McpDiscoveredServers`",
      "An MCP tool call in the transcript – use `McpTool`",
    ],
    keyboard: [
      { keys: ["↑", "↓", "Home", "End"], action: "In the server list or a server's tool list: moves between rows" },
      { keys: ["Enter", "Space"], action: "On a server row opens it; on a tool row opens the tool detail" },
      { keys: ["Esc"], action: "Closes the wizard or a confirmation dialog" },
    ],
    accessibility: [
      "Server status is written in a status badge next to the name, with an icon",
      "Every row action and Remove go through labelled buttons; Remove asks in a dialog that names the server",
      "Secret environment values and headers are masked until revealed with a labelled toggle",
    ],
    motion: [
      "Dialogs and the wizard animate in; under `prefers-reduced-motion` they appear instantly",
      "A connecting server shows a spinning loader in its status badge",
    ],
    responsive: [
      "Two panes from 720 px of its own width, the list `listWidth` wide (380 px by default); one pane with Back below",
      "Fills the parent height – give the container a height",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Each action appears only with its handler: `onAdd`, `onUpdate`, `onReconnect`, `onAuthenticate`, `onEnable`, `onDisable`, `onRemove`",
      "`onAdd` and `onUpdate` receive an `McpServerDraft`; resolve to close the wizard, reject to show the message",
      "Feed live `status`, `tools`, `resources` and `prompts` from your MCP client – the panel doesn't connect to servers itself",
      "Removing the selected server clears the selection",
    ],
  },

  McpServerList: {
    whenToUse: [
      "A searchable list of configured MCP servers with status, scope groups and per-server actions",
      "The master pane of a custom MCP screen",
    ],
    whenNotToUse: [
      "The full MCP screen with detail and wizard – use `McpSettingsPanel`",
      "Servers found in project config that aren't approved yet – use `McpDiscoveredServers`",
    ],
    keyboard: [
      { keys: ["↑", "↓", "Home", "End"], action: "Moves between servers" },
      { keys: ["Enter", "Space"], action: "Selects the focused server" },
      { keys: ["↑", "↓", "Esc"], action: "In the actions menu: moves between items, Esc closes it" },
    ],
    accessibility: [
      "Rows are `option` elements in a `listbox` labelled by `labels.list`",
      "Status is written in the badge – Connected, Failed, Needs auth – and a failed server shows its error as the description",
      "Actions buttons are labelled with the server name; a failed action shows a dismissible alert",
    ],
    motion: [
      "A connecting server shows a spinning loader in its badge; menus scale in, without animation under `prefers-reduced-motion`",
    ],
    responsive: [
      "Names stay on one line with an ellipsis; the command or URL is clamped to one line",
      "The filter is a segmented control from 480 px when there are at most four options, a select otherwise",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Actions follow `status`: Authenticate for `needs-auth`, Enable for `disabled`, Reconnect and Disable otherwise",
      "Return promises from action handlers – other actions on that server stay disabled until it settles",
      "Servers are grouped by scope only when more than one scope is present",
      "Set `toolCount` when `tools` aren't loaded so rows can show \"12 tools\"",
    ],
  },

  McpServerDetail: {
    whenToUse: [
      "Everything about one MCP server: status, actions, tools, resources, prompts and configuration",
      "Checking what a server exposes before an agent uses it",
    ],
    whenNotToUse: [
      "One tool's description and schemas – use `McpToolDetail`",
      "Editing the server – use `McpServerWizard`",
    ],
    keyboard: [
      { keys: ["←", "→"], action: "On the tabs: switches between Tools, Resources, Prompts and Configuration" },
      { keys: ["↑", "↓", "Enter"], action: "In the tool list: moves between tools and opens one with `onSelectTool`" },
      { keys: ["Enter", "Space"], action: "On the schema chevron or a secret's eye button: toggles it" },
    ],
    accessibility: [
      "The server name is an `h2` with a status badge that names the state",
      "A failed connection and a needed sign-in each show an alert with text",
      "Schema toggles carry `aria-expanded` and labels such as \"Show schema: create_issue\"",
      "Secret values are masked; the reveal button is labelled \"Show value: KEY\"",
    ],
    motion: [
      "The schema chevron turns over 150 ms; action buttons show a loader while their promise runs",
      "A connecting server shows a spinning loader in its badge",
    ],
    responsive: [
      "Below 480 px of its own width tab icons are hidden and the configuration switches to a vertical list",
      "The tab bar scrolls sideways instead of wrapping; long commands, URLs and errors wrap anywhere",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Tool badges follow the MCP specification defaults: no annotations means destructive and open world",
      "stdio servers show `command`, `args` and `env`; Streamable HTTP and SSE servers show `url` and `headers`",
      "When a tab has nothing loaded and the server isn't `connected`, it says why instead of showing an empty list",
      "Leave `tools` undefined and set `toolCount` while tools load – the tab shows skeletons",
    ],
  },

  McpToolDetail: {
    whenToUse: [
      "A reference page for one MCP tool: name, behavior annotations, description, input and output schemas",
      "The step after picking a tool in `McpServerDetail`",
    ],
    whenNotToUse: [
      "A call of the tool in the transcript – use `McpTool`",
      "Arguments of a pending call to approve – use `ToolApprovalCard`",
    ],
    keyboard: [
      { keys: ["Enter", "Space"], action: "On Back or Try tool" },
    ],
    accessibility: [
      "The tool name is an `h3`; Input and Output are headings",
      "Annotations are text badges; their descriptions appear in tooltips on hover",
      "The raw tool name is shown in code when it differs from `title`",
    ],
    motion: ["No motion of its own"],
    responsive: [
      "Fills its container; long descriptions keep their line breaks",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Pass the tool exactly as `tools/list` returns it; `title`, `annotations` and `outputSchema` are optional",
      "Annotations follow the MCP specification defaults – don't fill missing hints yourself",
      "A missing `inputSchema` renders as a tool without arguments",
    ],
  },

  McpServerWizard: {
    whenToUse: [
      "Adding an MCP server step by step: name and scope, transport and connection, environment or headers, review",
      "Editing a configured server – pass `initialServer` and every step can be reached directly",
    ],
    whenNotToUse: [
      "Copying many servers from another client – use `McpImportDialog`",
      "Approving servers found in a project – use `McpDiscoveredServers`",
    ],
    keyboard: [
      { keys: ["←", "→"], action: "On the transport control: switches between stdio, HTTP and SSE" },
      { keys: ["Enter"], action: "In Arguments: adds the typed argument" },
      { keys: ["Enter", "Space"], action: "On Back, Next or Add server" },
    ],
    accessibility: [
      "Focus moves to the first field of every new step",
      "The text under Transport describes the selected transport",
      "Values marked secret use a password input and stay masked on the review step",
    ],
    motion: [
      "The modal variant `McpServerWizardModal` animates in; under `prefers-reduced-motion` it appears instantly",
    ],
    responsive: [
      "A vertical stepper from 640 px of wizard width, a compact header with a progress bar below",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Transports are the MCP ones: `stdio` asks for a command, `http` (Streamable HTTP) and `sse` for an http(s) URL",
      "Pasting a whole command line into an empty Command field splits it into the command and its arguments",
      "`onSubmit` receives a normalized draft: stdio keeps `env` and drops `url` and headers, remote transports the reverse",
      "Pass `existingNames` – names are compared without case, the edited server's own name is ignored",
    ],
  },

  McpImportDialog: {
    whenToUse: [
      "Importing MCP servers configured in another client in one go",
      "Imports where some names already exist and need a suffix the person can edit",
    ],
    whenNotToUse: [
      "Adding one server by hand – use `McpServerWizard`",
      "Approving servers found in project config – use `McpDiscoveredServers`",
    ],
    keyboard: [
      { keys: ["Space"], action: "On a checkbox: includes or excludes the server" },
      { keys: ["Esc"], action: "Closes the dialog" },
    ],
    accessibility: [
      "Each checkbox and name input is labelled with the server's original name",
      "Renamed servers carry a Renamed badge; invalid names show their message under the input",
      "A rejected `onImport` keeps the dialog open and shows the message in an alert",
    ],
    motion: [
      "The modal animates in; under `prefers-reduced-motion` it appears instantly",
    ],
    responsive: [
      "The server list scrolls past half the viewport height",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Every server starts selected; names that collide with `existingNames` become `name_1`, `name_2`",
      "`onImport` receives the selected candidates with their final names",
      "`sourceLabel` names the other client in the title and description",
    ],
  },

  McpDiscoveredServers: {
    whenToUse: [
      "A prompt when project configuration declares MCP servers the person hasn't approved yet",
      "Approving a subset of found servers and rejecting the rest",
    ],
    whenNotToUse: [
      "Servers already approved – use `McpServerList`",
      "Importing from another client – use `McpImportDialog`",
    ],
    keyboard: [
      { keys: ["Space"], action: "On a checkbox: selects or deselects the server" },
      { keys: ["Enter", "Space"], action: "On a server row: toggles its selection" },
    ],
    accessibility: [
      "The rows sit in a `group` labelled with the title; each checkbox is labelled with the server name",
      "Select all is `indeterminate` when only some servers are selected",
      "The description warns that project servers can run commands on the machine",
    ],
    motion: [
      "Approve and Reject show a loader while their promise runs",
    ],
    responsive: [
      "Fills its container; each row shows the command or URL and the source file on two lines",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Renders nothing when `servers` is empty – mount it unconditionally",
      "`onApprove` receives the selected servers; `onReject` receives every listed server",
      "All servers start selected unless `defaultSelectedIds` says otherwise",
    ],
  },

  McpConfigWarnings: {
    whenToUse: [
      "Problems found while reading MCP configuration files: duplicate names, unknown fields, invalid values",
      "Pointing people to the file and field to fix, with an Open file button",
    ],
    whenNotToUse: [
      "A server that failed to connect – `McpServerDetail` shows its error",
      "Validation errors of settings in general – use `ValidationErrorsList`",
    ],
    keyboard: [
      { keys: ["Enter", "Space"], action: "On Open file" },
    ],
    accessibility: [
      "Each file is a `section` labelled with the file path",
      "The kind of every warning is written in a badge; icons are `aria-hidden`",
    ],
    motion: ["No motion of its own"],
    responsive: [
      "Paths and field paths wrap anywhere instead of overflowing",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Renders nothing for an empty `warnings` array; exact duplicates are shown once",
      "Unknown `kind` values are shown as they are; add readable names through `labels.kinds`",
    ],
  },

  McpToolAnnotationBadges: {
    whenToUse: [
      "Showing what an MCP tool may do – read-only, destructive, idempotent, open world – next to its name",
    ],
    whenNotToUse: [
      "Status of a server – use `StatusBadge`",
      "The full tool reference – use `McpToolDetail`",
    ],
    accessibility: [
      "Every badge is a word, not only a color",
      "With `withTooltips` a description appears on hover",
    ],
    motion: ["No motion of its own"],
    responsive: [
      "Badges wrap onto the next line when there's no room",
      "Colors follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Follows the MCP specification defaults: missing `destructiveHint` and `openWorldHint` count as `true`, `readOnlyHint` and `idempotentHint` as `false`",
      "A read-only tool never shows destructive or idempotent",
      "Pass `annotations` as the server sent them; renders nothing when no badge applies",
    ],
  },

  McpTransportIcon: {
    whenToUse: [
      "Marking a server row or badge with its transport: stdio, Streamable HTTP or SSE",
    ],
    whenNotToUse: [
      "Connection status – use `StatusBadge`",
    ],
    accessibility: [
      "Rendered with `aria-hidden` – put the transport name in text next to it",
    ],
    motion: ["No motion of its own"],
    responsive: [
      "Fixed size from `size`, 16 px by default; takes the current text color",
    ],
    notesForAi: [
      "`stdio` shows a terminal, `sse` a broadcast icon and `http` a globe",
    ],
  },
};
