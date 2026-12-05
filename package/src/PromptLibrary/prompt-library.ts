import type { MantineColor } from '@mantine/core';

export interface PromptVariable {
  /** What to type, read with the field name and shown in the footer while the field has focus */
  description?: string;
  /** Value the field starts with */
  default?: string;
  /** Text of the empty field; the variable name by default */
  placeholder?: string;
}

export interface PromptTemplate {
  /** Stable id; `value` and the keys of `values` point at it */
  id: string;
  /** Name in the list and above the sentence */
  title: string;
  /** Tag next to the title, for example `Notes` */
  category?: string;
  /** Colour of the tag; without it Modern picks one by the order the categories appear */
  tone?: MantineColor;
  /** The prompt with variables in braces: `Summarize the meeting for {audience}`; a name has letters, digits, `-` and `_` */
  body: string;
  /** Descriptions, defaults and placeholders of the variables, keyed by name */
  variables?: Record<string, PromptVariable>;
}

/** Typed values keyed by template id, then by variable name */
export type PromptValues = Record<string, Record<string, string>>;

export type PromptSegment =
  | { type: 'text'; text: string }
  | { type: 'variable'; name: string; first: boolean };

export interface PromptLibraryLabels {
  /** Heading of the list, `Prompts` by default */
  title: string;
  /** Placeholder and accessible name of the search field */
  search: string;
  /** Button under the no-matches row that empties the search */
  clearSearch: string;
  /** Row shown when the search finds nothing */
  noMatches: (query: string) => string;
  /** Accessible name of the list of templates; the visible heading names the whole section */
  templates: string;
  /** Count next to the title of the chosen template, `1 of 4 filled` by default */
  filled: (filled: number, total: number) => string;
  /** Accessible name of a variable field */
  variable: (name: string, description?: string) => string;
  /** Label over the assembled prompt */
  preview: string;
  /** Token estimate in the footer, `~34 tokens` by default */
  tokens: (count: number) => string;
  /** Copy button */
  copy: string;
  /** Footer and live region text after copying */
  copied: string;
  /** Use button */
  use: string;
  /** Description of Use while variables are missing */
  missing: (count: number) => string;
  /** Read once every variable is filled */
  allFilled: string;
  /** Read after Use */
  used: (title: string) => string;
  /** Title of an empty library */
  empty: string;
  /** Text under the title of an empty library */
  emptyDescription: string;
  /** Accessible name of the list while it loads */
  loading: string;
  /** Retry button of the error state */
  retry: string;
}

const plural = (count: number, one: string, many: string) => (count === 1 ? one : many);

export const DEFAULT_PROMPT_LIBRARY_LABELS: PromptLibraryLabels = {
  title: 'Prompts',
  search: 'Search templates',
  clearSearch: 'Clear search',
  noMatches: (query) => `No templates match "${query}"`,
  templates: 'Templates',
  filled: (filled, total) => `${filled} of ${total} filled`,
  variable: (name, description) => (description ? `${name} – ${description}` : name),
  preview: 'Preview',
  tokens: (count) => `~${count} ${plural(count, 'token', 'tokens')}`,
  copy: 'Copy',
  copied: 'Copied to clipboard',
  use: 'Use prompt',
  missing: (count) =>
    `Fill ${count} more ${plural(count, 'variable', 'variables')} to use the prompt`,
  allFilled: 'All variables filled',
  used: (title) => `Used ${title}`,
  empty: 'No saved prompts',
  emptyDescription: 'Saved prompt templates show up here.',
  loading: 'Loading the prompts',
  retry: 'Retry',
};

export const PROMPT_TONES: MantineColor[] = [
  'blue',
  'violet',
  'yellow',
  'green',
  'orange',
  'pink',
  'cyan',
  'grape',
];

const VARIABLE = /\{([A-Za-z0-9_-]+)\}/g;

export function parsePrompt(body: string): PromptSegment[] {
  const segments: PromptSegment[] = [];
  const seen = new Set<string>();
  let last = 0;
  for (const match of body.matchAll(VARIABLE)) {
    const index = match.index ?? 0;
    if (index > last) {
      segments.push({ type: 'text', text: body.slice(last, index) });
    }
    const name = match[1];
    segments.push({ type: 'variable', name, first: !seen.has(name) });
    seen.add(name);
    last = index + match[0].length;
  }
  if (last < body.length) {
    segments.push({ type: 'text', text: body.slice(last) });
  }
  return segments;
}

export function promptVariables(body: string): string[] {
  return [...new Set(Array.from(body.matchAll(VARIABLE), (match) => match[1]))];
}

export function templateValues(
  template: PromptTemplate,
  typed: Record<string, string> | undefined
): Record<string, string> {
  const result: Record<string, string> = {};
  for (const name of promptVariables(template.body)) {
    result[name] = typed?.[name] ?? template.variables?.[name]?.default ?? '';
  }
  return result;
}

export function isFilled(value: string | undefined): boolean {
  return (value ?? '').trim().length > 0;
}

export function countFilled(values: Record<string, string>): { filled: number; total: number } {
  const names = Object.keys(values);
  return { filled: names.filter((name) => isFilled(values[name])).length, total: names.length };
}

export function fillPrompt(body: string, values: Record<string, string>): string {
  return body.replace(VARIABLE, (whole, name: string) =>
    isFilled(values[name]) ? values[name].trim() : whole
  );
}

export function estimateTokens(prompt: string): number {
  const length = prompt.trim().length;
  return length === 0 ? 0 : Math.ceil(length / 4);
}

export function matchesQuery(template: PromptTemplate, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) {
    return true;
  }
  return [template.title, template.category, template.body].some((text) =>
    text?.toLowerCase().includes(needle)
  );
}

export function categoryTones(templates: readonly PromptTemplate[]): Map<string, MantineColor> {
  const tones = new Map<string, MantineColor>();
  for (const template of templates) {
    if (template.category && !tones.has(template.category)) {
      tones.set(template.category, template.tone ?? PROMPT_TONES[tones.size % PROMPT_TONES.length]);
    }
  }
  return tones;
}
