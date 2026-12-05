import type React from 'react';

export type DecisionInboxAnswer = 'primary' | 'secondary';

/** One decision that waits on a person: a question, one line of evidence and two quick answers */
export type DecisionInboxItem = {
  /** Stable id of the decision */
  id: string;
  /** The question, in one line: `Roll out the new onboarding to everyone?` */
  title: string;
  /** One line of evidence under the question: `Test won with +8% activation · 2 weeks of data` */
  detail?: React.ReactNode;
  /** Main answer, shown as the filled button */
  primary: string;
  /** Other answer, shown as the quiet button */
  secondary: string;
  /** Starts folded to one muted line that opens on click */
  collapsed?: boolean;
  /** Answer set by the host. Leave it out to let the inbox remember the answer itself; `null` keeps the decision open until the host sets it */
  answer?: DecisionInboxAnswer | null;
};

export interface DecisionInboxLabels {
  /** Heading while decisions wait, `2 need your input` by default */
  pending: (count: number) => string;
  /** Heading once nothing waits, `All caught up` by default */
  clear: string;
  /** Line under the heading once nothing waits */
  empty: string;
  /** Heading when the decisions could not be loaded, `Decisions not loaded` by default */
  failed: string;
  /** Button that loads the decisions again, `Retry` by default */
  retry: string;
  /** Accessible name of the loading placeholder, `Loading decisions` by default */
  loading: string;
  /** Line under the buttons when `onDecide` rejects, `Could not save the answer – try again` by default */
  answerFailed: string;
  /** Hidden start of the confirmation, read before the chosen answer: `Answered` by default */
  answered: string;
  /** Announcement after an answer, `Roll out: Roll out the new onboarding? 1 decision left.` by default */
  announce: (answer: string, title: string, left: number) => string;
}

export const DEFAULT_DECISION_INBOX_LABELS: DecisionInboxLabels = {
  pending: (count) => `${count} ${count === 1 ? 'needs' : 'need'} your input`,
  clear: 'All caught up',
  empty: 'Nothing waiting on you – new decisions show up here',
  failed: 'Decisions not loaded',
  retry: 'Retry',
  loading: 'Loading decisions',
  answerFailed: 'Could not save the answer – try again',
  answered: 'Answered',
  announce: (answer, title, left) =>
    `${answer}: ${title} ${left === 0 ? 'No decisions left' : `${left} ${left === 1 ? 'decision' : 'decisions'} left`}.`,
};

export function getAnswerLabel(item: DecisionInboxItem, answer: DecisionInboxAnswer): string {
  return answer === 'primary' ? item.primary : item.secondary;
}

export function resolveAnswer(
  item: DecisionInboxItem,
  own: Record<string, DecisionInboxAnswer>
): DecisionInboxAnswer | null {
  if (item.answer !== undefined) {
    return item.answer;
  }
  return own[item.id] ?? null;
}

export function countOpenDecisions(
  items: DecisionInboxItem[],
  own: Record<string, DecisionInboxAnswer> = {}
): number {
  return items.filter((item) => !resolveAnswer(item, own)).length;
}

export function findNextFolded(
  items: DecisionInboxItem[],
  afterId: string,
  isFolded: (item: DecisionInboxItem) => boolean
): DecisionInboxItem | undefined {
  const from = items.findIndex((item) => item.id === afterId);
  const after = items.slice(from + 1).find(isFolded);
  return after ?? items.slice(0, Math.max(from, 0)).find(isFolded);
}
