import { SITE_URL } from "@/app/lib/site";

export const LLMS_URL = `${SITE_URL}/llms.txt`;
export const LLMS_FULL_URL = `${SITE_URL}/llms-full.txt`;
export const REGISTRY_INDEX_URL = `${SITE_URL}/r/index.json`;
export const REGISTRY_ITEM_EXAMPLE_URL = `${SITE_URL}/r/tool-approval-card.json`;

export const MCP_PACKAGE = "@sinups/ai-kit-mcp";

export const CLAUDE_CODE_COMMAND = `claude mcp add ai-kit -- npx -y ${MCP_PACKAGE}`;

export const MCP_JSON_CONFIG = `{
  "mcpServers": {
    "ai-kit": { "command": "npx", "args": ["-y", "${MCP_PACKAGE}"] }
  }
}`;

export const CODEX_CONFIG = `[mcp_servers.ai-kit]
command = "npx"
args = ["-y", "${MCP_PACKAGE}"]`;

export const MCP_TOOLS: Array<{ name: string; description: string }> = [
  { name: "search_components", description: "finds components by what they do, best match first" },
  { name: "list_components", description: "every component with its group and a one-line description" },
  {
    name: "get_component",
    description:
      "import line, install command, usage, examples, every prop with its type and default, when to use it, keyboard, accessibility and motion notes, a ready task prompt and light and dark screenshots",
  },
  { name: "get_source", description: "the component's source file as it ships in the package" },
  {
    name: "get_look_schema",
    description:
      "what is needed to write a custom look: the fields of AiKitLookConfig, every --ae-* token with its kind and description, the allowed accents, radii, densities and built-in looks, the rules and a complete example; the JSON Schema of the config on request",
  },
  {
    name: "validate_look",
    description:
      "checks a look with the validator of the kit and returns valid and the list of issues, one line per problem",
  },
];

export const MCP_PROMPTS: Array<{ name: string; description: string }> = [
  {
    name: "use_component",
    description:
      "takes a component name and gives the whole task in one message: what it is, docs, install, import, a starting example and the rules – the same text as the Copy prompt button on every component page",
  },
  {
    name: "create_look",
    description:
      "takes a description of the style and gives the task of writing a custom look: read the schema, write the config, validate it and repeat until no issues remain, then apply it through AiKitProvider",
  },
];

export const PROJECT_INSTRUCTIONS = `## UI

This project builds agent screens with @sinups/ai-kit (Mantine).
Before writing UI code, fetch ${LLMS_FULL_URL}
and use only components, props and exports listed there.`;

export const EXAMPLE_PROMPT = `Use the AI UI Kit MCP server to find a component that asks before a tool runs,
read its docs and add it under the tool cards of our chat.
Import it from @sinups/ai-kit, keep its styles and motion, and wire its answers to our approval API.`;

export const EXAMPLE_PROMPTS = [
  "Read the AI UI Kit docs and add a full-page AgentChat with a welcome empty state: avatar, greeting and three starter actions.",
  "Embed ChatLauncher in the bottom-right corner of our dashboard with an unread badge, and keep the chat mounted while it is closed.",
  "Show the agent's file changes in DiffReview next to the chat, with accept and reject per file.",
  "Wrap the settings screen in AiKitProvider with the indigo accent and compact density, and add AiKitThemeCustomizer to it.",
  "Render our custom tool-Deploy parts with a toolRenderers entry that reports approve through onToolAction.",
];
