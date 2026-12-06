import {
  buildSuggestionSegments,
  DEFAULT_SUGGESTION_DIFF_LABELS,
  describeSuggestion,
  getPendingIds,
  getSuggestions,
  placeOnLines,
  resolveSuggestionText,
  splitEdges,
  stepPending,
} from './suggestion-diff';

const ORIGINAL =
  'Hi everyone, we are very excited to announce that the new dashboard is now available for all users. It loads a lot faster than before, and you can now export any report to CSV with just a single click.';
const SUGGESTED =
  'Hi everyone, the new dashboard is now live for all users. It loads twice as fast, and you can now export any report to CSV in one click.';

describe('buildSuggestionSegments', () => {
  it('groups adjacent word edits into one suggestion per phrase', () => {
    const segments = buildSuggestionSegments(ORIGINAL, SUGGESTED);
    expect(getSuggestions(segments)).toEqual([
      { id: 'suggestion-1', remove: 'we are very excited to announce that ', insert: '' },
      { id: 'suggestion-2', remove: 'available', insert: 'live' },
      { id: 'suggestion-3', remove: 'a lot faster than before', insert: 'twice as fast' },
      { id: 'suggestion-4', remove: 'with just a single', insert: 'in one' },
    ]);
  });

  it('rebuilds both texts exactly', () => {
    const segments = buildSuggestionSegments(ORIGINAL, SUGGESTED);
    const ids = getSuggestions(segments).map((item) => item.id);
    expect(resolveSuggestionText(segments, {})).toBe(ORIGINAL);
    expect(
      resolveSuggestionText(segments, Object.fromEntries(ids.map((id) => [id, 'accepted'])))
    ).toBe(SUGGESTED);
  });

  it('returns the text alone when nothing changed', () => {
    expect(buildSuggestionSegments('Same text.', 'Same text.')).toEqual(['Same text.']);
  });

  it('takes an id prefix', () => {
    expect(getSuggestions(buildSuggestionSegments('a b', 'a c', 'edit'))[0].id).toBe('edit-1');
  });
});

describe('resolveSuggestionText', () => {
  it('keeps the original words of pending and rejected suggestions', () => {
    const segments = [
      'It is ',
      { id: 'a', remove: 'big', insert: 'large' },
      ' and ',
      { id: 'b', remove: 'old', insert: 'new' },
    ];
    expect(resolveSuggestionText(segments, { a: 'accepted', b: 'rejected' })).toBe(
      'It is large and old'
    );
  });
});

describe('stepPending', () => {
  const suggestions = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];

  it('moves forward and back, wrapping around and skipping decided ones', () => {
    expect(stepPending(suggestions, {}, null, 1)).toBe('a');
    expect(stepPending(suggestions, {}, null, -1)).toBe('c');
    expect(stepPending(suggestions, { b: 'accepted' }, 'a', 1)).toBe('c');
    expect(stepPending(suggestions, {}, 'c', 1)).toBe('a');
    expect(stepPending(suggestions, {}, 'a', -1)).toBe('c');
  });

  it('returns null when nothing is pending', () => {
    expect(
      stepPending(suggestions, { a: 'accepted', b: 'rejected', c: 'accepted' }, 'a', 1)
    ).toBeNull();
    expect(getPendingIds(suggestions, { a: 'accepted' })).toEqual(['b', 'c']);
  });
});

describe('helpers', () => {
  it('splits the spaces around a phrase', () => {
    expect(splitEdges(' some words  ')).toEqual([' ', 'some words', '  ']);
    expect(splitEdges('   ')).toEqual(['   ', '', '']);
  });

  it('describes a suggestion in words', () => {
    const labels = DEFAULT_SUGGESTION_DIFF_LABELS;
    expect(describeSuggestion({ id: 'a', remove: 'available', insert: 'live' }, labels)).toBe(
      'replace “available” with “live”'
    );
    expect(describeSuggestion({ id: 'a', remove: 'very ' }, labels)).toBe('remove “very”');
    expect(describeSuggestion({ id: 'a', insert: 'now' }, labels)).toBe('insert “now”');
  });
});

describe('placeOnLines', () => {
  const base = { origin: 30, lineHeight: 22, height: 40, ceiling: 24 };

  it('covers whole lines above the first line of the suggestion', () => {
    expect(
      placeOnLines({ ...base, firstMiddle: 30 + 22 * 3 + 10, lastMiddle: 30 + 22 * 3 + 10 })
    ).toEqual({
      top: 30 + 22,
      below: false,
      height: 44,
    });
  });

  it('goes below the last line when the lines above would cover the header', () => {
    expect(placeOnLines({ ...base, firstMiddle: 30 + 11, lastMiddle: 30 + 22 + 11 })).toEqual({
      top: 30 + 44,
      below: true,
      height: 44,
    });
  });

  it('keeps a height that is already a whole number of lines', () => {
    expect(placeOnLines({ ...base, height: 44, firstMiddle: 140, lastMiddle: 140 }).height).toBe(
      44
    );
  });
});
