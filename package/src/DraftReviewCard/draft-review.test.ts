import {
  DEFAULT_DRAFT_REVIEW_CARD_LABELS,
  findById,
  getToneStatus,
  isFolded,
  resolveToneBody,
  splitName,
  type DraftTone,
} from './draft-review';

describe('draft-review helpers', () => {
  it('resolves a tone body from a string or from the recipient', () => {
    const plain: DraftTone = { id: 'short', label: 'Short', body: 'Hi.' };
    const personal: DraftTone = {
      id: 'friendly',
      label: 'Friendly',
      body: (recipient) => `Hi ${recipient?.name ?? 'there'}`,
    };
    expect(resolveToneBody(plain)).toBe('Hi.');
    expect(resolveToneBody(personal, { id: 'a', name: 'Lena' })).toBe('Hi Lena');
    expect(resolveToneBody(personal)).toBe('Hi there');
    expect(resolveToneBody(undefined)).toBe('');
  });

  it('finds items by id and ignores missing ids', () => {
    const items = [{ id: 'a' }, { id: 'b' }];
    expect(findById(items, 'b')).toBe(items[1]);
    expect(findById(items, 'c')).toBeUndefined();
    expect(findById(items, null)).toBeUndefined();
  });

  it('maps tag tones to the shared status vocabulary', () => {
    expect(getToneStatus('warning')).toBe('warning');
    expect(getToneStatus('danger')).toBe('error');
    expect(getToneStatus(undefined)).toBe('idle');
  });

  it('folds only after Send or Discard', () => {
    expect(isFolded('sent')).toBe(true);
    expect(isFolded('discarded')).toBe(true);
    expect(isFolded('sending')).toBe(false);
    expect(isFolded('draft')).toBe(false);
  });

  it('splits the receipt around the recipient name', () => {
    expect(splitName(DEFAULT_DRAFT_REVIEW_CARD_LABELS.sentTo('Lena Hart'), 'Lena Hart')).toEqual([
      'Sent to ',
      'Lena Hart',
      '',
    ]);
    expect(splitName('Sent', undefined)).toEqual(['Sent', '', '']);
    expect(splitName('Gesendet', 'Lena')).toEqual(['Gesendet', '', '']);
  });
});
