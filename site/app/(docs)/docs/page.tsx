import Link from 'next/link';
import { DocCodeBlock } from '@/app/components/doc-code-block';
import { DocNavButton } from '@/app/components/doc-nav-button';
import { DocPageShell } from '@/app/components/doc-page-shell';
import { DocTable } from '@/app/components/doc-guide';
import { SIDEBAR_SECTIONS } from '@/app/data/sidebar';
import { getDocNav } from '@/app/utils/doc-nav';
import { buildPageMetadata } from '@/app/utils/page-metadata';
import { INTRODUCTION_DESCRIPTION } from '@/app/lib/doc-pages';
import { UPSTREAM_URL } from '@/app/lib/site';

export const metadata = buildPageMetadata({
  title: 'Introduction',
  description: INTRODUCTION_DESCRIPTION,
  path: '/docs',
  keywords: [
    'AI UI Kit introduction',
    'Mantine agent UI',
    'AI chat components',
    'React agent UI',
    'tool call UI',
    'streaming chat UI',
    'ai-elements alternative',
    'prompt-kit alternative',
  ],
});

const RECIPE_CHAT_WITH_TOOLS = `"use client";

import { Button, Group, Paper, Text } from "@mantine/core";
import { AgentChat, type CustomToolRendererProps } from "@sinups/ai-kit";
import type { ChatMessage } from "@sinups/ai-kit";

const messages: ChatMessage[] = [/* streamed from your backend */];

// Built-in cards (tool-Bash, tool-Edit, tool-Grep, tool-mcp__<server>__<tool>, ...) render automatically.
// toolRenderers adds or replaces cards by the full part type.
function DeployCard({ input, status, onAction }: CustomToolRendererProps) {
  return (
    <Paper withBorder p="xs">
      <Group justify="space-between">
        <Text size="sm">Deploy {String(input.service)} · {status}</Text>
        <Button size="xs" onClick={() => onAction?.("approve")}>Approve</Button>
      </Group>
    </Paper>
  );
}

export default function Chat() {
  return (
    <AgentChat
      messages={messages}
      status="ready"
      onSend={() => {}}
      onStop={() => {}}
      toolRenderers={{ "tool-Deploy": DeployCard }}
    />
  );
}`;

const RECIPE_COMPOSER = `"use client";

import { InputBar, ModeSelector, ModelPicker } from "@sinups/ai-kit";
import { IconBulb, IconPointer } from "@tabler/icons-react";

const modes = [
  { id: "agent", label: "Agent", icon: IconPointer },
  { id: "plan", label: "Plan", icon: IconBulb },
];

const models = [
  { id: "llama-3.3-70b", name: "Llama 3.3", version: "70B" },
  { id: "qwen-2.5-coder-32b", name: "Qwen 2.5 Coder", version: "32B" },
];

export default function Composer() {
  return (
    <InputBar
      status="ready"
      onSend={({ content }) => console.log(content)}
      onStop={() => {}}
      leftActions={
        <>
          <ModeSelector modes={modes} defaultValue="agent" />
          <ModelPicker models={models} defaultValue="llama-3.3-70b" />
        </>
      }
    />
  );
}`;

const COMPONENT_GROUPS = SIDEBAR_SECTIONS.filter((section) => section.components).map(
  (section) => ({ title: section.title, items: section.items })
);

const COMPONENT_COUNT = COMPONENT_GROUPS.reduce((count, group) => count + group.items.length, 0);

const NEXT_STEPS = [
  { label: 'Installation', href: '/docs/installation', description: 'Install the package, import the styles and render the first chat.' },
  { label: 'Theming', href: '/docs/theming', description: 'Accent, radius, density, style and dark mode, or any token.' },
  { label: 'Using with AI', href: '/docs/ai', description: 'Connect your coding assistant so it can find and add components.' },
];

export default function IntroductionPage() {
  const { previousHref, nextHref } = getDocNav('/docs');

  return (
    <DocPageShell>
      <header id="overview" className="space-y-2 scroll-mt-8">
        <div className="flex flex-col-reverse items-start gap-3 sm:flex-row sm:items-start sm:justify-between">
          <h1 className="doc-title">Introduction</h1>
          <DocNavButton
            title="Introduction"
            description="An open-source chat and agent UI kit built on Mantine."
            previousHref={previousHref}
            nextHref={nextHref}
          />
        </div>
        <p className="doc-p">
          AI UI Kit is an open-source UI kit for agent products, built on top of{' '}
          <a
            href="https://mantine.dev"
            className="doc-link"
            target="_blank"
            rel="noreferrer"
          >
            Mantine
          </a>
          . It covers the chat (messages, tool cards, streaming states, the composer) and the
          screens around it: settings, MCP servers, agents, skills, permissions, hooks, memory,
          sessions, background tasks, diff review, a theme provider and an embeddable launcher.
          Install one package and use the components like any other Mantine extension: they follow
          your theme, color scheme and fonts.
        </p>
        <p className="doc-p">
          The goal is not to be a framework. It gives you the pieces a production agent UI needs
          (streaming markdown, diffed edits, plan approvals, tool invocations, clarifying questions)
          so you can focus on the model side. The API is typed around{' '}
          <code className="code-doc">ChatMessage</code> and{' '}
          <code className="code-doc">ChatStatus</code> from the{' '}
          <a
            href="https://sdk.vercel.ai/"
            className="doc-link"
            target="_blank"
            rel="noreferrer"
          >
            Vercel AI SDK
          </a>
          , so <code className="code-doc">useChat</code> plugs in directly.
        </p>
      </header>

      <div id="organized" className="space-y-3 scroll-mt-8">
        <h2 className="doc-h2">How it is organized</h2>
        <p className="doc-p">
          {COMPONENT_COUNT} documented components, grouped by what they do. Use them one by one, or
          drop in <code className="code-doc">AgentChat</code> to get the chat pieces wired together.
          The <Link href="/design-system" className="doc-link">Design System</Link> describes the
          tokens they share.
        </p>
        <DocTable
          columns={['Group', 'Components']}
          rows={COMPONENT_GROUPS.map((group) => [
            <span key="g" className="font-medium text-doc-text">
              {group.title}
            </span>,
            <span key="c">
              {group.items.map((item, index) => (
                <span key={item.href}>
                  {index > 0 && ', '}
                  <Link href={item.href} className="hover:text-doc-text">
                    {item.label}
                  </Link>
                </span>
              ))}
            </span>,
          ])}
        />
      </div>
      <div id="reading" className="space-y-3 scroll-mt-8">
        <h2 className="doc-h2">Reading a component page</h2>
        <p className="doc-p">Every component page follows the same order, so you can jump straight to what you need:</p>
        <ul className="doc-list">
          <li>Preview and Code – try it in both themes and both styles, then read the exact code.</li>
          <li>Installation – one npm command; every component comes from the same package.</li>
          <li>Usage, examples and API reference – copyable code and every prop with its type and default.</li>
          <li>When to use and when not to, keyboard, accessibility, motion and responsive behavior.</li>
        </ul>
        <p className="doc-p">Press ⌘K anywhere to search.</p>
      </div>
      <div id="quick-start" className="space-y-3 scroll-mt-8">
        <h2 className="doc-h2">Quick start</h2>
        <p className="doc-p">
          Head to{' '}
          <Link
            href="/docs/installation"
            className="doc-link"
          >
            Installation
          </Link>{' '}
          for prerequisites, styles and your first component. In short:
        </p>
        <DocCodeBlock
          code="npm install @sinups/ai-kit @mantine/core @mantine/hooks @tabler/icons-react"
          language="bash"
        />
      </div>

      <div id="recipes" className="space-y-4 scroll-mt-8">
        <h2 className="doc-h2">Composition recipes</h2>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-doc-text">Chat with tool renderers</h3>
          <p className="doc-p">
            <code className="code-doc">AgentChat</code> renders built-in cards for Bash, Edit,
            Search, Todo, Plan, subagent and MCP tool parts on its own. Add your own card with{' '}
            <code className="code-doc">toolRenderers</code>, keyed by the full part type such as{' '}
            <code className="code-doc">tool-Deploy</code>.
          </p>
          <DocCodeBlock code={RECIPE_CHAT_WITH_TOOLS} language="tsx" />
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-doc-text">Composer with mode and model pickers</h3>
          <p className="doc-p">
            <code className="code-doc">InputBar</code> accepts any React node in{' '}
            <code className="code-doc">leftActions</code> /{' '}
            <code className="code-doc">rightActions</code>. Drop in{' '}
            <code className="code-doc">ModeSelector</code> and{' '}
            <code className="code-doc">ModelPicker</code> for a familiar composer.
          </p>
          <DocCodeBlock code={RECIPE_COMPOSER} language="tsx" />
        </div>
      </div>

      <div id="works-with" className="space-y-3 scroll-mt-8">
        <h2 className="doc-h2">Works with</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <a
            href="https://sdk.vercel.ai/"
            target="_blank"
            rel="noreferrer"
            className="rounded-lg border border-border bg-background p-4 hover:bg-muted/40 transition-colors"
          >
            <div className="text-sm font-medium text-an-foreground">Vercel AI SDK</div>
            <p className="text-sm text-muted-foreground">
              Designed around <code className="code-doc">ChatMessage</code>. Drop-in with{' '}
              <code className="code-doc">useChat</code>.
            </p>
          </a>
          <Link
            href="/docs/ai"
            className="rounded-lg border border-border bg-background p-4 hover:bg-muted/40 transition-colors"
          >
            <div className="text-sm font-medium text-an-foreground">MCP</div>
            <p className="text-sm text-muted-foreground">
              Give your AI assistant the full docs through an MCP server.
            </p>
          </Link>
          <Link
            href="/docs/skills"
            className="rounded-lg border border-border bg-background p-4 hover:bg-muted/40 transition-colors"
          >
            <div className="text-sm font-medium text-an-foreground">Skills</div>
            <p className="text-sm text-muted-foreground">
              Project-aware context so AI coding assistants compose the components correctly.
            </p>
          </Link>
        </div>
      </div>

      <div id="credits" className="space-y-3 scroll-mt-8">
        <h2 className="doc-h2">Credits</h2>
        <p className="doc-p">
          AI UI Kit is a fork of{' '}
          <a
            href={UPSTREAM_URL}
            className="doc-link"
            target="_blank"
            rel="noreferrer"
          >
            Agent Elements
          </a>{' '}
          by 21st.dev, released under the MIT license. The component design, behavior, examples and
          this documentation site come from that project. What changed: the Tailwind and shadcn
          implementation was replaced with Mantine primitives and theme tokens, the registry-based
          install became a single npm package, and the parts tied to the 21st.dev Agent SDK (relay,
          sandbox and deploy flows) were removed.
        </p>
        <p className="doc-p">
          If you are on Tailwind and shadcn, use the original. If you are on Mantine, you get the
          same components without a second styling system.
        </p>
      </div>
      <div id="next" className="space-y-3 scroll-mt-8">
        <h2 className="doc-h2">Next steps</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {NEXT_STEPS.map((step) => (
            <Link
              key={step.href}
              href={step.href}
              className="rounded-[14px] bg-doc-surface p-4 shadow-[0_0_0_1px_var(--doc-card-stroke)] transition-shadow hover:shadow-[0_0_0_1px_var(--doc-card-stroke),0_4px_12px_-6px_rgb(0_0_0/0.09)]"
            >
              <span className="block text-sm font-medium text-doc-text">{step.label}</span>
              <span className="mt-1 block text-[13px] leading-5 text-doc-text-muted">{step.description}</span>
            </Link>
          ))}
        </div>
      </div>
    </DocPageShell>
  );
}
