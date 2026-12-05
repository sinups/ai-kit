import {
  defaultFormatCommentTime,
  filterComments,
  getCommentKind,
  parseCommentText,
  sortComments,
  type PanelComment,
} from './comments';

const author = { name: 'Mara' };

describe('parseCommentText', () => {
  it('splits a leading command, mentions and text', () => {
    expect(parseCommentText('/edit Rename @Atlas, then ask @lena.k.')).toEqual([
      { type: 'command', name: 'edit' },
      { type: 'text', text: 'Rename ' },
      { type: 'mention', name: 'Atlas' },
      { type: 'text', text: ', then ask ' },
      { type: 'mention', name: 'lena.k' },
      { type: 'text', text: '.' },
    ]);
  });

  it('keeps a slash inside the text and an email as text', () => {
    expect(parseCommentText('and/or write to a@b.co')).toEqual([
      { type: 'text', text: 'and/or write to a@b.co' },
    ]);
  });
});

describe('getCommentKind', () => {
  it('finds edits and questions and lets the kind win', () => {
    const base: PanelComment = { id: '1', author, text: '' };
    expect(getCommentKind({ ...base, text: '/Edit Shorten it' })).toBe('edit');
    expect(getCommentKind({ ...base, text: '/fix it' }, 'fix')).toBe('edit');
    expect(getCommentKind({ ...base, text: 'Ship it Friday?' })).toBe('question');
    expect(getCommentKind({ ...base, text: 'Looks good' })).toBe('comment');
    expect(getCommentKind({ ...base, text: 'Looks good', kind: 'question' })).toBe('question');
  });
});

describe('sortComments and filterComments', () => {
  const comments: PanelComment[] = [
    { id: 'a', author, text: 'Old?', createdAt: 1000 },
    { id: 'b', author, text: '/edit New', createdAt: '1970-01-01T00:00:03Z' },
    { id: 'c', author, text: 'Middle', createdAt: new Date(2000) },
  ];

  it('orders by time either way', () => {
    expect(sortComments(comments, 'newest').map((c) => c.id)).toEqual(['b', 'c', 'a']);
    expect(sortComments(comments, 'oldest').map((c) => c.id)).toEqual(['a', 'c', 'b']);
  });

  it('keeps the given order when times are missing', () => {
    const undated: PanelComment[] = comments.map(({ createdAt: _, ...rest }) => rest);
    expect(sortComments(undated, 'oldest').map((c) => c.id)).toEqual(['a', 'b', 'c']);
    expect(sortComments(undated, 'newest').map((c) => c.id)).toEqual(['c', 'b', 'a']);
  });

  it('filters questions and edits', () => {
    expect(filterComments(comments, 'questions').map((c) => c.id)).toEqual(['a']);
    expect(filterComments(comments, 'edits').map((c) => c.id)).toEqual(['b']);
    expect(filterComments(comments, 'all')).toHaveLength(3);
  });
});

describe('defaultFormatCommentTime', () => {
  const now = new Date('2026-12-05T12:00:00Z');
  const ago = (seconds: number) => new Date(now.getTime() - seconds * 1000);

  it('writes compact relative times', () => {
    expect(defaultFormatCommentTime(ago(10), now)).toBe('just now');
    expect(defaultFormatCommentTime(ago(60), now)).toBe('1min ago');
    expect(defaultFormatCommentTime(ago(3599), now)).toBe('59min ago');
    expect(defaultFormatCommentTime(ago(2 * 3600), now)).toBe('2h ago');
    expect(defaultFormatCommentTime(ago(3 * 86_400), now)).toBe('3d ago');
    expect(defaultFormatCommentTime(ago(14 * 86_400), now)).toBe('2w ago');
    expect(defaultFormatCommentTime(ago(400 * 86_400), now)).toBe('1y ago');
    expect(defaultFormatCommentTime(ago(-300), now)).toBe('in 5min');
    expect(defaultFormatCommentTime(new Date(Number.NaN), now)).toBe('');
  });
});
