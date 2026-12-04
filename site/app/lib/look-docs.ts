import {
  LOOK_APPLY_CODE,
  LOOK_APPLY_NOTES,
  LOOK_AUTHORING_STEPS,
  LOOK_EXAMPLE,
  LOOK_FIELDS,
  LOOK_PRECEDENCE,
  LOOK_RULES,
  LOOK_SUMMARY,
  LOOK_UNSUPPORTED,
  LOOK_VALIDATE_CODE,
} from "@/app/data/looks";
import { SITE_URL } from "@/app/lib/site";

export const LOOK_JSON_URL = `${SITE_URL}/r/look.json`;
export const LOOK_DOCS_URL = `${SITE_URL}/docs/theming#custom-looks`;

export type LookToken = {
  name: string;
  group: string;
  kind: string;
  description: string;
  perScheme: boolean;
  on?: string;
};

export type LookValues = {
  looks: readonly string[];
  accents: readonly string[];
  radii: readonly string[];
  densities: readonly string[];
  keyframes: readonly string[];
};

const cell = (value: string) => value.replace(/\|/g, "\\|").replace(/\s+/g, " ").trim();
const fence = (code: string, lang: string) => ["```" + lang, code.trim(), "```"].join("\n");
const bullets = (items: readonly string[]) => items.map((item) => `- ${item}`);
const numbered = (items: readonly string[]) => items.map((item, index) => `${index + 1}. ${item}`);
const codeList = (items: readonly string[]) => items.map((item) => `\`${item}\``).join(", ");

export const LOOK_EXAMPLE_JSON = JSON.stringify(LOOK_EXAMPLE, null, 2);

/** The look documentation as markdown, for llms-full.txt and the skill reference; `level` is the heading depth of its sections */
export function renderLookMarkdown(options: { level?: number; values?: LookValues; tokens?: LookToken[] } = {}): string[] {
  const h = "#".repeat(options.level ?? 2);
  const { values, tokens } = options;
  const lines: string[] = [
    LOOK_SUMMARY,
    "",
    `${h} Fields`,
    "",
    "| Field | Type | Description |",
    "| --- | --- | --- |",
    ...LOOK_FIELDS.map(
      (field) =>
        `| \`${field.name}\`${field.required ? " (required)" : ""} | \`${cell(field.type)}\` | ${cell(field.description)} |`,
    ),
  ];
  if (values) {
    lines.push(
      "",
      `${h} Allowed values`,
      "",
      `- \`extends\`: ${codeList(values.looks)}`,
      `- \`accent\`: ${codeList(values.accents)}`,
      `- \`radius\`: ${codeList(values.radii)}`,
      `- \`density\`: ${codeList(values.densities)}`,
      `- \`anim-*\` tokens: ${codeList(values.keyframes)}`,
    );
  }
  lines.push(
    "",
    `${h} Rules`,
    "",
    ...bullets(LOOK_RULES),
    "",
    `${h} Which value wins`,
    "",
    "From the weakest to the strongest:",
    "",
    ...numbered(LOOK_PRECEDENCE),
    "",
    `${h} Writing a look`,
    "",
    ...numbered(LOOK_AUTHORING_STEPS),
    "",
    `${h} Example`,
    "",
    fence(LOOK_EXAMPLE_JSON, "json"),
    "",
    `${h} Applying and checking`,
    "",
    fence(LOOK_APPLY_CODE, "tsx"),
    "",
    ...bullets(LOOK_APPLY_NOTES),
    "",
    fence(LOOK_VALIDATE_CODE, "ts"),
    "",
    `${h} Not supported`,
    "",
    ...bullets(LOOK_UNSUPPORTED),
    "",
    `Machine-readable copy with the JSON Schema and every token: ${LOOK_JSON_URL}`,
  );
  if (tokens) {
    lines.push(
      "",
      `${h} Tokens`,
      "",
      "Keys of `tokens.variables`, `tokens.light` and `tokens.dark`, without the `--ae-` prefix. Per scheme: the kit gives the token a separate light and dark value. On: the surface token a text color is measured against.",
      "",
      "| Token | Kind | Group | Per scheme | On | Description |",
      "| --- | --- | --- | --- | --- | --- |",
      ...tokens.map(
        (token) =>
          `| \`${token.name}\` | ${token.kind} | ${token.group} | ${token.perScheme ? "yes" : "no"} | ${token.on ? `\`${token.on}\`` : ""} | ${cell(token.description)} |`,
      ),
    );
  }
  return lines;
}

/** The task for writing a look, the text of the `create_look` MCP prompt */
export function buildLookPrompt(): string {
  return [
    "Write a custom look for @sinups/ai-kit: an AiKitLookConfig object, plain JSON.",
    "",
    LOOK_SUMMARY.replace(/`/g, ""),
    "",
    `Docs: ${LOOK_DOCS_URL}`,
    `Machine-readable docs with the JSON Schema, every token and the allowed values: ${LOOK_JSON_URL}`,
    "",
    "Steps:",
    "1. Read the config. If the ai-kit MCP server is connected, call get_look_schema; otherwise fetch the machine-readable docs above. Use only the fields, tokens and values listed there.",
    "2. Write the config following the rules below. Start from the built-in look named in extends and store only the differences.",
    "3. Check it. If the ai-kit MCP server is connected, call validate_look({ look }); otherwise run validateAiKitLook(look).issues from @sinups/ai-kit in the project.",
    "4. Fix every issue in the answer and check again. Repeat until issues is empty. Do not hand over a look that still has issues.",
    "5. Save the config as a JSON file in the project and show how to apply it:",
    "```tsx",
    LOOK_APPLY_CODE,
    "```",
    "6. Tell the user what the validator cannot see: the screens have to be looked at in light and dark.",
    "",
    "Rules:",
    ...LOOK_RULES.map((rule) => `- ${rule.replace(/`/g, "")}`),
    "",
    "Which value wins, from the weakest to the strongest:",
    ...LOOK_PRECEDENCE.map((item, index) => `${index + 1}. ${item.replace(/`/g, "")}`),
    "",
    "Not supported:",
    ...LOOK_UNSUPPORTED.map((item) => `- ${item.replace(/`/g, "")}`),
    "",
    "A complete look that passes the check:",
    "```json",
    LOOK_EXAMPLE_JSON,
    "```",
  ].join("\n");
}
