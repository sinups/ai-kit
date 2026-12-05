import {
  countFound,
  DEFAULT_EXTRACTION_SOURCE_MAP_LABELS,
  formatExtractionValue,
  getFieldEvidence,
  locateEvidence,
  resolveFields,
  segmentText,
  spreadWireStarts,
  wirePath,
  type ExtractionField,
} from './extraction-source-map';

const TEXT = 'Invoice INV-20418 is due by December 15. Pay INV-20418 to Northwind Studio.';

describe('extraction-source-map helpers', () => {
  it('finds a quote, a later occurrence and falls back to a case-insensitive match', () => {
    expect(locateEvidence(TEXT, { id: 'a', key: 'a', quote: 'INV-20418' })).toEqual({
      start: 8,
      end: 17,
    });
    expect(locateEvidence(TEXT, { id: 'a', key: 'a', quote: 'INV-20418', occurrence: 1 })).toEqual({
      start: 45,
      end: 54,
    });
    expect(locateEvidence(TEXT, { id: 'a', key: 'a', quote: 'northwind studio' })).toEqual({
      start: 58,
      end: 74,
    });
    expect(locateEvidence(TEXT, { id: 'a', key: 'a', quote: 'PO-1' })).toBeNull();
    expect(locateEvidence(TEXT, { id: 'a', key: 'a', quote: '  ' })).toBeNull();
  });

  it('prefers a span and clamps it to the text', () => {
    expect(
      locateEvidence(TEXT, { id: 'a', key: 'a', quote: 'PO-1', span: { start: 0, end: 7 } })
    ).toEqual({
      start: 0,
      end: 7,
    });
    expect(locateEvidence('short', { id: 'a', key: 'a', span: { start: 2, end: 99 } })).toEqual({
      start: 2,
      end: 5,
    });
    expect(locateEvidence('short', { id: 'a', key: 'a', span: { start: 3, end: 3 } })).toBeNull();
  });

  it('tells where a value stands', () => {
    const field: ExtractionField = { id: 'a', key: 'a' };
    expect(getFieldEvidence({ ...field, pending: true }, { start: 0, end: 1 })).toBe('pending');
    expect(getFieldEvidence(field, { start: 0, end: 1 })).toBe('input');
    expect(getFieldEvidence({ ...field, from: { name: 'CRM' } }, null)).toBe('lookup');
    expect(getFieldEvidence(field, null)).toBe('missing');
  });

  it('cuts the text into plain and marked segments, overlaps included', () => {
    expect(
      segmentText('abcdefgh', [
        { id: 'x', span: { start: 1, end: 4 } },
        { id: 'y', span: { start: 3, end: 6 } },
      ])
    ).toEqual([
      { start: 0, end: 1, ids: [] },
      { start: 1, end: 3, ids: ['x'] },
      { start: 3, end: 4, ids: ['x', 'y'] },
      { start: 4, end: 6, ids: ['y'] },
      { start: 6, end: 8, ids: [] },
    ]);
    expect(segmentText('plain', [])).toEqual([{ start: 0, end: 5, ids: [] }]);
  });

  it('gives tones only to fields found in the input, in turn', () => {
    const resolved = resolveFields(TEXT, [
      { id: 'no', key: 'invoice_no', value: 'INV-20418', quote: 'INV-20418' },
      { id: 'po', key: 'po_number' },
      { id: 'id', key: 'vendor_id', value: 'V-1182', from: { name: 'Books' } },
      { id: 'due', key: 'due_date', value: '2026-12-15', quote: 'December 15' },
      { id: 'later', key: 'amount', pending: true, quote: 'Pay' },
    ]);
    expect(resolved.map((entry) => [entry.evidence, entry.tone])).toEqual([
      ['input', 1],
      ['missing', null],
      ['lookup', null],
      ['input', 2],
      ['pending', null],
    ]);
    expect(countFound(resolved)).toEqual({ found: 2, total: 5 });
  });

  it('formats values and draws a curve between two points', () => {
    expect(formatExtractionValue(4280)).toBe('4280');
    expect(formatExtractionValue(false)).toBe('false');
    expect(formatExtractionValue(null)).toBe('null');
    expect(formatExtractionValue(undefined)).toBe('');
    expect(wirePath(0, 10, 40, 30)).toBe('M0 10C20 10 20 30 40 30');
  });

  it('names a field by where its value came from', () => {
    const { fieldLabel, summary, announce } = DEFAULT_EXTRACTION_SOURCE_MAP_LABELS;
    expect(fieldLabel({ id: 'a', key: 'due_date' }, 'input', '2026-12-15')).toBe(
      'due_date: 2026-12-15, from the input'
    );
    expect(
      fieldLabel(
        { id: 'a', key: 'account_id', from: { name: 'CRM', detail: 'find_account' } },
        'lookup',
        'ACME-0042'
      )
    ).toBe('account_id: ACME-0042, looked up in CRM, find_account');
    expect(fieldLabel({ id: 'a', key: 'po_number' }, 'missing', '')).toBe(
      'po_number: not in input'
    );
    expect(fieldLabel({ id: 'a', key: 'amount' }, 'pending', '')).toBe('amount: reading');
    expect(summary(5, 7)).toBe('5/7 from input');
    expect(announce(5, 7, 'Invoice')).toBe('Invoice: 5 of 7 fields found in the input');
  });

  it('spreads the starts of lines that leave the same line of text', () => {
    const wires = [
      { id: 'a', y1: 40, y2: 120, band: 22 },
      { id: 'b', y1: 40, y2: 60, band: 22 },
      { id: 'c', y1: 90, y2: 200, band: 22 },
    ];
    const spread = spreadWireStarts(wires, 8);
    expect(spread.map((wire) => wire.y1)).toEqual([44, 36, 90]);
    expect(spread[2]).toBe(wires[2]);
    const three = spreadWireStarts(
      [0, 1, 2].map((i) => ({ y1: 10, y2: i, band: 12 })),
      8
    );
    expect(three.map((wire) => wire.y1)).toEqual([4, 10, 16]);
  });
});
