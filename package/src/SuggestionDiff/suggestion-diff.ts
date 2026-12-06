import { diffWords } from '../diff/word-diff';

/** What a person decided about one suggestion; a suggestion without a decision is pending */
export type SuggestionDecision = 'accepted' | 'rejected';

/** One suggested edit: `remove` is replaced by `insert`; either side may be empty */
export interface TextSuggestion {
  /** Stable id, the key in `decisions` */
  id: string;
  /** Words the suggestion takes out of the text */
  remove?: string;
  /** Words the suggestion puts in their place */
  insert?: string;
}

/** Plain text that stays as is, or one suggested edit */
export type SuggestionSegment = string | TextSuggestion;

/** Decisions by suggestion id */
export type SuggestionDecisions = Record<string, SuggestionDecision>;

export interface SuggestionDiffLabels {
  /** Name of the card and the start of its header */
  title: string;
  /** Word after the count in the footer: `suggestion` or `suggestions` */
  suggestions: (count: number) => string;
  /** Name of the popover with Accept and Reject */
  review: string;
  accept: string;
  reject: string;
  /** Names of the popover buttons for screen readers */
  acceptSuggestion: string;
  rejectSuggestion: string;
  acceptAll: string;
  rejectAll: string;
  previous: string;
  next: string;
  undo: string;
  /** Footer once every suggestion is decided */
  reviewed: string;
  /** Footer when the text has no suggestions */
  noSuggestions: string;
  /** Start of the name of a pending suggestion: `Suggestion 2 of 4` */
  position: (index: number, total: number) => string;
  /** What a suggestion does, quoted: `replace “a” with “b”`, `remove “a”`, `insert “b”` */
  replace: (remove: string, insert: string) => string;
  remove: (remove: string) => string;
  insert: (insert: string) => string;
  /** End of the name of a pending suggestion */
  keyHint: string;
  /** Announcements in the live region */
  accepted: (change: string) => string;
  rejected: (change: string) => string;
  acceptedAll: (count: number) => string;
  rejectedAll: (count: number) => string;
  undone: string;
  left: (count: number) => string;
  /** Announced while suggestions load */
  loading: string;
}

const quote = (text: string) => `“${text}”`;

export const DEFAULT_SUGGESTION_DIFF_LABELS: SuggestionDiffLabels = {
  title: 'Suggested by AI',
  suggestions: (count) => (count === 1 ? 'suggestion' : 'suggestions'),
  review: 'Review suggestion',
  accept: 'Accept',
  reject: 'Reject',
  acceptSuggestion: 'Accept suggestion',
  rejectSuggestion: 'Reject suggestion',
  acceptAll: 'Accept all',
  rejectAll: 'Reject all',
  previous: 'Previous suggestion',
  next: 'Next suggestion',
  undo: 'Undo',
  reviewed: 'All changes reviewed',
  noSuggestions: 'No changes suggested',
  position: (index, total) => `Suggestion ${index} of ${total}`,
  replace: (remove, insert) => `replace ${quote(remove)} with ${quote(insert)}`,
  remove: (remove) => `remove ${quote(remove)}`,
  insert: (insert) => `insert ${quote(insert)}`,
  keyHint: 'Press Y to accept, N to reject',
  accepted: (change) => `Accepted: ${change}`,
  rejected: (change) => `Rejected: ${change}`,
  acceptedAll: (count) => `Accepted ${count} ${count === 1 ? 'suggestion' : 'suggestions'}`,
  rejectedAll: (count) => `Rejected ${count} ${count === 1 ? 'suggestion' : 'suggestions'}`,
  undone: 'Undone',
  left: (count) => (count === 0 ? 'All changes reviewed' : `${count} left`),
  loading: 'Loading suggestions',
};

export function isSuggestion(segment: SuggestionSegment): segment is TextSuggestion {
  return typeof segment !== 'string';
}

export function getSuggestions(segments: SuggestionSegment[]): TextSuggestion[] {
  return segments.filter(isSuggestion);
}

const isBlank = (text: string) => text.trim() === '';

/** Word diff of two versions of a text, grouped into suggestions: edits separated only by spaces become one suggestion */
export function buildSuggestionSegments(
  original: string,
  suggested: string,
  idPrefix = 'suggestion'
): SuggestionSegment[] {
  const words = diffWords(original, suggested);
  const out: SuggestionSegment[] = [];
  let remove = '';
  let insert = '';
  let open = false;

  const pushText = (text: string) => {
    const last = out[out.length - 1];
    if (typeof last === 'string') {
      out[out.length - 1] = last + text;
    } else if (text) {
      out.push(text);
    }
  };

  const close = () => {
    if (!open) {
      return;
    }
    open = false;
    let lead = '';
    while (remove && insert && remove[0] === insert[0] && /\s/.test(remove[0])) {
      lead += remove[0];
      remove = remove.slice(1);
      insert = insert.slice(1);
    }
    let trail = '';
    while (
      remove &&
      insert &&
      remove[remove.length - 1] === insert[insert.length - 1] &&
      /\s/.test(remove[remove.length - 1])
    ) {
      trail = remove[remove.length - 1] + trail;
      remove = remove.slice(0, -1);
      insert = insert.slice(0, -1);
    }
    pushText(lead);
    const count = out.filter(isSuggestion).length + 1;
    out.push({ id: `${idPrefix}-${count}`, remove, insert });
    pushText(trail);
    remove = '';
    insert = '';
  };

  words.forEach((word, index) => {
    if (word.type === 'removed') {
      open = true;
      remove += word.text;
    } else if (word.type === 'added') {
      open = true;
      insert += word.text;
    } else if (
      open &&
      isBlank(word.text) &&
      words[index + 1] &&
      words[index + 1].type !== 'equal'
    ) {
      remove += word.text;
      insert += word.text;
    } else {
      close();
      pushText(word.text);
    }
  });
  close();
  return out;
}

/** The text with accepted suggestions applied; pending and rejected ones keep the original words */
export function resolveSuggestionText(
  segments: SuggestionSegment[],
  decisions: SuggestionDecisions
): string {
  return segments
    .map((segment) =>
      isSuggestion(segment)
        ? decisions[segment.id] === 'accepted'
          ? (segment.insert ?? '')
          : (segment.remove ?? '')
        : segment
    )
    .join('');
}

export function getPendingIds(
  suggestions: TextSuggestion[],
  decisions: SuggestionDecisions
): string[] {
  return suggestions.filter((item) => !decisions[item.id]).map((item) => item.id);
}

export function stepPending(
  suggestions: TextSuggestion[],
  decisions: SuggestionDecisions,
  fromId: string | null,
  step: 1 | -1
): string | null {
  const total = suggestions.length;
  if (total === 0) {
    return null;
  }
  const start = fromId ? suggestions.findIndex((item) => item.id === fromId) : -1;
  for (let offset = 1; offset <= total; offset += 1) {
    const base = start === -1 ? (step === 1 ? -1 : total) : start;
    const index = (((base + step * offset) % total) + total) % total;
    const candidate = suggestions[index];
    if (!decisions[candidate.id]) {
      return candidate.id;
    }
  }
  return null;
}

export function placeOnLines({
  origin,
  lineHeight,
  firstMiddle,
  lastMiddle,
  height,
  ceiling,
}: {
  origin: number;
  lineHeight: number;
  firstMiddle: number;
  lastMiddle: number;
  height: number;
  ceiling: number;
}): { top: number; below: boolean; height: number } {
  const lineOf = (middle: number) => Math.floor((middle - origin) / lineHeight);
  const block = Math.ceil((height - 0.5) / lineHeight) * lineHeight;
  const above = origin + lineOf(firstMiddle) * lineHeight - block;
  const below = above < ceiling;
  const top = below ? origin + (lineOf(lastMiddle) + 1) * lineHeight : above;
  return { top, below, height: block };
}

export function splitEdges(text: string): [string, string, string] {
  const match = /^(\s*)([\s\S]*?)(\s*)$/.exec(text);
  return match ? [match[1], match[2], match[3]] : ['', text, ''];
}

export function describeSuggestion(
  suggestion: TextSuggestion,
  labels: SuggestionDiffLabels
): string {
  const remove = (suggestion.remove ?? '').trim();
  const insert = (suggestion.insert ?? '').trim();
  if (remove && insert) {
    return labels.replace(remove, insert);
  }
  return remove ? labels.remove(remove) : labels.insert(insert);
}
