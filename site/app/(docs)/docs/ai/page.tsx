import Link from "next/link";
import { DocCodeBlock } from "@/app/components/doc-code-block";
import { DocPageShell } from "@/app/components/doc-page-shell";
import { Bullets, C, docLinkClass, GuideHeader, GuideSection, P } from "@/app/components/doc-guide";
import {
  CLAUDE_CODE_COMMAND,
  CODEX_CONFIG,
  EXAMPLE_PROMPT,
  LLMS_FULL_URL,
  LLMS_URL,
  MCP_JSON_CONFIG,
  MCP_PROMPTS,
  MCP_TOOLS,
  PROJECT_INSTRUCTIONS,
  REGISTRY_INDEX_URL,
  REGISTRY_ITEM_EXAMPLE_URL,
} from "@/app/lib/mcp-setup";
import { getDocNav } from "@/app/utils/doc-nav";

export default function UsingWithAiPage() {
  const { previousHref, nextHref } = getDocNav("/docs/ai");

  return (
    <DocPageShell>
      <GuideHeader
        title="Using with AI"
        description="MCP server, llms.txt and one address per component – let your coding assistant find and add components."
        previousHref={previousHref}
        nextHref={nextHref}
      >
        <P>MCP server, llms.txt and one address per component – let your coding assistant find and add components.</P>
      </GuideHeader>

      <GuideSection id="mcp" title="MCP server">
        <P>
          Connect your coding assistant once – it can then search every component, read its docs and props and add it
          to your project when you ask.
        </P>
        <P>Claude Code:</P>
        <DocCodeBlock code={CLAUDE_CODE_COMMAND} language="bash" filename="Terminal" />
        <P>
          Cursor (<C>.cursor/mcp.json</C>), VS Code (<C>.vscode/mcp.json</C>, key <C>servers</C> instead of{" "}
          <C>mcpServers</C>) and other clients:
        </P>
        <DocCodeBlock code={MCP_JSON_CONFIG} language="json" filename="mcp.json" />
        <P>
          Codex (<C>~/.codex/config.toml</C>):
        </P>
        <DocCodeBlock code={CODEX_CONFIG} language="toml" filename="config.toml" />
        <P>The tools – all of them read-only:</P>
        <Bullets>
          {MCP_TOOLS.map((tool) => (
            <li key={tool.name}>
              <C>{tool.name}</C> – {tool.description}
            </li>
          ))}
        </Bullets>
        <P>The prompts – your client lists them, often as slash commands:</P>
        <Bullets>
          {MCP_PROMPTS.map((prompt) => (
            <li key={prompt.name}>
              <C>{prompt.name}</C> – {prompt.description}
            </li>
          ))}
        </Bullets>
        <P>
          Then just ask, for example “add an approval card under the tool calls of our chat”. The server needs Node 18
          or later and reads the same component registry this site publishes, so its answers match these pages.
        </P>
      </GuideSection>

      <GuideSection id="llms" title="llms.txt">
        <P>Without any setup, point an assistant at the index or at the full docs of every component in one file:</P>
        <DocCodeBlock code={`${LLMS_URL}\n${LLMS_FULL_URL}`} language="text" filename="Addresses" />
        <P>
          Assistants that can fetch pages on their own need nothing else. Add a short note to your project
          instructions, for example <C>AGENTS.md</C> or <C>CLAUDE.md</C>:
        </P>
        <DocCodeBlock code={PROJECT_INSTRUCTIONS} language="markdown" filename="AGENTS.md" />
      </GuideSection>

      <GuideSection id="by-address" title="One component by address">
        <P>
          Every component also has an address with its docs, props, examples and source as JSON. Assistants can read it
          directly; the index lists all of them.
        </P>
        <DocCodeBlock code={`${REGISTRY_INDEX_URL}\n${REGISTRY_ITEM_EXAMPLE_URL}`} language="text" filename="Address" />
      </GuideSection>

      <GuideSection id="skill" title="Agent skill">
        <P>
          The skill teaches an agent how the kit is put together – install, providers, the look and the rules – so it
          applies the kit without being told each time. See{" "}
          <Link href="/docs/skills" className={docLinkClass}>
            Agent skills
          </Link>
          .
        </P>
      </GuideSection>

      <GuideSection id="prompt" title="Example prompt">
        <DocCodeBlock code={EXAMPLE_PROMPT} language="text" filename="Prompt" />
      </GuideSection>
    </DocPageShell>
  );
}
