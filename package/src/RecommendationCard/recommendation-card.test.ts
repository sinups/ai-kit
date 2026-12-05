import {
  clampSignal,
  DEFAULT_RECOMMENDATION_CARD_LABELS,
  findOption,
  getAcceptLabel,
  getRecommended,
  type RecommendationOption,
} from './recommendation-card';

const OPTIONS: RecommendationOption[] = [
  { id: 'incremental', label: 'Incremental sync', signal: 3 },
  { id: 'full', label: 'Full refresh', signal: 1 },
];

describe('recommendation-card', () => {
  it('recommends the first option unless another id is named', () => {
    expect(getRecommended(OPTIONS)?.id).toBe('incremental');
    expect(getRecommended(OPTIONS, 'full')?.id).toBe('full');
    expect(getRecommended(OPTIONS, 'missing')?.id).toBe('incremental');
    expect(getRecommended([])).toBeUndefined();
  });

  it('finds an option by id and ignores null', () => {
    expect(findOption(OPTIONS, 'full')?.label).toBe('Full refresh');
    expect(findOption(OPTIONS, null)).toBeUndefined();
  });

  it('keeps the signal between 0 and 3', () => {
    expect(clampSignal(undefined)).toBeUndefined();
    expect(clampSignal(Number.NaN)).toBeUndefined();
    expect(clampSignal(-2)).toBe(0);
    expect(clampSignal(2.4)).toBe(2);
    expect(clampSignal(9)).toBe(3);
  });

  it('lower-cases the label in the accept text only when it reads as a word', () => {
    const labels = DEFAULT_RECOMMENDATION_CARD_LABELS;
    expect(getAcceptLabel(OPTIONS[0], labels)).toBe('Accept incremental sync');
    expect(getAcceptLabel({ id: 'g', label: 'GPT-5' }, labels)).toBe('Accept GPT-5');
    expect(getAcceptLabel({ id: 'x', label: 'Pro', acceptLabel: 'Upgrade' }, labels)).toBe(
      'Upgrade'
    );
  });
});
