import { DEFAULT_SOURCES_LABELS } from './labels';
import {
  getMessageSources,
  getSourceHost,
  getSourceHref,
  getSourceSite,
  parseCitedText,
  resolveCitations,
} from './sources';
import type { Source } from './types';

const SCRIPT_URL = ['javascript', 'alert(1)'].join(':');

const SOURCES: Source[] = [
  { id: 'a', title: 'Offsite plan', site: 'Notion', url: 'https://www.notion.so/plan' },
  { id: 'b', title: 'Team channel', url: 'https://app.slack.com/c/1' },
  { id: 'c', title: 'Local notes' },
];

describe('sources/sources', () => {
  it('names a source by its site, then the host of its url, then its title', () => {
    expect(getSourceSite(SOURCES[0])).toBe('Notion');
    expect(getSourceSite(SOURCES[1])).toBe('app.slack.com');
    expect(getSourceSite(SOURCES[2])).toBe('Local notes');
    expect(getSourceHost(SOURCES[0])).toBe('notion.so');
  });

  it('links only http and https addresses', () => {
    expect(getSourceHref(SOURCES[0])).toBe('https://www.notion.so/plan');
    expect(getSourceHref({ id: 'x', title: 'x', url: SCRIPT_URL })).toBeUndefined();
    expect(getSourceSite({ id: 'x', title: 'Bad', url: SCRIPT_URL })).toBe('Bad');
  });

  it('numbers cited sources by their order and skips unknown and repeated ids', () => {
    expect(
      resolveCitations(SOURCES, ['c', 'missing', 'a', 'c']).map((item) => item.number)
    ).toEqual([3, 1]);
    expect(resolveCitations(SOURCES, undefined)).toEqual([]);
  });

  it('parses bracket markers into segments and paragraphs', () => {
    expect(parseCitedText('Alfama fits [1]. Dates work [1, 2].\n\nBook now [9].', SOURCES)).toEqual(
      [
        { text: 'Alfama fits.', cite: ['a'] },
        { text: ' Dates work.', cite: ['a', 'b'] },
        { text: 'Book now.', cite: [], paragraph: true },
      ]
    );
    expect(parseCitedText('No citations here.', SOURCES)).toEqual([{ text: 'No citations here.' }]);
  });

  it('collects sources parts and AI SDK source parts in order, first of each id', () => {
    expect(
      getMessageSources([
        { type: 'text', text: 'Hi' },
        { type: 'sources', sources: [SOURCES[0], { id: 'bad' }] },
        { type: 'source-url', sourceId: 'web', url: 'https://example.com', title: 'Example' },
        { type: 'source-url', sourceId: 'a', url: 'https://other.dev' },
        {
          type: 'source-document',
          sourceId: 'doc',
          mediaType: 'application/pdf',
          filename: 'plan.pdf',
        },
      ])
    ).toEqual([
      SOURCES[0],
      { id: 'web', title: 'Example', url: 'https://example.com' },
      { id: 'doc', title: 'plan.pdf', site: 'plan.pdf' },
    ]);
  });

  it('writes the summary with and without pages read', () => {
    expect(DEFAULT_SOURCES_LABELS.summary(3, 12)).toBe('3 sources · 12 pages read');
    expect(DEFAULT_SOURCES_LABELS.summary(1)).toBe('1 source');
  });
});
