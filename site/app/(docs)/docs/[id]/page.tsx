import type { Metadata } from "next";
import { getComponentProps } from "@/app/components/[id]/api-reference";
import {
  COMPONENT_DOCS,
  buildComponentBlocks,
  type ComponentTextBlock,
  componentIdFromName,
} from "@/app/data/component-docs";
import { DocCodeBlock } from "@/app/components/doc-code-block";
import { ComponentPreview } from "@/app/components/component-preview";
import { COMPONENT_NAV_ITEMS, SIDEBAR_SECTIONS } from "@/app/data/sidebar";
import Link from "next/link";

/**
 * Per-component overrides for the detail preview pane height.
 * Small widgets (pickers, buttons) don't need the default 450px canvas.
 * Keys are normalized component ids (kebab-case).
 */
const PREVIEW_HEIGHTS: Record<string, string> = {
  "model-picker": "140px",
  "mode-selector": "140px",
  "send-button": "140px",
  "attachment-button": "140px",
  "spiral-loader": "140px",
  "text-shimmer": "140px",
  wizard: "560px",
  "confirm-dialog": "200px",
  "settings-layout": "600px",
  "master-detail": "540px",
  "entity-list": "560px",
  "command-palette": "220px",
  "status-badge": "220px",
  "shortcut-hint": "240px",
  "key-value-editor": "520px",
  "schema-view": "620px",
  "mcp-settings-panel": "680px",
  "mcp-server-list": "620px",
  "mcp-server-detail": "660px",
  "mcp-tool-detail": "660px",
  "mcp-server-wizard": "640px",
  "permission-rules-panel": "680px",
  "add-permission-rule-wizard": "220px",
  "permission-rule-input": "520px",
  "permission-mode-selector": "260px",
  "hooks-panel": "680px",
  "hook-wizard": "220px",
  "agents-settings-panel": "680px",
  "agent-list": "560px",
  "agent-detail": "640px",
  "agent-editor": "680px",
  "agent-create-wizard": "220px",
  "tool-selector": "560px",
  "agent-avatar": "240px",
  "skills-settings-panel": "680px",
  "skill-catalog": "560px",
  "skill-detail": "620px",
  "skill-editor": "640px",
  "skill-picker": "320px",
  "session-list": "620px",
  "session-preview": "600px",
  "export-dialog": "200px",
  "message-actions": "300px",
  "edit-message-composer": "240px",
  "feedback-form": "400px",
  "plan-approval": "520px",
  "rewind-dialog": "200px",
  "tool-result-notice": "360px",
  "memory-notice": "300px",
  "command-chip": "200px",
  "commands-help": "560px",
  "model-settings-panel": "680px",
  "effort-selector": "360px",
  "output-style-picker": "520px",
  "usage-panel": "720px",
  "status-panel": "640px",
  "background-tasks-panel": "680px",
  "task-list": "640px",
  "task-detail": "640px",
  "agent-tree": "360px",
  "task-status-pill": "200px",
  "diff-review": "720px",
  "chat-launcher": "660px",
  "chat-inspector-layout": "600px",
  "diff-file-list": "560px",
  "diff-file-view": "720px",
};

/**
 * Component ids whose previews are taller panels: centered while they fit,
 * scrolled from the top when they grow (wizard steps, opened sections).
 */
const PANEL_PREVIEW_IDS = new Set<string>([
  "wizard",
  "settings-layout",
  "master-detail",
  "entity-list",
  "key-value-editor",
  "schema-view",
  "mcp-settings-panel",
  "mcp-server-list",
  "mcp-server-detail",
  "mcp-tool-detail",
  "mcp-server-wizard",
  "permission-rules-panel",
  "permission-rule-input",
  "hooks-panel",
  "agents-settings-panel",
  "agent-list",
  "agent-detail",
  "agent-editor",
  "tool-selector",
  "skills-settings-panel",
  "skill-catalog",
  "skill-detail",
  "skill-editor",
  "session-list",
  "session-preview",
  "message-actions",
  "feedback-form",
  "plan-approval",
  "tool-result-notice",
  "memory-notice",
  "commands-help",
  "model-settings-panel",
  "effort-selector",
  "output-style-picker",
  "usage-panel",
  "status-panel",
  "background-tasks-panel",
  "task-list",
  "task-detail",
  "agent-tree",
  "diff-review",
  "diff-file-list",
  "diff-file-view",
  "chat-launcher",
]);

/**
 * Component ids whose preview should be horizontally centered rather than
 * stretched to fill the pane. Use for small widgets that read as a single
 * control (buttons, pickers, loaders). Tool components stay left-aligned
 * because that matches how they render in the transcript.
 */
const COMPACT_PREVIEW_IDS = new Set<string>([
  "send-button",
  "attachment-button",
  "model-picker",
  "mode-selector",
  "spiral-loader",
  "text-shimmer",
  "file-attachment",
]);

/**
 * Component ids whose preview should render edge-to-edge (no pane padding).
 * Use for chat-style components whose internal scroll should span the full
 * preview card.
 */
const FULLBLEED_PREVIEW_IDS = new Set<string>([
  "message-list",
  "agent-chat",
]);

/**
 * Per-example height overrides keyed by previewId. Use when a specific
 * example needs more room than its parent component's compact height
 * (e.g. a picker docs page is compact, but its "Inside InputBar" example
 * embeds a full composer).
 */
const EXAMPLE_HEIGHTS: Record<string, string> = {
  "AgentChat/presentation": "540px",
  "AgentChat/tool-catalog": "460px",
  "AgentChat/labels": "560px",
  "AgentChat/working-row": "420px",
  "MessageList/presentation": "540px",
  "ThinkingTool/labels": "200px",
  "ModelPicker/in-input-bar": "220px",
  "ModeSelector/in-input-bar": "220px",
  "FileAttachment/basic": "220px",
  "FileAttachment/image": "220px",
  "FileAttachment/removable": "220px",
  "InputBar/full-width": "220px",
  "ContextUsage/in-input-bar": "320px",
  "ErrorMessage/basic": "220px",
  "ErrorMessage/retry": "220px",
  "ErrorMessage/limit": "220px",
  "AgentStatus/paused": "160px",
  "CompactBoundary/plain": "220px",
  "Wizard/modal": "200px",
  "SettingsLayout/rows": "520px",
  "McpServerList/states": "380px",
  "McpServerWizard/modal": "200px",
  "KeyValueEditor/headers": "440px",
  "PermissionModeSelector/select": "300px",
  "ConfirmDialog/rejected": "200px",
  "CommandPalette/recent": "220px",
  "AgentList/states": "380px",
  "SkillCatalog/states": "380px",
  "AgentCreateWizard/manual": "220px",
  "AgentEditor/narrow": "680px",
  "SkillCatalog/grid": "520px",
  "SessionList/states": "380px",
  "SessionList/history": "680px",
  "SessionList/history-narrow": "680px",
  "MessageActions/message-list": "600px",
  "MessageActions/message-list-narrow": "600px",
  "CommandsHelp/narrow": "560px",
  "CommandsHelp/palette": "200px",
  "EffortSelector/inline": "160px",
  "OutputStylePicker/narrow": "560px",
  "UsagePanel/states": "420px",
  "BackgroundTasksPanel/drawer": "160px",
  "TaskList/states": "420px",
  "DiffReview/modal": "200px",
  "DiffFileView/stubs": "560px",
};

/**
 * Example previewIds that should render full-width (not compact-centered)
 * even when the parent doc page is compact. Use for examples that embed a
 * full composer or a wide layout inside a compact page.
 */
const FULLWIDTH_EXAMPLE_IDS = new Set<string>([
  "ModelPicker/in-input-bar",
  "ModeSelector/in-input-bar",
  "ContextUsage/in-input-bar",
]);

/**
 * Component ids whose preview should be constrained to the chat column
 * width (matches InputBar's max-w-an). Use for tool renderers and message
 * bubbles so they read as they would inline in a transcript.
 */
const CHAT_WIDTH_PREVIEW_IDS = new Set<string>([
  "bash-tool",
  "edit-tool",
  "search-tool",
  "todo-tool",
  "plan-tool",
  "question-tool",
  "tool-group",
  "subagent-tool",
  "mcp-tool",
  "thinking-tool",
  "generic-tool",
  "error-message",
  "user-message",
  "tool-approval-footer",
  "agent-status",
  "compact-boundary",
]);
import { ComponentExamplePreview } from "@/app/components/component-example-preview";
import { DocNavButton } from "@/app/components/doc-nav-button";
import { PreviewCodeTabs } from "@/app/components/preview-code-tabs";
import { buildExampleSource } from "@/app/lib/wrap-example-code";
import { ComponentSource } from "@/app/components/component-source";
import { CliCommands } from "@/app/components/cli-commands";
import { getPrimarySourcePath } from "@/app/lib/component-source";
import { Markdown } from "@sinups/ai-kit";
import { cn } from "@/lib/utils";
import { IconChevronRight } from "@tabler/icons-react";
import { InstallLine } from "@/app/components/install-line";
import { getComponentGuide } from "@/app/data/component-guides";
import { SITE_URL } from "@/app/lib/site";
import { buildPageMetadata } from "@/app/utils/page-metadata";
import { getComponentSeo } from "@/app/utils/component-seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return COMPONENT_DOCS.map((item) => ({ id: componentIdFromName(item.name) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string | string[] }>;
}): Promise<Metadata> {
  const resolvedParams = await params;
  const rawId = Array.isArray(resolvedParams.id)
    ? resolvedParams.id[0]
    : resolvedParams.id;
  const normalizedId = (rawId ?? "").toLowerCase();
  const component = COMPONENT_DOCS.find(
    (item) => componentIdFromName(item.name) === normalizedId,
  );
  if (!component) {
    return {
      title: "Component not found",
      robots: { index: false, follow: false },
    };
  }
  const seo = getComponentSeo(component.name);
  return buildPageMetadata({
    title: component.name,
    description: seo.description,
    keywords: seo.keywords,
    path: `/docs/${componentIdFromName(component.name)}`,
  });
}

export default async function ComponentPage({
  params,
}: {
  params: Promise<{ id: string | string[] }>;
}) {
  const resolvedParams = await params;
  const rawId = Array.isArray(resolvedParams.id)
    ? resolvedParams.id[0]
    : resolvedParams.id;
  const normalizedId = (rawId ?? "").toLowerCase();
  const component = COMPONENT_DOCS.find((item) => {
    const base = componentIdFromName(item.name);
    return base === normalizedId;
  });
  const blocks = component
    ? (component.blocks ?? buildComponentBlocks(component.name))
    : [];
  const codeBlock = blocks.find(
    (block): block is ComponentTextBlock => block.type === "code",
  );
  const usageBlock = blocks.find(
    (block): block is ComponentTextBlock => block.type === "usage",
  );
  const guideBlocks = blocks.filter(
    (block): block is ComponentTextBlock => block.type === "usage" && block !== usageBlock,
  );
  const exampleBlocks = blocks.filter((block) => block.type === "example");

  if (!component) {
    return (
      <div className="flex flex-col gap-3 max-w-3xl">
        <h1 className="text-2xl font-medium text-an-foreground">
          Component not found
        </h1>
        <p className="text-base text-muted-foreground">
          No component matches the requested id.
        </p>
      </div>
    );
  }

  const apiProps = getComponentProps(component.name);
  const docItems = COMPONENT_NAV_ITEMS;
  const currentHref = `/docs/${componentIdFromName(component.name)}`;
  const currentIndex = docItems.findIndex((item) => item.href === currentHref);
  const previousHref =
    currentIndex > 0 ? docItems[currentIndex - 1]?.href : undefined;
  const nextHref =
    currentIndex >= 0 ? docItems[currentIndex + 1]?.href : undefined;
  const resolvedPreviousHref = previousHref;
  const description = getComponentDescription(
    component.name,
    usageBlock?.content,
  );
  const lead =
    component.name === "AgentChat" ? description : firstSentence(description);
  const usageRest =
    component.name === "AgentChat"
      ? usageBlock?.content.replace(/\s+/g, " ").trim()
      : description.replace(/\s+/g, " ").trim().slice(lead.length).trim();
  const hasSource = Boolean(getPrimarySourcePath(normalizedId));
  const group = SIDEBAR_SECTIONS.find(
    (section) => section.components && section.items.some((item) => item.href === currentHref),
  );
  const related = (group?.items ?? []).filter((item) => item.href !== currentHref);
  const guide = getComponentGuide(component.name);

  const installCommand = "npm install @sinups/ai-kit @mantine/core @mantine/hooks @tabler/icons-react";
  const promptText = buildComponentPrompt({
    name: component.name,
    description,
    url: `${SITE_URL}${currentHref}`,
    installCommand,
  });
  const relatedCards = related.map((item) => ({
    ...item,
    description: getComponentSummary(item.href),
  }));

  return (
    <div className="mx-auto max-w-[894px] pt-5">
      <article className="flex min-w-0 flex-col">
        <header id="overview" className="flex flex-col scroll-mt-6">
          <div className="flex items-center justify-between gap-3">
            <nav aria-label="Breadcrumb" className="flex h-6 min-w-0 items-center gap-1.5 text-[13px] text-doc-text-muted">
              <Link href="/" className="transition-colors hover:text-doc-text">
                Components
              </Link>
              {group && (
                <>
                  <IconChevronRight className="size-3.5 shrink-0 opacity-60" aria-hidden />
                  <span>{group.title}</span>
                </>
              )}
              <IconChevronRight className="size-3.5 shrink-0 opacity-60" aria-hidden />
              <span className="truncate text-doc-text" aria-current="page">
                {component.name}
              </span>
            </nav>
            <DocNavButton
              title={component.name}
              description={description}
              code={codeBlock?.content}
              usage={usageBlock?.content}
              examples={exampleBlocks.map((block) => ({
                title: block.title,
                code: block.code,
              }))}
              apiProps={apiProps}
              installCommand={installCommand}
              previousHref={resolvedPreviousHref}
              nextHref={nextHref}
            />
          </div>
          <h1 className="pt-3.5 text-doc-text">{component.name}</h1>
          <Markdown
            content={lead}
            className="pt-2 text-base leading-6 text-doc-text-muted [&_.an-md-p]:m-0 [&_.an-md-p]:text-base [&_.an-md-p]:leading-6 [&_.an-md-p]:text-doc-text-muted [&_a]:text-doc-text [&_a]:underline [&_a]:decoration-doc-border [&_a]:underline-offset-[3px] text-pretty"
          />
          <div className="pt-4">
            <InstallLine command={installCommand} />
          </div>
        </header>

        <div className="pt-6">

        <PreviewCodeTabs
          label={component.name}
          resetHotkey
          promptText={promptText}
          preview={<ComponentPreview name={component.name} />}
          code={
            codeBlock ? (
              <DocCodeBlock
                code={codeBlock.content}
                language="tsx"
                variant="plain"
              />
            ) : null
          }
          codeText={codeBlock?.content}
          height={PREVIEW_HEIGHTS[normalizedId] ?? "450px"}
          previewClassName={previewClassFor(normalizedId)}
        />
        </div>

        {guide?.whenToUse && (
          <DocSection id="when-to-use" title="When to use">
            <BulletList items={guide.whenToUse} />
          </DocSection>
        )}
        {guide?.whenNotToUse && (
          <DocSection id="when-not-to-use" title="When not to use">
            <BulletList items={guide.whenNotToUse} />
          </DocSection>
        )}


        <DocSection id="installation" title="Installation">
          <p className={P_CLASS}>
            The whole kit ships as one package. Render components inside your{" "}
            <code className={TOKEN_CLASS}>MantineProvider</code> and an{" "}
            <code className={TOKEN_CLASS}>AiKitProvider</code>.
          </p>
          <CliCommands />
        </DocSection>

        {exampleBlocks.length > 0 && (
          <DocSection id="examples" title="Examples">
            <div className="flex flex-col gap-4">
              {exampleBlocks.map((block) => {
                const fullCode = buildExampleSource(component.name, block.code);
                return (
                  <div
                    key={block.title}
                    id={`example-${componentIdFromName(block.title)}`}
                    className="flex flex-col scroll-mt-6"
                  >
                    <h3 className="py-2 text-sm font-semibold text-doc-text">
                      {block.title}
                    </h3>
                    <PreviewCodeTabs
                      label={block.title}
                                  preview={<ComponentExamplePreview previewId={block.previewId} />}
                      code={
                        <DocCodeBlock code={fullCode} language="tsx" variant="plain" />
                      }
                      codeText={fullCode}
                      height={
                        EXAMPLE_HEIGHTS[block.previewId] ??
                        (FULLBLEED_PREVIEW_IDS.has(normalizedId)
                          ? "450px"
                          : (PREVIEW_HEIGHTS[normalizedId] ?? "450px"))
                      }
                      previewClassName={
                        FULLWIDTH_EXAMPLE_IDS.has(block.previewId)
                          ? undefined
                          : previewClassFor(normalizedId)
                      }
                    />
                  </div>
                );
              })}
            </div>
          </DocSection>
        )}

        {apiProps && apiProps.length > 0 && (
          <DocSection id="api" title="API reference">
            <h3 className="py-2 text-sm font-semibold text-doc-text">{component.name}</h3>
            <div className="overflow-x-auto rounded-xl p-[3px] shadow-[0_0_0_1px_hsl(var(--doc-border))]">
              <table className="w-full min-w-[640px] border-separate border-spacing-0 text-left text-[13px] leading-5">
                <thead>
                  <tr className="text-doc-text-muted">
                    <th scope="col" className="h-10 px-3.5 font-medium">Prop</th>
                    <th scope="col" className="h-10 px-3.5 font-medium">Type</th>
                    <th scope="col" className="h-10 px-3.5 font-medium">Default</th>
                    <th scope="col" className="h-10 px-3.5 font-medium">Description</th>
                  </tr>
                </thead>
                <tbody>
                  {apiProps.map((prop) => (
                    <tr
                      key={prop.name}
                      className="align-top text-doc-text-muted odd:[&>td]:bg-doc-row-stripe [&>td:first-child]:rounded-l-[9px] [&>td:last-child]:rounded-r-[9px]"
                    >
                      <td className="whitespace-nowrap px-3.5 py-3">
                        <code className={TOKEN_CLASS}>{prop.name}</code>
                        {prop.required && (
                          <span className="ml-1.5 text-xs text-doc-text-subtle">required</span>
                        )}
                      </td>
                      <td className="max-w-[240px] px-3.5 py-3">
                        <code className={cn(TOKEN_CLASS, "text-doc-text-muted break-words [box-decoration-break:clone]")}>
                          {prop.type}
                        </code>
                      </td>
                      <td className="px-3.5 py-3">
                        {prop.defaultValue ? (
                          <code className={cn(TOKEN_CLASS, "break-words [box-decoration-break:clone]")}>{prop.defaultValue}</code>
                        ) : (
                          <span className="text-doc-text-subtle">–</span>
                        )}
                      </td>
                      <td className="min-w-[220px] px-3.5 py-3 text-pretty">
                        {prop.description ? <InlineCodeText text={prop.description} /> : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </DocSection>
        )}

        {usageRest && (
          <DocSection id="usage-notes" title="Usage notes">
            <Markdown content={usageRest} className={PROSE_CLASS} />
          </DocSection>
        )}
        {guideBlocks.map((block) => (
          <DocSection
            key={block.title}
            id={`guide-${componentIdFromName(block.title)}`}
            title={block.title}
          >
            <Markdown
              content={block.content}
              className={PROSE_CLASS}
            />
          </DocSection>
        ))}
        {guide?.keyboard && (
          <DocSection id="keyboard" title="Keyboard interactions">
            <div className="overflow-hidden rounded-xl ring-1 ring-doc-border/70 dark:ring-white/8">
              <table className="w-full border-collapse text-left text-sm">
                <tbody className="divide-y divide-border">
                  {guide.keyboard.map((row) => (
                    <tr key={row.keys.join("+")} className="align-top">
                      <th scope="row" className="w-44 px-3 py-2.5 font-normal whitespace-nowrap">
                        {row.keys.map((key, index) => (
                          <span key={key}>
                            {index > 0 && <span className="mx-1.5 text-muted-foreground">or</span>}
                            <kbd className="inline-flex h-6 min-w-6 items-center justify-center rounded-md border border-border bg-background px-1.5 font-sans text-xs text-an-foreground shadow-xs">
                              {key}
                            </kbd>
                          </span>
                        ))}
                      </th>
                      <td className="px-3 py-2.5 text-muted-foreground text-pretty">{row.action}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </DocSection>
        )}
        {guide?.accessibility && (
          <DocSection id="accessibility" title="Accessibility">
            <BulletList items={guide.accessibility} />
          </DocSection>
        )}
        {guide?.motion && (
          <DocSection id="motion" title="Motion">
            <BulletList items={guide.motion} />
          </DocSection>
        )}
        {guide?.responsive && (
          <DocSection id="responsive" title="Responsive behavior">
            <BulletList items={guide.responsive} />
          </DocSection>
        )}
        {guide?.notesForAi && (
          <DocSection
            id="notes-for-ai"
            title="Notes for AI"
            lead="Give your coding agent this summary instead of screenshots."
          >
            <BulletList items={guide.notesForAi} />
          </DocSection>
        )}

        {hasSource && (
          <DocSection
            id="source"
            title="Source"
            lead="The component source as it ships in the package. Useful as a reference, or as a starting point if you want to fork a piece."
          >
            <ComponentSource name={normalizedId} />
          </DocSection>
        )}

        {relatedCards.length > 0 && group && (
          <DocSection id="related" title="Related" lead={`Other components in the ${group.title} group.`}>
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {relatedCards.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="flex h-full flex-col gap-1 rounded-xl p-4 ring-1 ring-doc-border/70 transition-colors hover:bg-muted/50 dark:ring-white/8"
                  >
                    <span className="text-sm font-medium text-an-foreground">{item.label}</span>
                    {item.description && (
                      <span className="line-clamp-2 text-sm text-muted-foreground">
                        {item.description}
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </DocSection>
        )}
      </article>
    </div>
  );
}

const P_CLASS = "pb-3 text-sm leading-[22px] text-doc-text-muted text-pretty";

const TOKEN_CLASS =
  "rounded-md bg-doc-muted-bg px-1.5 py-px font-mono text-[12.5px] text-doc-text";

const PROSE_CLASS =
  "text-sm leading-[22px] text-doc-text-muted text-pretty [&_.an-md-p]:text-sm [&_.an-md-p]:leading-[22px] [&_.an-md-p]:text-doc-text-muted [&_a]:text-doc-text [&_a]:underline [&_a]:decoration-doc-border [&_a]:underline-offset-[3px]";

function firstSentence(text: string): string {
  const flat = text.replace(/\s+/g, " ").trim();
  let inCode = false;
  for (let index = 0; index < flat.length; index += 1) {
    if (flat[index] === "`") inCode = !inCode;
    if (!inCode && /[.!?]/.test(flat[index] ?? "") && (index === flat.length - 1 || flat[index + 1] === " ")) {
      return flat.slice(0, index + 1);
    }
  }
  return flat;
}

function previewClassFor(id: string): string | undefined {
  if (COMPACT_PREVIEW_IDS.has(id)) return "[&_[data-slot=preview]]:!w-auto";
  if (FULLBLEED_PREVIEW_IDS.has(id)) return "!p-0 !items-stretch [&_[data-slot=preview]]:h-full";
  if (CHAT_WIDTH_PREVIEW_IDS.has(id)) {
    return "[align-items:safe_center]! [&_[data-slot=preview]]:!max-w-an [&_[data-slot=preview]]:!mx-auto";
  }
  if (PANEL_PREVIEW_IDS.has(id)) return "[align-items:safe_center]! !p-4";
  return undefined;
}

function DocSection({
  id,
  title,
  lead,
  children,
}: {
  id: string;
  title: string;
  lead?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="flex flex-col pt-12 scroll-mt-6">
      <h2
        id={`${id}-title`}
        className="pb-2 text-xl leading-6 font-semibold tracking-[-0.4px] text-doc-text"
      >
        {title}
      </h2>
      {lead && <p className={P_CLASS}>{lead}</p>}
      {children}
    </section>
  );
}

function InlineCodeText({ text }: { text: string }) {
  return (
    <>
      {text.split(/(`[^`]+`)/g).map((part, index) =>
        part.startsWith("`") && part.endsWith("`") && part.length > 1 ? (
          <code key={index} className={TOKEN_CLASS}>
            {part.slice(1, -1)}
          </code>
        ) : (
          part
        ),
      )}
    </>
  );
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="mt-2 grid list-disc gap-2 pl-[18px] text-sm leading-[22px] text-doc-text-muted marker:text-doc-text-subtle">
      {items.map((item) => (
        <li key={item} className="text-pretty">
          <Markdown
            content={item}
            className="text-sm leading-[22px] text-doc-text-muted [&_.an-md-p]:m-0 [&_.an-md-p]:text-sm [&_.an-md-p]:leading-[22px] [&_.an-md-p]:text-doc-text-muted"
          />
        </li>
      ))}
    </ul>
  );
}

function getComponentSummary(href: string): string | undefined {
  const id = href.split("/").pop() ?? "";
  const doc = COMPONENT_DOCS.find((item) => componentIdFromName(item.name) === id);
  if (!doc) return undefined;
  const usage = (doc.blocks ?? buildComponentBlocks(doc.name)).find(
    (block): block is ComponentTextBlock => block.type === "usage",
  );
  return usage?.content.replace(/\s+/g, " ").replace(/[`*]/g, "").trim();
}

function buildComponentPrompt({
  name,
  description,
  url,
  installCommand,
}: {
  name: string;
  description: string;
  url: string;
  installCommand: string;
}): string {
  return [
    `Add the ${name} component from @sinups/ai-kit to this project.`,
    "",
    `What it is: ${description.replace(/\s+/g, " ").trim()}`,
    `Documentation: ${url}`,
    `Full docs for agents: ${SITE_URL}/llms-full.txt`,
    "",
    `Install: ${installCommand}`,
    "Render it inside the app's MantineProvider and an AiKitProvider.",
    "Use only the props listed in the API reference, wire every status and label to real app state, and keep the kit's own styles.",
  ].join("\n");
}

function getComponentDescription(
  componentName: string,
  usageContent?: string,
): string {
  if (componentName === "AgentChat") {
    return "Create a full chat surface with messages, status, and send/stop handlers. Messages are compatible with `useChat` from the Vercel AI SDK, see [Installation](/docs/installation).";
  }
  if (!usageContent) return `${componentName} component documentation.`;

  const normalized = usageContent.replace(/\s+/g, " ").trim();
  return normalized || `${componentName} component documentation.`;
}
