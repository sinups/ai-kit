import {
  COMPONENT_DOCS,
  buildComponentBlocks,
  componentIdFromName,
  componentImportLine,
  type ComponentTextBlock,
} from "@/app/data/component-docs";
import { getComponentGuide } from "@/app/data/component-guides";
import { INSTALL_COMMAND } from "@/app/lib/package-info";
import { SITE_URL } from "@/app/lib/site";

export { INSTALL_COMMAND };

const MCP_COMMAND = "claude mcp add ai-kit -- npx -y @sinups/ai-kit-mcp";

function flat(text: string) {
  return text.replace(/\s+/g, " ").trim();
}

export function buildComponentPrompt(name: string, description?: string): string {
  const doc = COMPONENT_DOCS.find((item) => item.name === name);
  const blocks = doc?.blocks ?? buildComponentBlocks(name);
  const slug = componentIdFromName(name);
  const usage = blocks.find((block): block is ComponentTextBlock => block.type === "usage");
  const example = blocks.find((block) => block.type === "example" && "code" in block && block.code);
  const guide = getComponentGuide(name);
  const what = flat(description ?? usage?.content ?? `${name} from the AI UI Kit.`);

  const lines = [
    `Add ${name} from @sinups/ai-kit to this project.`,
    "",
    `What it is: ${what}`,
    "",
    `Docs: ${SITE_URL}/docs/${slug}`,
    `Machine-readable docs with every prop: ${SITE_URL}/r/${slug}.json`,
    `If the ai-kit MCP server is connected, call get_component({ name: "${name}" }) before writing code. To connect it: ${MCP_COMMAND}`,
    "",
    `Install: ${INSTALL_COMMAND}`,
    `Import: ${componentImportLine(name)}`,
  ];
  if (example && "code" in example && example.code) {
    lines.push("", "Start from this example:", "```tsx", example.code.trim(), "```");
  }
  lines.push("", "Rules:");
  for (const note of guide?.notesForAi ?? []) {
    lines.push(`- ${flat(note).replace(/`/g, "")}`);
  }
  lines.push(
    "- Render it inside the app's MantineProvider and an AiKitProvider.",
    "- Use only the documented props; wire every status, label and handler to real app state.",
    "- Keep the kit's own styles: change the look with AiKitProvider settings and --ae-* tokens, not CSS overrides.",
  );
  return lines.join("\n");
}
