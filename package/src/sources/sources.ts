import type { MessagePart } from '../types';
import { isSafeHttpUrl } from '../utils/safe-url';
import type { CitedSegment, Source } from './types';

export type NumberedSource = { source: Source; number: number };

/** Name shown for a source: `site`, else the host of `url` without `www.`, else the title */
export function getSourceSite(source: Source): string {
  if (source.site) {
    return source.site;
  }
  if (source.url && isSafeHttpUrl(source.url)) {
    return new URL(source.url).hostname.replace(/^www\./, '');
  }
  return source.title;
}

/** Host of the source address without `www.`, for the preview; the site name when there is no address */
export function getSourceHost(source: Source): string {
  if (source.url && isSafeHttpUrl(source.url)) {
    return new URL(source.url).hostname.replace(/^www\./, '');
  }
  return getSourceSite(source);
}

/** Address of a source that may become a link, or `undefined` */
export function getSourceHref(source: Source): string | undefined {
  return source.url && isSafeHttpUrl(source.url) ? source.url : undefined;
}

/** Sources behind the given ids with their 1-based numbers; unknown and repeated ids are skipped */
export function resolveCitations(sources: Source[], ids: string[] | undefined): NumberedSource[] {
  if (!ids || ids.length === 0) {
    return [];
  }
  const seen = new Set<string>();
  const result: NumberedSource[] = [];
  for (const id of ids) {
    if (seen.has(id)) {
      continue;
    }
    const index = sources.findIndex((source) => source.id === id);
    if (index === -1) {
      continue;
    }
    seen.add(id);
    result.push({ source: sources[index], number: index + 1 });
  }
  return result;
}

const MARKER = /\s*\[(\d+(?:\s*,\s*\d+)*)\]/g;

/**
 * Splits text with `[1]` or `[1, 3]` markers into cited segments. Numbers are 1-based positions
 * in `sources`; punctuation right after a marker joins the cited text, so markers end the sentence;
 * a blank line starts a new paragraph. Text without markers stays one segment.
 */
export function parseCitedText(text: string, sources: Source[]): CitedSegment[] {
  const segments: CitedSegment[] = [];
  const paragraphs = text.split(/\n\s*\n/);
  paragraphs.forEach((paragraph, paragraphIndex) => {
    let start = 0;
    let first = true;
    const push = (segment: CitedSegment) => {
      if (!segment.text && !segment.cite) {
        return;
      }
      segments.push(first && paragraphIndex > 0 ? { ...segment, paragraph: true } : segment);
      first = false;
    };
    for (const match of paragraph.matchAll(MARKER)) {
      const cite = match[1]
        .split(',')
        .map((value) => sources[Number(value.trim()) - 1]?.id)
        .filter((id): id is string => Boolean(id));
      const end = (match.index ?? 0) + match[0].length;
      const punctuation = /^[.,;:!?)\]]+/.exec(paragraph.slice(end))?.[0] ?? '';
      push({ text: paragraph.slice(start, match.index) + punctuation, cite });
      start = end + punctuation.length;
    }
    push({ text: paragraph.slice(start) });
  });
  return segments;
}

function isSource(value: unknown): value is Source {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as Source).id === 'string' &&
    typeof (value as Source).title === 'string'
  );
}

/**
 * Sources of a message: items of `sources` parts and AI SDK `source-url` and `source-document`
 * parts, in order, the first of each id kept
 */
export function getMessageSources(parts: MessagePart[]): Source[] {
  const byId = new Map<string, Source>();
  const add = (source: Source) => {
    if (!byId.has(source.id)) {
      byId.set(source.id, source);
    }
  };
  for (const item of parts) {
    const part = item as Record<string, unknown>;
    if (part.type === 'sources' && Array.isArray(part.sources)) {
      part.sources.filter(isSource).forEach(add);
    } else if (part.type === 'source-url' && typeof part.sourceId === 'string') {
      const url = typeof part.url === 'string' ? part.url : undefined;
      add({
        id: part.sourceId,
        title: typeof part.title === 'string' && part.title ? part.title : (url ?? part.sourceId),
        url,
      });
    } else if (part.type === 'source-document' && typeof part.sourceId === 'string') {
      add({
        id: part.sourceId,
        title:
          typeof part.title === 'string' && part.title
            ? part.title
            : typeof part.filename === 'string'
              ? part.filename
              : part.sourceId,
        site: typeof part.filename === 'string' ? part.filename : undefined,
      });
    }
  }
  return [...byId.values()];
}
