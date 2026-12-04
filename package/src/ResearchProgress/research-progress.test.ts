import { RESEARCH_SECTIONS, RESEARCH_SOURCES } from './fixtures';
import {
  DEFAULT_RESEARCH_PROGRESS_LABELS,
  getActiveIds,
  getCitingSections,
  getResearchTotals,
  getSourceDomain,
} from './research-progress';

describe('research-progress', () => {
  it('counts read sources without the skipped ones, citations, words and written sections', () => {
    expect(getResearchTotals(RESEARCH_SOURCES, RESEARCH_SECTIONS)).toEqual({
      read: 4,
      total: 7,
      citations: 6,
      words: 580,
      done: 1,
      sections: 5,
    });
  });

  it('ignores negative word counts', () => {
    expect(getResearchTotals([], [{ id: 'a', title: 'A', status: 'done', words: -4 }]).words).toBe(
      0
    );
  });

  it('takes the site from the address when no domain is given', () => {
    expect(getSourceDomain({ url: 'https://www.stripe.com/blog' })).toBe('stripe.com');
    expect(getSourceDomain({ domain: 'github.blog', url: 'https://x.dev' })).toBe('github.blog');
    expect(getSourceDomain({ url: 'not a url' })).toBe('');
    expect(getSourceDomain({})).toBe('');
  });

  it('finds the sections that cite a source', () => {
    expect(getCitingSections('stripe', RESEARCH_SECTIONS).map((section) => section.id)).toEqual([
      'models',
      'costs',
    ]);
  });

  it('names the source being read and the section being written only while running', () => {
    expect(getActiveIds(RESEARCH_SOURCES, RESEARCH_SECTIONS, 'running')).toEqual({
      source: 'salesforce',
      section: 'platforms',
    });
    expect(getActiveIds(RESEARCH_SOURCES, RESEARCH_SECTIONS, 'stopped')).toEqual({});
  });

  it('formats numbers and plurals in the default labels', () => {
    expect(DEFAULT_RESEARCH_PROGRESS_LABELS.words(2050)).toBe('2,050 words');
    expect(DEFAULT_RESEARCH_PROGRESS_LABELS.words(1)).toBe('1 word');
    expect(DEFAULT_RESEARCH_PROGRESS_LABELS.region('How do SaaS price agents?')).toBe(
      'Deep research: How do SaaS price agents?'
    );
  });
});
