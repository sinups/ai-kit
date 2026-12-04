import { getComponentProps } from "@/app/components/[id]/api-reference";
import {
  COMPONENT_DOCS,
  componentIdFromName,
  componentImportLine,
  type ComponentBlock,
} from "@/app/data/component-docs";
import { RECIPES } from "@/app/data/recipes";
import { SIDEBAR_SECTIONS } from "@/app/data/sidebar";
import { DOC_PAGE_DESCRIPTIONS, INTRODUCTION_DESCRIPTION, summarizeUsage } from "@/app/lib/doc-pages";
import {
  CLAUDE_CODE_COMMAND,
  CODEX_CONFIG,
  EXAMPLE_PROMPTS,
  LLMS_FULL_URL,
  LLMS_URL,
  MCP_JSON_CONFIG,
  MCP_PROMPTS,
  MCP_TOOLS,
  PROJECT_INSTRUCTIONS,
  REGISTRY_INDEX_URL,
  REGISTRY_ITEM_EXAMPLE_URL,
} from "@/app/lib/mcp-setup";
import { INSTALL_COMMAND, PACKAGE_VERSION, PEER_DEPENDENCIES } from "@/app/lib/package-info";
import { PACKAGE_NAME, SITE_URL, UPSTREAM_NAME } from "@/app/lib/site";
import { getComponentGuide } from "@/app/data/component-guides";
import { getUtilityGroups } from "@/app/lib/utility-exports";
import { SKILL_URL } from "@/app/lib/agent-setup";
import { CHANGELOG } from "@/app/data/changelog";
import { DESIGN_SYSTEM_PAGES } from "@/app/data/design-system";
import { LOOK_JSON_URL, renderLookMarkdown } from "@/app/lib/look-docs";

export const dynamic = "force-static";

function codeFence(code: string, lang = "tsx") {
  return ["```" + lang, code.trim(), "```"].join("\n");
}

function page(href: string, title: string, body: string[]): string {
  const description = DOC_PAGE_DESCRIPTIONS[href];
  return [`# ${title}`, "", `URL: ${SITE_URL}${href}`, "", ...(description ? [description, ""] : []), ...body].join(
    "\n",
  );
}

function blockToMarkdown(block: ComponentBlock): string {
  if (block.type === "example") {
    return [`### Example: ${block.title}`, "", codeFence(block.code)].join("\n");
  }
  if (block.type === "code") {
    return [`### ${block.title}`, "", codeFence(block.content)].join("\n");
  }
  return [`### ${block.title}`, "", block.content.trim()].join("\n");
}

const escapeCell = (value: string) => value.replace(/\|/g, "\\|").replace(/\n/g, " ");

function renderIntroduction(): string {
  return page("/docs", "Introduction", [
    `Messages are structurally compatible with \`UIMessage\` from the AI SDK (\`ChatMessage\` in this package) and status is \`ChatStatus\`, so \`useChat\` output plugs in without importing \`ai\`. The project is a fork of ${UPSTREAM_NAME} by 21st.dev (MIT), rebuilt on Mantine as one npm package.`,
    "",
    "## Component groups",
    "",
    ...SIDEBAR_SECTIONS.filter((section) => section.components).map(
      (section) => `- **${section.title}**: ${section.items.map((item) => item.label).join(", ")}`,
    ),
  ]);
}

function renderInstallation(): string {
  return page("/docs/installation", "Installation", [
    `## Package`,
    "",
    `- \`${PACKAGE_NAME}\` ${PACKAGE_VERSION}`,
    ...PEER_DEPENDENCIES.map((peer) => `- Peer dependency: \`${peer.name}\` ${peer.range}`),
    "",
    "## Install",
    "",
    codeFence(INSTALL_COMMAND, "bash"),
    "",
    "## Styles and provider",
    "",
    codeFence(`import "@mantine/core/styles.css";
import "@sinups/ai-kit/styles.css";`),
    "",
    "Or import styles per component, like `@mantine/core/styles/Button.css`: `styles/base.css` (the `--ae-*` tokens) once, then one file per component you use. Each file includes the styles of the components it renders.",
    "",
    codeFence(`import "@mantine/core/styles.css";
import "@sinups/ai-kit/styles/base.css";
import "@sinups/ai-kit/styles/Wizard.css";`),
    "",
    "Render the app inside `MantineProvider`; light and dark schemes follow its color scheme. Wrap kit screens in `AiKitProvider` to give stock Mantine components inside them the kit look and to expose accent, radius and density settings.",
    "",
    "## Usage",
    "",
    codeFence(`"use client";

import { AgentChat } from "@sinups/ai-kit";
import { useChat } from "@ai-sdk/react";
import { IconBook2, IconBug, IconSparkles } from "@tabler/icons-react";

export function Chat() {
  const { messages, status, sendMessage, stop } = useChat();
  return (
    <AgentChat
      messages={messages}
      status={status}
      onSend={({ content }) => sendMessage({ text: content })}
      onStop={stop}
      contentWidth={760}
      emptyState={{
        avatar: <IconSparkles size={22} />,
        title: "How can I help you today?",
        actions: [
          { id: "explain", label: "Explain this repository", icon: <IconBook2 /> },
          { id: "bug", label: "Find the cause of a bug", icon: <IconBug /> },
        ],
      }}
    />
  );
}`),
  ]);
}

function renderEssentials(): string {
  return [
    "# Essentials",
    "",
    "Rules that apply across the kit. Component pages below give the details.",
    "",
    "- Components are controlled: data comes in through props, intent goes out through callbacks. Async callbacks may return a promise; the component shows a pending state and the rejection message.",
    "- Everything is exported from the package root. Pure helpers are listed under Hooks and utilities.",
    "- Built-in tool cards render automatically for tool parts: `tool-Bash`, `tool-Edit`, `tool-Write`, `tool-Grep`, `tool-Glob`, `tool-WebSearch`, `tool-TodoWrite`, `tool-PlanWrite`, `tool-Question`, `tool-Task`, `tool-Agent`, `tool-Thinking`, `tool-mcp__<server>__<tool>`.",
    "- `toolRenderers` on `AgentChat`, `MessageList` and `ToolRenderer` adds or replaces cards. Keys are full part types, `tool-<Name>`, such as `tool-Deploy` or `tool-mcp__git__search`; a bare name only matches `mcp__user-tools__<name>`. Renderers receive `CustomToolRendererProps`: `name`, `input`, `output`, `result`, `structuredContent`, `status`, `toolCallId`, `part`, `onAction`. `output` keeps its 0.3 value (for an MCP tool the text of its content, parsed when it holds JSON); `result` is the MCP `CallToolResult` and the recommended input. `onAction` reports to `onToolAction`.",
    "- Empty chat: `emptyState` with the default `welcome` layout shows `avatar`, `title`, `description` and starter `actions` (`id`, `label`, `icon`, `badge`) above the composer at the bottom. `layout: \"center\"` centers the greeting and the composer, with suggestion pills above the composer.",
    "- `AgentChat` `emptySuggestionsPosition` is deprecated: suggestions always render above the composer and `\"bottom\"` behaves as `\"top\"`. Remove the prop.",
    "- `InputBar` `questionBar`: `onSubmit(answer, { questionIndex })` is called for every answered question with a 1-based index, and Skip calls `onSkip({ questionIndex })` and closes the panel.",
    "- `contentWidth` sets the message column and composer width: `420px` by default, a number such as `760` on full pages, `\"100%\"` in panels and widgets. Pass `wrapLines` in narrow containers.",
    "- Layout adapts to the component's own width, from a 360px widget to a 900px page. Data views handle loading, error and empty states.",
    "- Visible text has English defaults overridable through `labels` (`DEFAULT_<NAME>_LABELS` holds them); labels of nested parts sit under a key, for example `labels.wizard`.",
    "- Transcript layout: `presentation` on `AgentChat` and `MessageList` is `'cards'` by default; `rowsPresentation` gives the flat rows of a terminal client, `quietPresentation` muted lines for MCP calls and calls described in `toolCatalog`, formatted through `toolOutputs` and `toolArgs`, and one folded line per turn (`Thought · used 2 tools · 26s`). Import them from the package root and pass the value.",
    "- Tool context: `toolCatalog` takes MCP tool definitions keyed by `mcp__<server>__<tool>` (`title`, `description`, `annotations`, `inputSchema`, `outputSchema`); results are read strictly by the MCP `CallToolResult` (`structuredContent` by `outputSchema`, else the content blocks by type, text never parsed as JSON); `toolArgs` and `toolOutputs` format arguments and results, keyed like `toolRenderers`, `tool-mcp__<server>__*` allowed, `null` keeps the kit summary; a result formatter gets `output` with its 0.3 value and `result`, the `CallToolResult`, which is recommended; `locale` formats numbers and dates.",
    "- Approvals: `approvals` on `AgentChat` maps `toolCallId` to an approval request (the `ToolApprovalFooter` props plus `isPending` and `outcome`); a standalone `MessageList` reads the same map from `ToolApprovalsProvider`. `labels.toolApproval.scopes` names the scope in the settled line.",
    "- Labels: `AgentChat` `labels` has one section per component (`messageList`, `inputBar`, `toolApproval`, `mcpTool`, `thinkingTool`, `durationUnits`, ...); a standalone `MessageList` reads them from `ChatLabelsProvider`.",
    "- Transcript behavior: `workingRow`, `toolActivity`, `animateAppearance` and `frameBatched` are on by default in `AgentChat` and off in a standalone `MessageList`; `evenSpacing` is off in both. `ToolRowBase` and `AgentStatus` keep a status for at least `minStatusMs` (600) before replacing it.",
    "- Composer context: `InputBar` `contextItems` shows chips above the text; `onRemoveContext` adds a remove button, `onRestoreContext` a line that brings removed items back. `ModeSelector` takes `labels.title` for a menu heading, a `badge` per mode and `shortcuts` for picking a mode by digit.",
  ].join("\n");
}

function renderRecipes(): string {
  return page(
    "/docs/what-you-can-build",
    "What you can build",
    RECIPES.flatMap((recipe) => [
      `## ${recipe.title}`,
      "",
      recipe.summary,
      "",
      `Uses: ${recipe.components.join(", ")}`,
      "",
      codeFence(recipe.code),
      "",
    ]),
  );
}

function renderTheming(): string {
  return page("/docs/theming", "Theming", [
    codeFence(`<MantineProvider theme={appTheme}>
  <AiKitProvider accent="violet" radius="default" density="compact" persistKey="workspace-kit-theme">
    <McpSettingsPanel servers={servers} />
    <AiKitThemeCustomizer sections={{ mode: false }} />
  </AiKitProvider>
</MantineProvider>`),
    "",
    "- Without a provider the kit follows the host primary color, fonts and color scheme through Mantine CSS variables and `--ae-*` tokens.",
    "- `AiKitProvider` goes inside the host `MantineProvider` and themes only its subtree and its portals.",
    "- `accent`: `gray`, `blue`, `indigo`, `violet`, `grape`, `pink`. `radius`: `sharp`, `default`, `round`. `density`: `default`, `compact`. `colorScheme`: `light`, `dark`, `auto` (changes the whole app).",
    "- `theme`: a `MantineThemeOverride` merged last. `tokens`: `--ae-*` values without the prefix (`AeTokenOverrides`, names in `AE_TOKENS`). `persistKey`: stores changes in localStorage.",
    "- `useAiKitTheme()` returns `settings`, `defaults`, `setSettings`, `reset`, `hostTheme`, `aiKit`; `useOptionalAiKitTheme()` returns `null` outside a provider. `AiKitHostScope` renders host UI with the host theme inside a kit subtree.",
    "- Global setup: `<MantineProvider theme={mergeAiKitTheme(appTheme)}>` with the `ae-kit` class (`AI_KIT_SCOPE_CLASS`) on the app root.",
    "- Opt a stock component out of kit styles with `unstyled`, `variant=\"unstyled\"` or `data-ai-kit-unstyled`.",
    "",
    "## Custom looks",
    "",
    ...renderLookMarkdown({ level: 3 }),
  ]);
}

function renderLayouts(): string {
  return page("/docs/layouts", "Layouts", [
    "- Give the chat a bounded height: a flex column with `minHeight: 0` on every level down to `AgentChat`.",
    "- Measure the container, not the viewport. Below about 720px pass `wrapLines` and move side panes into a `Drawer`.",
    "- Full-page chat: a header aligned with the column, `AgentChat` with `contentWidth={760}`, `alignComposer`, `topFade`, `collapseToolRuns`, `withSearch`, `stickyPrompt`.",
    "- Chat with a sidebar: a 272px `SessionList` column on `--ae-bg-tertiary`; a drawer when narrow.",
    "- Chat with an inspector: Mantine `Splitter` with a collapsible pane for `DiffReview` or `BackgroundTasksPanel`; a bottom drawer on phones.",
    "- Settings page: `SettingsLayout` with `SettingsSection` and `SettingRow`; `fill: true` sections for panels that scroll themselves such as `McpSettingsPanel`.",
    "- Widget: `ChatLauncher` around `AgentChat` with `contentWidth=\"100%\"`.",
  ]);
}

function renderLauncher(): string {
  return page("/docs/launcher", "Embedding the launcher", [
    codeFence(`<ChatLauncher title="Assistant" unreadCount={unread}>
  <AgentChat {...chat} contentWidth="100%" wrapLines alignComposer emptyState={welcome} />
</ChatLauncher>`),
    "",
    "- `ChatLauncher` is a floating button that opens a non-modal chat panel. Escape and the close button return focus to the button; `keepMounted` (default `true`) keeps the chat state while closed; the panel opens full screen below `fullScreenBreakpoint` (520px). `withinPortal={false}` positions it inside a transformed container.",
    "- `mountChatLauncher(target, element, options)` renders into an open shadow root with its own `MantineProvider` and returns `{ container, unmount }`. Options: `shadow` (default `true`), `styles` (CSS text; `:root`, `html`, `body` are scoped to the widget), `styleUrls`, `adoptDocumentStyles` (development), `theme`, `colorScheme` (default `light`), `wrap`.",
    "",
    codeFence(`import mantineCss from "@mantine/core/styles.css?inline";
import baseCss from "@sinups/ai-kit/styles/base.css?inline";
import launcherCss from "@sinups/ai-kit/styles/ChatLauncher.css?inline";
import chatCss from "@sinups/ai-kit/styles/AgentChat.css?inline";
import providerCss from "@sinups/ai-kit/styles/AiKitProvider.css?inline";

const widget = mountChatLauncher(host, <SupportLauncher />, {
  styles: [mantineCss, baseCss, launcherCss, chatCss, providerCss],
  wrap: (element) => <AiKitProvider>{element}</AiKitProvider>,
});
widget.unmount();`),
  ]);
}

function renderWhatsNew(): string {
  return page("/docs/whats-new", "What's new", [
    "- New modules: primitives, MCP, agents, skills, permissions, hooks configuration, memory, sessions, message actions, background tasks, diff review, model settings, help, elicitation.",
    "- New chat components: AgentStatus, ContextUsage, ContextBreakdown, CompactBoundary, TurnSummary, ContextEventRow, HookActivity, IdleReturnPrompt, SpendThresholdNotice, TranscriptSearch, PromptHistorySearch, PastedTextAttachment, CodeBlock, ShellOutput.",
    "- AgentChat gained `emptyState`, `statusBar`, `messageActions`, `withSearch`, `stickyPrompt`, `collapseToolRuns`, `alignComposer`, `topFade`, `wrapLines`, `inputBarProps` and more; InputBar gained completions, a message queue, collapsed pastes and prompt history.",
    "- Theming: AiKitProvider, AiKitThemeCustomizer, createAiKitTheme, mergeAiKitTheme. Launcher: ChatLauncher, mountChatLauncher.",
    "- Breaking: `InputBar` `questionBar.onSubmit(answer, { questionIndex })` runs for every answered question with a 1-based index; skipping calls `questionBar.onSkip({ questionIndex })` instead of arriving as an answer with `kind: \"skip\"`.",
    "- Deprecated: `emptySuggestionsPosition` (suggestions always render above the composer); `ToolApproval` `approveLabel` and `rejectLabel` (use `labels.approve` and `labels.reject`).",
  ]);
}

function renderUtilities(): string {
  const parts: string[] = [];
  for (const group of getUtilityGroups()) {
    parts.push(`## ${group.title}`, "");
    for (const item of group.items) {
      parts.push(`- \`${item.signature}\`${item.description ? `: ${item.description}` : ""}`);
    }
    parts.push("");
  }
  return page("/docs/utilities", "Hooks and utilities", parts);
}

function renderMcp(): string {
  return page("/docs/ai", "Using with AI", [
    "## MCP server",
    "",
    `Claude Code: \`${CLAUDE_CODE_COMMAND}\``,
    "",
    "Cursor, VS Code (key `servers` instead of `mcpServers`) and other clients:",
    "",
    codeFence(MCP_JSON_CONFIG, "json"),
    "",
    "Codex (`~/.codex/config.toml`):",
    "",
    codeFence(CODEX_CONFIG, "toml"),
    "",
    ...MCP_TOOLS.map((tool) => `- \`${tool.name}\`: ${tool.description}`),
    "",
    "Prompts:",
    "",
    ...MCP_PROMPTS.map((prompt) => `- \`${prompt.name}\`: ${prompt.description}`),
    "",
    "## llms.txt",
    "",
    `- Index: ${LLMS_URL}`,
    `- Full docs: ${LLMS_FULL_URL}`,
    "",
    "## One component by address",
    "",
    `- Every component: ${REGISTRY_INDEX_URL}`,
    `- One component, with its docs, props and source: ${REGISTRY_ITEM_EXAMPLE_URL}`,
    `- Custom looks, with the JSON Schema and every token: ${LOOK_JSON_URL}`,
    "",
    "## Without MCP",
    "",
    codeFence(PROJECT_INSTRUCTIONS, "markdown"),
    "",
    "## Example prompts",
    "",
    ...EXAMPLE_PROMPTS.map((prompt) => `- ${prompt}`),
  ]);
}

function renderSkills(): string {
  return page("/docs/skills", "Skills", [
    codeFence("npx skills add sinups/ai-kit", "bash"),
    `The skill file is published at ${SKILL_URL}.`,
  ]);
}

const RELATED_EXPORTS: Record<string, string[]> = {
  ArtifactPanel: [
    "`ArtifactCard`: a card in an answer that opens an artifact in `ArtifactPanel`; the whole card is one button.",
  ],
  MessageActions: [
    "`MessageActionButton`: an icon button in the look of the message toolbar, for host actions in the `actions` slot of `MessageActions`.",
  ],
  Markdown: [
    "`MarkdownLinksProvider`: hands `onLinkClick` and `linkSchemes` to every `Markdown` inside, such as the answers of `AgentChat`; a link with a host scheme never navigates and only reaches `onLinkClick`.",
  ],
};

function renderComponent(name: string, group: string): string {
  const doc = COMPONENT_DOCS.find((item) => item.name === name);
  const guide = getComponentGuide(name);
  const blocks = doc?.blocks ?? [];
  const usage = blocks.find((block) => block.type === "usage");
  const summary = usage && usage.type === "usage" ? summarizeUsage(name) : "";
  const bullets = (items: string[] | undefined) => (items ?? []).map((item) => `- ${item}`);
  const parts: string[] = [`## ${name}`, ""];
  if (summary) parts.push(summary, "");
  parts.push(
    `- Page: ${SITE_URL}/docs/${componentIdFromName(name)}`,
    `- Section: ${group}`,
    `- Install: \`${INSTALL_COMMAND}\``,
    `- Import: \`${componentImportLine(name)}\``,
    `- JSON: ${SITE_URL}/r/${componentIdFromName(name)}.json`,
    "",
  );
  if (guide?.whenToUse?.length) parts.push("### When to use", "", ...bullets(guide.whenToUse), "");
  if (guide?.whenNotToUse?.length) parts.push("### When not to use", "", ...bullets(guide.whenNotToUse), "");
  for (const block of blocks) {
    parts.push(blockToMarkdown(block), "");
  }
  const related = RELATED_EXPORTS[name];
  if (related) {
    parts.push("### Related exports", "", ...related.map((line) => `- ${line}`), "");
  }
  const apiProps = getComponentProps(name);
  if (apiProps?.length) {
    parts.push("### Props", "", "| Prop | Type | Default | Description |", "| --- | --- | --- | --- |");
    for (const prop of apiProps) {
      const fallback = prop.defaultValue ? `\`${escapeCell(prop.defaultValue)}\`` : prop.required ? "required" : "–";
      parts.push(
        `| ${prop.name} | \`${escapeCell(prop.type)}\` | ${fallback} | ${escapeCell(prop.description ?? "")} |`,
      );
    }
    parts.push("");
  }
  if (guide?.keyboard?.length) {
    parts.push("### Keyboard", "", ...guide.keyboard.map((row) => `- ${row.keys.join(" / ")}: ${row.action}`), "");
  }
  if (guide?.accessibility?.length) parts.push("### Accessibility", "", ...bullets(guide.accessibility), "");
  if (guide?.motion?.length) parts.push("### Motion", "", ...bullets(guide.motion), "");
  if (guide?.responsive?.length) parts.push("### Responsive", "", ...bullets(guide.responsive), "");
  if (guide?.notesForAi?.length) parts.push("### Notes for AI", "", ...bullets(guide.notesForAi), "");
  parts.push(
    "### Requirements",
    "",
    ...PEER_DEPENDENCIES.map((peer) => `- \`${peer.name}\` ${peer.range}`),
    "- `@mantine/core/styles.css` and `@sinups/ai-kit/styles.css` imported once",
    "",
  );
  return parts.join("\n");
}

function renderAccessibility(): string {
  return page("/docs/accessibility", "Accessibility", [
    "- Built on Mantine: buttons, inputs, menus and dialogs keep their native roles, focus and keyboard behavior.",
    "- Focus rings only for the keyboard, via `:focus-visible`: a 2px outline 2px outside a control, or 2px inside a row.",
    "- Icon-only buttons have an `aria-label`, and most components take every word of their interface through a `labels` prop; SubagentTool, ActionRow and the empty TodoTool placeholder still have fixed English text.",
    "- The transcript is `role=\"log\"`; status changes are announced through `aria-live=\"polite\"` regions and `role=\"status\"`.",
    "- Running, failed and done come with a label or an icon next to the color. Exception: the severity dot of a ContextBreakdown suggestion is color only – state the urgency in its title.",
    "- Folded content is `inert` while it is closed.",
    "- In the composer, Enter sends and Shift+Enter adds a line; Enter never sends while an input method is composing.",
    "- Accents are tested for 4.5:1 text on the fill and on the background, and 3:1 for the fill against the background, in both schemes.",
    "- `prefers-reduced-motion`: inside AiKitProvider, Mantine transitions (Modal, Collapse, segmented indicators) become instant and the kit's appear, shimmer and glow animations stop. Not yet covered: the spinners of BashTool and PlanTool, Mantine Loader, 150ms chevron turns and a few hover fades – see each component's Motion section.",
  ]);
}

function renderChangelog(): string {
  const parts = [`# Changelog`, "", `URL: ${SITE_URL}/changelog`, ""];
  for (const release of CHANGELOG) {
    parts.push(`## ${release.version ? `v${release.version}` : "Unreleased"} (${release.date})${release.title ? `: ${release.title}` : ""}`, "");
    parts.push(...release.paragraphs, "");
    if (release.points) parts.push(...release.points.map((point) => `- ${point}`), "");
    if (release.components.length > 0) parts.push(`New components: ${release.components.join(", ")}`, "");
    if (release.updates) parts.push(...release.updates.map((update) => `- ${update.name}: ${update.description}`), "");
  }
  return parts.join("\n");
}

function renderDesignSystem(slug: string): () => string {
  return () => {
    const designPage = DESIGN_SYSTEM_PAGES.find((candidate) => candidate.slug === slug);
    if (!designPage) return "";
    const parts = [`# Design System: ${designPage.title}`, "", `URL: ${SITE_URL}/design-system/${slug}`, "", designPage.lead, ""];
    for (const group of designPage.groups) {
      parts.push(`## ${group.title}`, "");
      if (group.description) parts.push(group.description, "");
      for (const row of group.rows) {
        const id = row.token ? ` \`${row.token}\`` : "";
        const value = row.value ? ` (${row.value})` : "";
        parts.push(`- ${row.name}${id}${value}${row.description ? `: ${row.description}` : ""}`);
      }
      parts.push("");
    }
    return parts.join("\n");
  };
}

const GUIDE_RENDERERS: Record<string, () => string> = {
  "/docs/accessibility": renderAccessibility,
  "/changelog": renderChangelog,
  ...Object.fromEntries(DESIGN_SYSTEM_PAGES.map((designPage) => [`/design-system/${designPage.slug}`, renderDesignSystem(designPage.slug)])),
  "/docs": renderIntroduction,
  "/docs/installation": renderInstallation,
  "/docs/ai": renderMcp,
  "/docs/skills": renderSkills,
  "/docs/what-you-can-build": renderRecipes,
  "/docs/theming": renderTheming,
  "/docs/layouts": renderLayouts,
  "/docs/launcher": renderLauncher,
  "/docs/whats-new": renderWhatsNew,
  "/docs/utilities": renderUtilities,
};

export function GET() {
  const sections: string[] = [
    [
      "# AI UI Kit: full docs",
      "",
      `> ${INTRODUCTION_DESCRIPTION}`,
      "",
      `Package \`${PACKAGE_NAME}\` ${PACKAGE_VERSION}. Install: \`${INSTALL_COMMAND}\`. Index: ${LLMS_URL}`,
    ].join("\n"),
    renderEssentials(),
  ];

  for (const section of SIDEBAR_SECTIONS) {
    if (section.components) {
      sections.push(
        [`# ${section.title}`, "", ...section.items.map((item) => renderComponent(item.label, section.title))].join("\n"),
      );
      continue;
    }
    for (const item of section.items) {
      const render = GUIDE_RENDERERS[item.href];
      sections.push(
        render
          ? render()
          : page(item.href, item.label, []),
      );
    }
  }

  return new Response(sections.join("\n\n---\n\n") + "\n", {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, max-age=3600",
    },
  });
}
