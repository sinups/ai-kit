import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: "ExtractionSourceMap",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `"use client";

import { ExtractionSourceMap, type ExtractionField } from "@sinups/ai-kit";
import { IconBook, IconMail } from "@tabler/icons-react";

const email = {
  title: "Invoice INV-20418 – November retainer",
  meta: "billing@northwind.example · Nov 30",
  text: "Hi team,\\n\\nplease find attached invoice INV-20418 for the November retainer. The total due is $4,280.00, payable by December 15, 2026 by bank transfer to the account ending in 7731.\\n\\nThanks,\\nMara Lindqvist – Northwind Studio",
};

const fields: ExtractionField[] = [
  { id: "vendor", key: "vendor", type: "string", value: "Northwind Studio", quote: "Northwind Studio" },
  { id: "invoice_no", key: "invoice_no", type: "string", value: "INV-20418", quote: "invoice INV-20418" },
  { id: "amount", key: "amount", type: "number", value: "4280.00", quote: "$4,280.00" },
  { id: "due_date", key: "due_date", type: "date", value: "2026-12-15", quote: "December 15, 2026" },
  { id: "account_last4", key: "account_last4", type: "string", value: "7731", quote: "ending in 7731" },
  {
    id: "vendor_id",
    key: "vendor_id",
    type: "string",
    value: "V-1182",
    from: { name: "Books", icon: <IconBook />, detail: "books.find_vendor → V-1182" },
  },
  { id: "po_number", key: "po_number", type: "string" },
];

export function InvoiceExtraction() {
  return (
    <ExtractionSourceMap
      input={email}
      fields={fields}
      source={{ name: "Gmail", description: "Input", icon: <IconMail /> }}
      extractor={{ name: "Field extractor", description: "Typed output" }}
    />
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "Use ExtractionSourceMap when an agent has pulled typed fields out of a text – an email, a chat message, a contract page, a ticket – and people need to see where every value stands. Pass the text in `input` (`{ title?, meta?, text }`; `text` is plain text and keeps its line breaks) and the fields in `fields`, in reading order. Each `ExtractionField` has a stable `id`, the output `key` (`due_date`), an optional `type` (`date`, `number`, `string`, `boolean`) and the `value` (string, number, boolean or null). Tie a field to its words with `quote` – the exact words from the text; the first match wins, `occurrence` picks a later one (0 is the first) and, when no exact match exists, a case-insensitive one is used – or with `span` (`{ start, end }` character offsets into `text`, end exclusive), which wins over `quote` and suits extractors that return offsets. A found field marks its words in the text and its key in one of five colours, draws a line from the words to the row while the cards sit side by side, and shows an Input chip. A field whose value the agent looked up in another system gets `from` (`{ name, icon?, detail? }`): a dashed chip with the system name, and `detail` (the call and what came back) on hover and in the accessible name. A field with neither evidence nor `from` says Not in input – leave its `value` out instead of guessing; a value given without evidence still shows, dimmed, next to Not in input. `correctedValue` marks a value a person fixed: the old value is struck through and the right one stands beside it. `pending: true` keeps a placeholder bar while the field is read; set `status=\"reading\"` while the extractor runs (the header shows Reading…) and `status=\"done\"` when it finishes – the header then counts the fields found in the input (`5/7 from input`) and the count is announced once. Pointing at a row with a mouse or reaching it with the keyboard lights its words and its line and dims the rest; pointing at marked words lights their row; `onHighlightedFieldChange(id, field)` reports the lit field so a viewer beside the map can follow. A click, a tap, Enter or Space on a row – or a click or a tap on its marked words – pins a field: it keeps a bar in its colour, its words and its line stay lit while other fields are pointed at; `selectedFieldId` / `defaultSelectedFieldId` / `onSelectedFieldChange(id, field)` control it, Esc unpins. The rows are one Tab stop – arrows, Home and End move between them. A long text scrolls inside its card and a focused or pinned field scrolls its words into view. `source` and `extractor` (`{ name, description?, icon? }`) name the two cards; `withConnectors={false}` drops the lines; `loading`, `error` with `onRetry`, an empty `fields` and an empty `text` have their own states; `labels` change every word.",
      },
      {
        type: "code",
        title: "Data model",
        content: `type ExtractionValue = string | number | boolean | null;

interface ExtractionSourceDocument {
  title?: string;        // "Invoice INV-20418 – November retainer"
  meta?: string;         // "billing@northwind.example · Nov 30"
  text: string;          // plain text the quotes and spans point into
}

interface ExtractionSourceIdentity {  // header of a card
  name: string;          // "Gmail", "Field extractor"
  description?: string;  // "Input", "Typed output"
  icon?: ReactNode;      // on the tile left of the name
}

interface ExtractionField {
  id: string;
  key: string;                    // "due_date"
  type?: string;                  // "date"
  value?: ExtractionValue;        // leave out when nothing was found
  quote?: string;                 // exact words from input.text
  occurrence?: number;            // which match of quote, 0 the first
  span?: { start: number; end: number }; // offsets into text, wins over quote
  from?: { name: string; icon?: ReactNode; detail?: string }; // looked up elsewhere
  correctedValue?: ExtractionValue; // a person fixed the value
  pending?: boolean;              // still being read
}

type ExtractionFieldEvidence = "input" | "lookup" | "missing" | "pending";
type ExtractionSourceMapStatus = "reading" | "done";

interface ExtractionSourceMapLabels {
  title: string;              // "Source map" – name of the whole map
  input: string;              // "Input" – input card without source
  output: string;             // "Extracted fields" – output card without extractor
  outputDescription: string;  // "Typed output"
  text: string;               // "Input text" – name of the scrollable text
  fields: string;             // "Fields" – name of the list
  fromInput: string;          // "Input" – chip of a found value
  notInInput: string;         // "Not in input"
  reading: string;            // "Reading…"
  summary: (found: number, total: number) => string;                 // "5/7 from input"
  announce: (found: number, total: number, title?: string) => string; // "Invoice …: 5 of 7 fields found in the input"
  fieldLabel: (field: ExtractionField, evidence: ExtractionFieldEvidence, value: string) => string;
  corrected: (value: string) => string; // "corrected to 2026-12-15"
  emptyText: string;          // "The input is empty"
  emptyTitle: string;         // "No fields"
  emptyDescription: string;   // "Nothing was extracted from this input yet"
  loading: string;            // "Reading the input"
}`,
      },
      {
        type: "example",
        title: "Looked up elsewhere and not in input",
        previewId: "ExtractionSourceMap/lookup",
        code: `<ExtractionSourceMap
  input={{
    title: "Master services agreement – §4 Term and fees",
    meta: "Page 2 of 14",
    text: contractPage,
  }}
  fields={[
    { id: "start_date", key: "start_date", type: "date", value: "2027-01-01", quote: "January 1, 2027" },
    { id: "term_months", key: "term_months", type: "number", value: 24, quote: "24 months" },
    { id: "notice_days", key: "notice_days", type: "number", value: 60, quote: "60 days'" },
    { id: "fee_cap_pct", key: "fee_cap_pct", type: "number", value: 5, quote: "5% per year" },
    {
      id: "account_id",
      key: "account_id",
      type: "string",
      value: "ACME-0042",
      from: { name: "CRM", icon: <IconAddressBook />, detail: 'crm.find_account("Acme") → ACME-0042' },
    },
    { id: "auto_renews", key: "auto_renews", type: "boolean" },
  ]}
  source={{ name: "Acme_MSA_v3.pdf", description: "Input", icon: <IconFileTypePdf /> }}
  extractor={{ name: "Field extractor", description: "Typed output" }}
/>`,
      },
      {
        type: "example",
        title: "Two fields from the same words, picked and corrected",
        previewId: "ExtractionSourceMap/picked",
        code: `const [picked, setPicked] = useState<string | null>("deliver_by");

<ExtractionSourceMap
  input={{ title: "#orders – Priya", meta: "Slack · 10:42", text: message }}
  fields={[
    { id: "quantity", key: "quantity", type: "number", value: 40, quote: "40 more of the oak desk frames" },
    { id: "product", key: "product", type: "string", value: "Oak desk frame", quote: "oak desk frames" },
    { id: "sku", key: "sku", type: "string", value: "DF-OAK-120", quote: "DF-OAK-120" },
    { id: "ship_to", key: "ship_to", type: "string", value: "Leeds studio", quote: "Leeds studio" },
    { id: "deliver_by", key: "deliver_by", type: "date", value: "2026-12-11", correctedValue: "2026-12-12", quote: "Friday" },
    { id: "unit_price", key: "unit_price", type: "number" },
  ]}
  source={{ name: "Slack", description: "Input" }}
  selectedFieldId={picked}
  onSelectedFieldChange={setPicked}
/>`,
      },
      {
        type: "example",
        title: "Reading",
        previewId: "ExtractionSourceMap/reading",
        code: `<ExtractionSourceMap
  input={email}
  fields={fields.map((field, i) => (i < 3 ? field : { ...field, pending: true }))}
  status="reading"
  source={gmail}
/>`,
      },
      {
        type: "example",
        title: "Long text",
        previewId: "ExtractionSourceMap/long",
        code: `<ExtractionSourceMap
  input={{ title: "Support ticket #8812", meta: "Zendesk · opened 2 days ago", text: ticket }}
  fields={ticketFields}
  source={{ name: "Zendesk", description: "Input" }}
  defaultSelectedFieldId="reporter"
/>`,
      },
      {
        type: "example",
        title: "Narrow",
        previewId: "ExtractionSourceMap/narrow",
        code: `<div style={{ width: 360 }}>
  <ExtractionSourceMap input={email} fields={fields} source={gmail} />
</div>`,
      },
      {
        type: "example",
        title: "Loading, error and empty",
        previewId: "ExtractionSourceMap/states",
        code: `<ExtractionSourceMap input={email} fields={[]} source={gmail} loading />
<ExtractionSourceMap input={email} fields={fields} source={gmail} error="The extractor timed out after 30 seconds." onRetry={extract} />
<ExtractionSourceMap input={{ text: "" }} fields={[]} source={gmail} />`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  ExtractionSourceMap: {
    whenToUse: [
      "Showing what an extraction step pulled out of an email, a chat, a contract or a ticket, and where in the text each value stands",
      "Extraction people have to trust – invoices, orders, contracts – where every value should point back to its words before it is saved or sent on",
      "Making no guessing visible: a field the text does not hold says Not in input, and a value the agent fetched from another system says which one",
      "Reviewing an extractor while you build it: pin a field, check its words, mark a wrong value with `correctedValue`",
    ],
    whenNotToUse: [
      "Typed values without a source text – tool input or output, settings – use `SchemaValues` or `SchemaView`",
      "Citing sources under an answer in a chat – use `CitedText` with `CitationChip` and `SourceList`",
      "A person approving the extracted record with Accept or Reject – put the map inside `ToolApprovalCard` or a row of `ApprovalQueue`",
      "Comparing two versions of a text – use `DiffView` for code or `SuggestionDiff` for prose",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves to the scrollable text, then to the field list – one stop, on the pinned field or the last one focused" },
      { keys: ["↑", "↓"], action: "Move between field rows" },
      { keys: ["Home", "End"], action: "Jump to the first or the last field row" },
      { keys: ["Enter", "Space"], action: "Pin the focused field so its words stay lit, or unpin it" },
      { keys: ["Esc"], action: "Unpins the pinned field" },
    ],
    accessibility: [
      "The map is a `section` named by `labels.title`; each card is a `section` named by its header; the text is a focusable `region` named by `labels.text` so a long text can be scrolled from the keyboard; the fields are a list named by `labels.fields`",
      "Each field is a button named with its key, its value and where it came from – `due_date: 2026-12-15, from the input`, `account_id: ACME-0042, looked up in CRM, crm.find_account → ACME-0042`, `po_number: not in input`; a corrected value reads `…, corrected to 2026-12-15`. The pinned field has `aria-pressed=\"true\"`",
      "The words a field came from are `mark` elements, so screen readers keep the text; the lines are decoration (`aria-hidden`)",
      "Focusing a row with the keyboard lights its words and line like pointing at it and scrolls the words into view inside the text; a click or a tap only pins, so a tapped row does not stay lit after it is unpinned. A click or a tap on marked words pins their field too, so touch screens reach the link from the text side; dragging to select text does not pin",
      "The pinned field keeps a 2px bar in its colour, its words keep their ring and its line stays drawn while another field is lit – pinned differs from pointed at in both looks",
      "While a field is pointed at or focused the other rows fade to 45%, which takes their muted text below 4.5:1 on purpose, as in affectUI: the dimmed rows are context, the lit row and the pinned row keep full contrast. A pin alone fades nothing: at rest every row reads in full, and the pinned one stands out by its bar, its tint and the ring on its words",
      "When `status` turns from `reading` to `done` the count is announced once in a polite live region – `Invoice INV-20418 – November retainer: 5 of 7 fields found in the input`; the map is `aria-busy` while it reads or loads",
      "All text keeps 4.5:1 in both looks and schemes – keys take a darker shade of their colour, types and chips use `--ae-fg-muted`; the focus ring shows only for the keyboard; forced colours draw the cards, the chips and the lit row with real borders and outlines",
    ],
    motion: [
      "A field that fills draws its line from the words to the row (draw, 420ms on `--ae-ease`) and its value comes in with a 2px blur (in, 220ms); a line that scrolls out of the text and back does not draw again",
      "Pointing at or focusing a field fades the other rows to 45% and the other lines to 20% in 200ms; the marked words change their fill in 150ms",
      "Reading… keeps the loader of `StatusBadge`; placeholder bars stand still so only one thing moves in the card",
      "Reduced motion: lines and values appear at once, fades happen without a transition and the loader stands still",
    ],
    responsive: [
      "Fills its container. From 640px of its own width the input and the fields sit side by side with the lines in a gutter between them (48px Default, 72px Modern)",
      "Narrower than 640px the cards stack, input above fields, and the lines go away – the colours of the keys and the marked words still pair them",
      "From 400px down the type column hides and the Input and lookup chips keep only their icon (the name stays in the accessible name and on hover)",
      "A long text scrolls inside its card up to `--ae-source-map-text-max-height` (320px) and fades out at its top and bottom edge instead of cutting a line – an edge fades only while there is more text beyond it, so the first line is whole before you scroll; keys and values end in … and show in full on hover",
      "A corrected value never shrinks: where the fields card is narrower than 440px the struck old value moves onto a small line above it",
      "Two quotes on one line of text get their own line ends, spread 8px apart, so every line starts at its own dot",
      "Touch screens get 40px rows",
    ],
    notesForAi: [
      "Give every field the exact words it came from as `quote` – the mark and the line depend on finding them in `input.text`; if your extractor returns character offsets, pass `span` instead",
      "A `quote` without an exact match falls back to the first case-insensitive match, which can tie a field to the wrong words (`May` the name and `may` the verb) without any signal – copy the quote with its case, add `occurrence`, or pass `span` when the words repeat",
      "The text prop is `input` (`{ title?, meta?, text }`), not `document`; `source` and `extractor` only name the two cards",
      "Leave `value` out when the text does not hold it – do not fill it with a guess; if the agent fetched it from another system, pass `from: { name, icon, detail }` with the call it made",
      "Keep `fields` in reading order where you can so the lines cross less; give each a stable `id`",
      "Wire `status` and `pending` to the real extraction: mark fields `pending` until the stream delivers them and set `status=\"done\"` when the extractor returns – do not fake it with timers",
      "Use `correctedValue` for a value a person fixed rather than replacing `value`, so the record of the mistake stays",
      "Control `selectedFieldId` when a panel beside the map shows the picked field (its schema, history or an edit form); otherwise leave it uncontrolled. Use `onHighlightedFieldChange` to follow the field under the pointer or the keyboard, for example to scroll a PDF viewer to its page",
      "Use `labels` for other languages – `summary`, `announce`, `fieldLabel` and `corrected` are functions",
      "Restyle through the `--ae-source-map-*` tokens (the five pairing colours are `--ae-source-map-tone-1…5`, Mantine blue, violet, teal, orange and pink 6 in light and 4 in dark by default; they do not follow the accent) rather than class overrides",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "ExtractionSourceMap",
      description:
        "New source map for extraction: the input text beside the typed fields pulled out of it, each field tied to its words by a quote or a character span – marked words and keys in one of five colours, lines from the words to the rows, Input, looked-up (dashed, with the system and the call) and Not in input chips, values a person corrected, pending fields while the extractor reads, a found-count summary that is announced, hover and focus that light a field and its words, pinning with controlled selection and a bar that stays lit, a highlight callback, one Tab stop with arrow keys, a scrolling text that brings the words into view, loading, error and empty states, labels for every word and 42 component tokens. Modern follows the affectUI source map: two cards with a 6px inset, 72px gutter, 3% wells with a hairline ring, 34px rows with 11px mono keys, 20px chips and an accent count tag",
    },
  ],
  components: ["ExtractionSourceMap"],
};

export const heights: UnitHeights = {
  "extraction-source-map": "810px",
  "ExtractionSourceMap/lookup": "660px",
  "ExtractionSourceMap/picked": "710px",
  "ExtractionSourceMap/reading": "760px",
  "ExtractionSourceMap/long": "790px",
  "ExtractionSourceMap/narrow": "760px",
  "ExtractionSourceMap/states": "1250px",
};
