/**
 * Value of the `data-ai-generated` attribute the list puts on every assistant answer, so a page
 * checker or a crawler can tell model output from text people wrote without reading the labels
 * (EU AI Act, Article 50).
 */
export const AI_GENERATED_ATTRIBUTE_VALUE = 'generated';

export type AiDisclosureState = {
  /** `aiDisclosure` of the list */
  enabled: boolean;
  /** The answer of this turn is still arriving */
  streaming: boolean;
  /** Every part of the turn is an error */
  errorOnly: boolean;
  /** Plain text of the answer */
  text: string;
};

/**
 * Whether the visible `labels.aiGenerated` line goes under an answer: only when the host turned it
 * on, the answer is finished, it is not an error and it has text.
 */
export function shouldShowAiDisclosure({
  enabled,
  streaming,
  errorOnly,
  text,
}: AiDisclosureState): boolean {
  return enabled && !streaming && !errorOnly && text.trim().length > 0;
}
