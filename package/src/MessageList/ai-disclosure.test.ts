import { shouldShowAiDisclosure } from './ai-disclosure';

const finished = { enabled: true, streaming: false, errorOnly: false, text: 'An answer' };

describe('shouldShowAiDisclosure', () => {
  it('shows the line under a finished answer when the host turned it on', () => {
    expect(shouldShowAiDisclosure(finished)).toBe(true);
  });

  it('stays off by default', () => {
    expect(shouldShowAiDisclosure({ ...finished, enabled: false })).toBe(false);
  });

  it('waits until the answer has finished', () => {
    expect(shouldShowAiDisclosure({ ...finished, streaming: true })).toBe(false);
  });

  it('skips error turns and answers without text', () => {
    expect(shouldShowAiDisclosure({ ...finished, errorOnly: true })).toBe(false);
    expect(shouldShowAiDisclosure({ ...finished, text: '  \n ' })).toBe(false);
  });
});
