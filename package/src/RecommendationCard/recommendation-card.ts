import type React from 'react';

/** How sure the app is about an option: 0 no signal, 1 weak, 2 medium, 3 strong */
export type RecommendationSignal = 0 | 1 | 2 | 3;

export interface RecommendationOption {
  /** Stable id, passed back through `value`, `acceptedId` and the callbacks */
  id: string;
  /** Short name of the choice, for example `Incremental sync` */
  label: string;
  /** Why this option, shown in the body of the card while it is picked; bold the label inside with `<strong>` */
  reason?: React.ReactNode;
  /** How sure the app is about this option, 0–3; left out, no signal is shown */
  signal?: RecommendationSignal;
  /** Text of the accept button for this option, `labels.accept(label)` by default */
  acceptLabel?: string;
}

export interface RecommendationCardLabels {
  /** Title of the card */
  title: string;
  /** Button that opens the list of alternatives, and the name of that list */
  alternatives: string;
  /** Accept button for the picked option */
  accept: (label: string) => string;
  /** Status shown after the option was accepted */
  accepted: (label: string) => string;
  /** Announced after an accept was undone */
  undone: (label: string) => string;
  /** Button that takes the accept back */
  undo: string;
  /** Tag of the recommended option in the list */
  recommended: string;
  /** Tag next to the title while another option than the recommended one is picked */
  alternative: string;
  /** Signal words from 0 to 3 */
  signal: [string, string, string, string];
  /** Name of the card while it loads */
  loading: string;
  /** Text of a card without options */
  empty: string;
}

function lowerFirst(text: string): string {
  if (text.length > 1 && text[1] === text[1].toLowerCase() && text[1] !== text[1].toUpperCase()) {
    return text[0].toLowerCase() + text.slice(1);
  }
  return text;
}

export const DEFAULT_RECOMMENDATION_CARD_LABELS: RecommendationCardLabels = {
  title: 'Smart recommendation',
  alternatives: 'Alternatives',
  accept: (label) => `Accept ${lowerFirst(label)}`,
  accepted: (label) => `${label} accepted`,
  undone: (label) => `${label} undone`,
  undo: 'Undo',
  recommended: 'Recommended',
  alternative: 'Alternative',
  signal: ['No signal', 'Weak signal', 'Medium signal', 'Strong signal'],
  loading: 'Loading recommendation',
  empty: 'Nothing to recommend right now',
};

export const SIGNAL_LEVELS = [1, 2, 3] as const;

export function clampSignal(signal: number | undefined): RecommendationSignal | undefined {
  if (signal === undefined || !Number.isFinite(signal)) {
    return undefined;
  }
  return Math.min(3, Math.max(0, Math.round(signal))) as RecommendationSignal;
}

export function findOption(
  options: RecommendationOption[],
  id: string | null | undefined
): RecommendationOption | undefined {
  return id == null ? undefined : options.find((option) => option.id === id);
}

export function getRecommended(
  options: RecommendationOption[],
  recommendedId?: string
): RecommendationOption | undefined {
  return findOption(options, recommendedId) ?? options[0];
}

export function getAcceptLabel(
  option: RecommendationOption,
  labels: Pick<RecommendationCardLabels, 'accept'>
): string {
  return option.acceptLabel ?? labels.accept(option.label);
}
