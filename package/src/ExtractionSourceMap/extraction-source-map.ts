import type React from 'react';

/** Value of an extracted field, as a JSON leaf */
export type ExtractionValue = string | number | boolean | null;

/** Text the fields were extracted from */
export interface ExtractionSourceDocument {
  /** First line above the text, for example the subject `Invoice INV-20418 – November retainer` */
  title?: string;
  /** Line under the title, for example `billing@northwind.example · Nov 30` */
  meta?: string;
  /** Plain text the quotes and spans point into; line breaks are kept */
  text: string;
}

/** Name and icon in the header of a card: where the text came from, or what read it */
export interface ExtractionSourceIdentity {
  /** Name, for example `Gmail` or `Field extractor` */
  name: string;
  /** Second line, for example `Input` or `Typed output` */
  description?: string;
  /** Icon on the tile left of the name */
  icon?: React.ReactNode;
}

/** System an agent looked a value up in when the text does not hold it */
export interface ExtractionFieldOrigin {
  /** Name of the system, for example `CRM` */
  name: string;
  /** Icon of the system, 12px in the chip */
  icon?: React.ReactNode;
  /** What was called or found there, for example `crm.find_account → ACME-0042`; shown on hover and read by screen readers */
  detail?: string;
}

/** Character range in `document.text`, end exclusive */
export interface ExtractionSpan {
  start: number;
  end: number;
}

export interface ExtractionField {
  /** Stable id, passed back through `selectedFieldId` and `onSelectedFieldChange` */
  id: string;
  /** Key of the field in the output, for example `due_date` */
  key: string;
  /** Type of the value, for example `string`, `number`, `date`, `boolean` */
  type?: string;
  /** Extracted value; leave it out when nothing was found instead of guessing */
  value?: ExtractionValue;
  /** Exact words of the text the value came from; the first match is used unless `occurrence` picks another, and a case-insensitive match is tried when no exact one exists */
  quote?: string;
  /** Which match of `quote` to use, `0` for the first */
  occurrence?: number;
  /** Character range of the evidence in `document.text`; wins over `quote` */
  span?: ExtractionSpan;
  /** System the value was looked up in when the text does not hold it */
  from?: ExtractionFieldOrigin;
  /** Right value after a person marked `value` wrong; the old value is shown struck through */
  correctedValue?: ExtractionValue;
  /** The field is still being read; shows a placeholder instead of the value */
  pending?: boolean;
}

/** Where a field's value stands: in the text, in another system, nowhere, or not read yet */
export type ExtractionFieldEvidence = 'input' | 'lookup' | 'missing' | 'pending';

export type ExtractionSourceMapStatus = 'reading' | 'done';

export interface ExtractionSourceMapLabels {
  /** Accessible name of the whole map */
  title: string;
  /** Name of the input card when `source` is not given */
  input: string;
  /** Name of the output card when `extractor` is not given */
  output: string;
  /** Second line of the output card when `extractor` has no description */
  outputDescription: string;
  /** Accessible name of the scrollable text */
  text: string;
  /** Accessible name of the list of fields */
  fields: string;
  /** Chip of a value found in the text */
  fromInput: string;
  /** Chip of a field without evidence */
  notInInput: string;
  /** Summary tag while the fields are read */
  reading: string;
  /** Summary tag, for example `5/7 from input` */
  summary: (found: number, total: number) => string;
  /** Announced once the fields are read */
  announce: (found: number, total: number, title?: string) => string;
  /** Accessible name of a field row */
  fieldLabel: (field: ExtractionField, evidence: ExtractionFieldEvidence, value: string) => string;
  /** Read after the old value of a corrected field */
  corrected: (value: string) => string;
  /** Shown instead of an empty text */
  emptyText: string;
  /** Title in the output card when there are no fields */
  emptyTitle: string;
  /** Text in the output card when there are no fields */
  emptyDescription: string;
  /** Announced while loading */
  loading: string;
}

export const DEFAULT_EXTRACTION_SOURCE_MAP_LABELS: ExtractionSourceMapLabels = {
  title: 'Source map',
  input: 'Input',
  output: 'Extracted fields',
  outputDescription: 'Typed output',
  text: 'Input text',
  fields: 'Fields',
  fromInput: 'Input',
  notInInput: 'Not in input',
  reading: 'Reading…',
  summary: (found, total) => `${found}/${total} from input`,
  announce: (found, total, title) =>
    `${title ? `${title}: ` : ''}${found} of ${total} fields found in the input`,
  fieldLabel: (field, evidence, value) => {
    if (evidence === 'pending') {
      return `${field.key}: reading`;
    }
    if (evidence === 'missing') {
      return value ? `${field.key}: ${value}, not in input` : `${field.key}: not in input`;
    }
    if (evidence === 'lookup') {
      const detail = field.from?.detail ? `, ${field.from.detail}` : '';
      return `${field.key}: ${value}, looked up in ${field.from?.name}${detail}`;
    }
    return `${field.key}: ${value}, from the input`;
  },
  corrected: (value) => `corrected to ${value}`,
  emptyText: 'The input is empty',
  emptyTitle: 'No fields',
  emptyDescription: 'Nothing was extracted from this input yet',
  loading: 'Reading the input',
};

export const EXTRACTION_TONE_COUNT = 5;

export function formatExtractionValue(value: ExtractionValue | undefined): string {
  if (value === undefined) {
    return '';
  }
  if (value === null) {
    return 'null';
  }
  return String(value);
}

function findOccurrence(text: string, quote: string, occurrence: number): number {
  const search = (haystack: string, needle: string) => {
    let at = -1;
    for (let i = 0; i <= occurrence; i += 1) {
      at = haystack.indexOf(needle, at + 1);
      if (at < 0) {
        return -1;
      }
    }
    return at;
  };
  const exact = search(text, quote);
  return exact >= 0 ? exact : search(text.toLowerCase(), quote.toLowerCase());
}

export function locateEvidence(text: string, field: ExtractionField): ExtractionSpan | null {
  const { span, quote } = field;
  if (span) {
    const start = Math.max(0, Math.min(span.start, text.length));
    const end = Math.max(start, Math.min(span.end, text.length));
    return end > start ? { start, end } : null;
  }
  if (!quote || !quote.trim()) {
    return null;
  }
  const at = findOccurrence(text, quote, Math.max(0, field.occurrence ?? 0));
  return at < 0 ? null : { start: at, end: at + quote.length };
}

export function getFieldEvidence(
  field: ExtractionField,
  located: ExtractionSpan | null
): ExtractionFieldEvidence {
  if (field.pending) {
    return 'pending';
  }
  if (located) {
    return 'input';
  }
  return field.from ? 'lookup' : 'missing';
}

export interface ExtractionTextSegment {
  start: number;
  end: number;
  ids: string[];
}

export function segmentText(
  text: string,
  ranges: ReadonlyArray<{ id: string; span: ExtractionSpan }>
): ExtractionTextSegment[] {
  const cuts = new Set<number>([0, text.length]);
  for (const { span } of ranges) {
    cuts.add(span.start);
    cuts.add(span.end);
  }
  const points = [...cuts].sort((a, b) => a - b);
  const segments: ExtractionTextSegment[] = [];
  for (let i = 0; i < points.length - 1; i += 1) {
    const start = points[i];
    const end = points[i + 1];
    if (end <= start) {
      continue;
    }
    const ids = ranges
      .filter(({ span }) => span.start <= start && span.end >= end)
      .map(({ id }) => id);
    const last = segments[segments.length - 1];
    if (last && last.ids.length === 0 && ids.length === 0) {
      last.end = end;
    } else {
      segments.push({ start, end, ids });
    }
  }
  return segments;
}

export interface ResolvedExtractionField {
  field: ExtractionField;
  span: ExtractionSpan | null;
  evidence: ExtractionFieldEvidence;
  tone: number | null;
  value: string;
}

export function resolveFields(
  text: string,
  fields: readonly ExtractionField[]
): ResolvedExtractionField[] {
  let toneIndex = 0;
  return fields.map((field) => {
    const span = field.pending ? null : locateEvidence(text, field);
    const evidence = getFieldEvidence(field, span);
    const tone = evidence === 'input' ? (toneIndex++ % EXTRACTION_TONE_COUNT) + 1 : null;
    return { field, span, evidence, tone, value: formatExtractionValue(field.value) };
  });
}

export function countFound(resolved: readonly ResolvedExtractionField[]): {
  found: number;
  total: number;
} {
  return {
    found: resolved.filter((entry) => entry.evidence === 'input').length,
    total: resolved.length,
  };
}

export function wirePath(x1: number, y1: number, x2: number, y2: number): string {
  const mid = (x1 + x2) / 2;
  return `M${x1} ${y1}C${mid} ${y1} ${mid} ${y2} ${x2} ${y2}`;
}

export interface WireStart {
  y1: number;
  y2: number;
  band: number;
}

export function spreadWireStarts<T extends WireStart>(wires: readonly T[], step: number): T[] {
  const lines = new Map<number, T[]>();
  for (const wire of wires) {
    const key = Math.round(wire.y1);
    const line = lines.get(key);
    if (line) {
      line.push(wire);
    } else {
      lines.set(key, [wire]);
    }
  }
  const shift = new Map<T, number>();
  for (const line of lines.values()) {
    if (line.length < 2) {
      continue;
    }
    const gap = Math.min(step, Math.min(...line.map((wire) => wire.band)) / (line.length - 1));
    [...line]
      .sort((a, b) => a.y2 - b.y2)
      .forEach((wire, i) => shift.set(wire, (i - (line.length - 1) / 2) * gap));
  }
  return wires.map((wire) => {
    const by = shift.get(wire);
    return by ? { ...wire, y1: wire.y1 + by } : wire;
  });
}
