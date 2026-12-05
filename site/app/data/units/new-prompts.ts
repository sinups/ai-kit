import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from '@/app/data/units/types';

export const docs: UnitDocs = [
  {
    name: 'PromptLibrary',
    blocks: [
      {
        type: 'code',
        title: 'Code',
        content: `"use client";

import { PromptLibrary, type PromptTemplate } from "@sinups/ai-kit";

const templates: PromptTemplate[] = [
  {
    id: "summary",
    title: "Summarize a meeting",
    category: "Notes",
    body: "Summarize the meeting below for {audience} in under {length}. Lead with the decisions, then list open questions about {topic}.",
    variables: {
      audience: { description: "Who reads the summary" },
      length: { description: "How long it may be", default: "150 words" },
      topic: { description: "What the open questions are about" },
    },
  },
  {
    id: "release",
    title: "Write release notes",
    category: "Product",
    body: "Write release notes for {product} {version} for {audience}. Keep the tone {tone}.",
    variables: {
      product: { description: "Name of the product" },
      version: { description: "Version number, e.g. 2.4" },
      audience: { description: "Who reads the notes" },
      tone: { description: "How it should sound", default: "friendly" },
    },
  },
];

export function SavedPrompts({ onSend }: { onSend: (text: string) => void }) {
  return <PromptLibrary templates={templates} onUse={(prompt) => onSend(prompt)} />;
}`,
      },
      {
        type: 'code',
        title: 'Data model',
        content: `import type { MantineColor } from "@mantine/core";

interface PromptVariable {
  description?: string;
  default?: string;
  placeholder?: string;
}

interface PromptTemplate {
  id: string;
  title: string;
  category?: string;
  tone?: MantineColor;
  body: string;
  variables?: Record<string, PromptVariable>;
}

type PromptValues = Record<string, Record<string, string>>;`,
      },
      {
        type: 'usage',
        title: 'Usage',
        content:
          'Use PromptLibrary where people reuse the same prompts with a few words changed. The left column lists the saved `templates` with their `category` as a tag and a search over title, category and text; the right column shows the chosen template as a sentence. Every `{name}` in `body` is a small text field right inside the sentence that grows with what is typed; `variables` gives a field its `description` (read by screen readers and shown in the footer while the field has focus), a `default` value and a `placeholder`. The same name used twice is one field. The head says how many variables are filled ("1 of 4 filled"), the Preview below shows the finished prompt with the typed words in bold and the missing ones still in braces, and the footer gives a token estimate, Copy and Use prompt. Use calls `onUse` with the prompt, the template and its values once every variable is filled; before that it stays focusable and moves focus to the first empty field. Enter in a field jumps to the next empty one and uses the prompt when none is left. The chosen template is controlled with `value` and `onChange` or uncontrolled with `defaultValue`; the typed values are kept per template (`values`, `defaultValues`, `onValuesChange`), so switching back and forth keeps them. `countTokens` replaces the estimate of about four characters per token, `searchable={false}` hides the search, and `loading`, `error` with `onRetry` and an empty `templates` list have their own states. `labels` change every text.',
      },
      {
        type: 'example',
        title: 'Into the composer',
        previewId: 'PromptLibrary/composer',
        code: `const [draft, setDraft] = useState("");
const [chosen, setChosen] = useState<string | null>("error");
const [values, setValues] = useState<PromptValues>({ error: { error: "Cannot read properties of undefined (reading 'map')" } });

<PromptLibrary
  templates={templates}
  value={chosen}
  onChange={setChosen}
  values={values}
  onValuesChange={setValues}
  onUse={(prompt) => setDraft(prompt)}
  labels={{ title: "Saved prompts", use: "Insert" }}
/>
<InputBar value={draft} onChange={setDraft} status="ready" onSend={send} onStop={stop} />`,
      },
      {
        type: 'example',
        title: 'Loading, empty and error',
        previewId: 'PromptLibrary/states',
        code: `<PromptLibrary templates={[]} loading />
<PromptLibrary templates={[]} />
<PromptLibrary templates={[]} error="Could not load the saved prompts." onRetry={reload} />`,
      },
      {
        type: 'example',
        title: 'Narrow, many templates and a long title',
        previewId: 'PromptLibrary/narrow',
        code: `<div style={{ width: 360 }}>
  <PromptLibrary templates={manyTemplates} defaultValue="review" onUse={insert} />
</div>`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  PromptLibrary: {
    whenToUse: [
      'AI products where people reuse the same prompts with small changes – summaries, release notes, outreach, debugging',
      'Next to the composer, as the place to pick a saved prompt, fill in the blanks and send it',
      'Team prompt libraries where the template stays fixed and only a few words change per use',
    ],
    whenNotToUse: [
      'Free writing – a plain `InputBar` is faster when nothing repeats',
      'Starters without blanks that send at once – use `Suggestions` or `StarterCategories`',
      'Choosing a command or an action – use `CommandPalette`, or `slashCommands` of `InputBar`',
      'Long templates or typed answers (numbers, dates, choices) – past about six fields a form reads better: `ElicitationForm` or `Wizard`',
      'Finding a prompt that was sent before – use `PromptHistorySearch`',
    ],
    keyboard: [
      {
        keys: ['↓'],
        action: 'In the search field: moves into the list, to the chosen or the first template',
      },
      {
        keys: ['↑', '↓', 'Home', 'End'],
        action: 'In the list: move through the templates; the template opens as you go',
      },
      { keys: ['Esc'], action: 'In the search field: clears the search' },
      {
        keys: ['Tab'],
        action: 'Search, the chosen template, the variable fields, then Copy and Use prompt',
      },
      {
        keys: ['Enter'],
        action:
          'In a variable field: jumps to the next empty one, or uses the prompt once every variable is filled',
      },
    ],
    accessibility: [
      'A `section` named by the list title; the templates are a listbox named by `labels.templates`, each an option with `aria-selected`, and only the chosen one is in the tab order',
      'The chosen template is a group named by its title; every variable is a real text field named by its name and description ("version – Version number, e.g. 2.4")',
      'Use prompt stays focusable while variables are missing (`aria-disabled`); its description says how many are left, and pressing it moves focus to the first empty field. In Modern it waits on a faint fill with muted text, not the dimmed disabled Button, so it stays readable; Default keeps the disabled Button of the theme',
      'A polite live region says when every variable is filled, when the prompt was copied and when it was used',
      'The template that fades out during a switch is `inert` and hidden from screen readers; the squares before "N of M filled" are hidden too, the words carry the count',
      'Missing variables in the preview keep a contrast of at least 4.5:1 in both looks (affectUI draws them fainter); in Default the preview text is the body colour and a missing variable the muted one, so the gap reads at a glance; the tag text passes 4.5:1 on its tint in light and dark',
      'In forced colors the chosen template gets an outline and the fields and the preview a border',
    ],
    motion: [
      'The highlight of the chosen template follows it along the list in 120ms on `--ae-ease`',
      'Switching templates fades the new one in (260ms, 4px and a 2px blur) while the old one fades out underneath in 160ms',
      'The words you type light up in the preview with a faint accent and fade back in 460ms; the token estimate rolls to its new value in 240ms and the footer text swaps in 160ms',
      'Use prompt sends out one ring (420ms) when the last variable gets filled; the Copy icon turns into a check with a short pop',
      'affectUI pulses Use for 1.4s and fades the highlight over 1.1s; the kit keeps every movement within 460ms and on one curve',
      'Reduced motion turns every movement off: the template switches at once, the highlight jumps and nothing pulses',
    ],
    responsive: [
      'Fills its container up to 640px; the layout follows the container, not the viewport',
      'Below 540px of container width the list sits above the template and is four and a half rows high, wider it is six. At the top of a longer list the half row at the bottom shows there is more; when the chosen template sits further down, the list scrolls to start on a whole row, so the top under the search is never cut and the bottom row can show almost whole',
      'When the template title and its tag with "N of M filled" do not fit on one line, the tag and the count move to a line of their own and the title stays whole',
      'Below 360px Copy keeps only its icon; its name stays for screen readers',
      'Fields grow with what is typed and never get wider than the line; long titles end in … with the full title on hover',
      'Touch screens: template rows are 40px; a variable field types at 16px so the page does not zoom on focus, but is drawn at the size of the sentence (`--ae-prompt-library-field-touch-scale`), so its words match the words around it; fields are 28px on a 36px line with a 40px press area, and the buttons, Copy with its icon alone included, are at least 40px both ways',
    ],
    notesForAi: [
      'Data model: `templates` is `PromptTemplate[]` with `id`, `title`, `body` (the prompt with `{name}` holes) and optional `category`, `tone` (a Mantine colour for the tag) and `variables` keyed by name; a `PromptVariable` has optional `description`, `default` and `placeholder`; `PromptValues` is `{ [templateId]: { [variableName]: string } }`',
      'Write variables as `{name}` with letters, digits, `-` or `_`; give each one a `description`, and a `default` when there is a usual value',
      'Pass `onUse` and put the prompt into the composer (`InputBar` `value`) or send it right away – Use only fires once every variable is filled',
      'Keep `values` in your state (controlled) when the typed words must survive a reload or be shared; they are keyed by template id, then by variable name',
      'Set `category` for the tag; set `tone` (a Mantine colour) only when a category needs a fixed colour – otherwise Modern colours categories by order and Default keeps them neutral',
      'The token number is an estimate of about four characters per token; pass `countTokens` with your tokenizer when it must be exact',
      'Show `loading` while the templates load and `error` with `onRetry` when they fail; an empty list shows its own empty state',
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: 'PromptLibrary',
      description:
        'New library of saved prompt templates: a searchable list with category tags on the left, the chosen template as a sentence with inline variable fields on the right, "N of M filled", the assembled prompt in a preview, a token estimate, Copy and Use prompt that only fires once every variable is filled. Controlled or uncontrolled template and values (kept per template), Enter jumps to the next empty field, arrow keys move through the list, loading, empty, no-match (the query in bold, Clear search on the same edge) and error states, labels for every text and 35 component tokens; Modern follows the affectUI prompt library: 32px rows with a gliding highlight, coloured category tags, squares before the count, a well for the preview, a 44px footer and a readable waiting Use prompt',
    },
  ],
  components: ['PromptLibrary'],
};

export const heights: UnitHeights = {
  'prompt-library': 'clamp(440px, calc(1260px - 70vw), 860px)',
  'PromptLibrary/composer': 'clamp(560px, calc(1400px - 70vw), 980px)',
  'PromptLibrary/states': 'clamp(720px, calc(1240px - 40vw), 990px)',
  'PromptLibrary/narrow': '700px',
};
