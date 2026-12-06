import React from 'react';
import { UnstyledButton } from '@mantine/core';
import { IconChevronDown, IconChevronUp, IconMessageCircleQuestion } from '@tabler/icons-react';
import { cx } from '../utils/cx';
import classes from './QuestionHeader.module.css';

export interface QuestionHeaderLabels {
  /** Caption before the navigation, `Question` by default */
  caption: string;
  /** Accessible label of the previous button, `Previous question` by default */
  previous: string;
  /** Accessible label of the next button, `Next question` by default */
  next: string;
  /** Position of the active question, `2 of 5` by default */
  position: (index: number, total: number) => string;
  /** Caption when the question waits for the person, `Needs you` by default */
  needsYou?: string;
  /** Button that puts the question off, `Later` by default */
  later?: string;
}

export const DEFAULT_QUESTION_HEADER_LABELS: QuestionHeaderLabels = {
  caption: 'Question',
  previous: 'Previous question',
  next: 'Next question',
  position: (index, total) => `${index} of ${total}`,
  needsYou: 'Needs you',
  later: 'Later',
};

export interface QuestionHeaderProps {
  /** 1-based index of the active question */
  index: number;
  total: number;
  /** Whether the "N of M" navigation is rendered */
  showNavigation: boolean;
  onPrevious: () => void;
  onNext: () => void;
  /** Quiet text after the caption that names what the question is about, for example the project */
  context?: React.ReactNode;
  /** Replaces the caption with the amber `labels.needsYou` badge */
  attention?: boolean;
  /** Shows a `labels.later` button at the end of the header and calls it when pressed */
  onLater?: () => void;
  /** Overrides of the default English labels */
  labels?: Partial<QuestionHeaderLabels>;
  className?: string;
}

/** 28px "Question" caption with optional up/down navigation, shared by QuestionTool and the composer question bar */
export function QuestionHeader({
  index,
  total,
  showNavigation,
  onPrevious,
  onNext,
  context,
  attention = false,
  onLater,
  labels: labelsProp,
  className,
}: QuestionHeaderProps) {
  const labels = { ...DEFAULT_QUESTION_HEADER_LABELS, ...labelsProp };
  const canGoPrev = index > 1;
  const canGoNext = index < total;

  return (
    <div className={cx(classes.root, className)}>
      <div className={classes.lead}>
        <div className={classes.caption} data-attention={attention || undefined}>
          {!attention && (
            <IconMessageCircleQuestion size={14} className={classes.captionIcon} aria-hidden />
          )}
          {attention
            ? (labels.needsYou ?? DEFAULT_QUESTION_HEADER_LABELS.needsYou)
            : labels.caption}
        </div>
        {context !== undefined && context !== null && context !== '' && (
          <div className={classes.context}>{context}</div>
        )}
      </div>
      {(showNavigation || onLater) && (
        <div className={classes.trail}>
          {showNavigation && (
            <div className={classes.nav}>
              <UnstyledButton
                onClick={onPrevious}
                disabled={!canGoPrev}
                className={classes.navButton}
                aria-label={labels.previous}
              >
                <IconChevronUp size={14} aria-hidden />
              </UnstyledButton>
              <span aria-live="polite">{labels.position(index, total)}</span>
              <UnstyledButton
                onClick={onNext}
                disabled={!canGoNext}
                className={classes.navButton}
                aria-label={labels.next}
              >
                <IconChevronDown size={14} aria-hidden />
              </UnstyledButton>
            </div>
          )}
          {onLater && (
            <UnstyledButton onClick={onLater} className={classes.later}>
              {labels.later ?? DEFAULT_QUESTION_HEADER_LABELS.later}
            </UnstyledButton>
          )}
        </div>
      )}
    </div>
  );
}

QuestionHeader.displayName = 'QuestionHeader';
