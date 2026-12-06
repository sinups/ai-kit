import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Box, Button, Group, Stack, Text, VisuallyHidden } from '@mantine/core';
import { useIsomorphicEffect, useReducedMotion } from '@mantine/hooks';
import { IconCheck } from '@tabler/icons-react';
import { cx } from '../utils/cx';
import { formatQuestionAnswer, type QuestionAnswerLabels } from './question-answer';
import { QuestionHeader, type QuestionHeaderLabels } from './QuestionHeader';
import {
  QuestionAnswer,
  QuestionConfig,
  QuestionPrompt,
  DEFAULT_QUESTION_PROMPT_LABELS,
  type QuestionPromptLabels,
} from './QuestionPrompt';
import classes from './QuestionTool.module.css';

export type QuestionToolPart = {
  type: string;
  toolCallId?: string;
  state?: string;
  input?: {
    questions: QuestionConfig[];
    /** Controlled 1-based index of the active question */
    questionIndex?: number;
    totalQuestions?: number;
    onPreviousQuestion?: () => void;
    onNextQuestion?: () => void;
    submitLabel?: string;
    nextLabel?: string;
    skipLabel?: string;
    allowSkip?: boolean;
    onSubmitAnswer?: (answer: QuestionAnswer) => void;
    /** Shows a "Review your answers" step after the last question; answers are final only after it is confirmed */
    review?: boolean;
    /** Called with all answers, keyed by 1-based question index, when the review step is confirmed */
    onSubmitAnswers?: (answers: Record<number, QuestionAnswer>) => void;
    /** Review step title, `Check your answers` by default */
    reviewTitle?: string;
    /** Review step confirm button, `Send answers` by default */
    reviewSubmitLabel?: string;
    /** Review step edit button, `Change` by default; hidden while `questionIndex` is controlled */
    reviewEditLabel?: string;
    /**
     * Shows numbered question navigation that marks answered questions, on by default only with `review`.
     * While `questionIndex` is controlled the steps only show progress and cannot be pressed.
     */
    showProgress?: boolean;
    /** Accessible label of the question navigation, `Questions` by default */
    stepsLabel?: string;
  };
  output?: {
    answer?: QuestionAnswer;
    /** Every answer keyed by 1-based question index, so a reloaded transcript lists each question with its answer */
    answers?: Record<number, QuestionAnswer>;
  };
};

export interface QuestionToolLabels extends QuestionAnswerLabels {
  /** Answer of a question that has not been answered yet, `Pending` by default */
  pending: string;
  /** Accessible label of the question navigation, `Questions` by default */
  steps: string;
  /** Accessible label of a step button, `Question 2, answered` by default */
  step: (index: number, answered: boolean) => string;
  /** Review step title, `Check your answers` by default */
  reviewTitle: string;
  /** Review step confirm button, `Send answers` by default */
  reviewSubmit: string;
  /** Review step edit button, `Change` by default */
  reviewEdit: string;
  /** Accessible name of the list of answers the card folds into, `Your answers` by default */
  summary: string;
  /** Announced to screen readers after an answer is taken, `Answered: PostgreSQL` by default */
  announceAnswer: (answer: string) => string;
  /** Labels of the question header */
  header: Partial<QuestionHeaderLabels>;
  /** Labels of the question form */
  prompt: Partial<QuestionPromptLabels>;
}

export const DEFAULT_QUESTION_TOOL_LABELS: QuestionToolLabels = {
  pending: 'Pending',
  skipped: 'Skipped',
  answered: 'Answered',
  steps: 'Questions',
  step: (index, answered) => `Question ${index}${answered ? ', answered' : ''}`,
  reviewTitle: 'Check your answers',
  reviewSubmit: 'Send answers',
  reviewEdit: 'Change',
  summary: 'Your answers',
  announceAnswer: (answer) => `Answered: ${answer}`,
  header: {},
  prompt: {},
};

export interface QuestionToolProps {
  /** The question tool part, for example `tool-Question`: `input.questions` to ask and, once answered, `output.answer` or `output.answers` */
  part: QuestionToolPart;
  /** Accepted for symmetry with the other tool cards; it changes nothing */
  chatStatus?: string;
  /** Quiet text in the header after the caption that names what the question is about, for example the project */
  context?: React.ReactNode;
  /** Shows the amber `Needs you` badge in the header instead of the `Question` caption while the question is open */
  needsAttention?: boolean;
  /** Shows a `Later` button in the header while the question is open; the host hides or snoozes the card */
  onLater?: () => void;
  /** Overrides of the default English labels */
  labels?: Partial<QuestionToolLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

const RESIZE_FALLBACK_MS = 460;

type FocusTarget = 'prompt' | 'review' | 'summary' | null;

function useHeightTransition(view: string) {
  const ref = useRef<HTMLDivElement>(null);
  const settledHeight = useRef<number | null>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof ResizeObserver === 'undefined') {
      return undefined;
    }
    const observer = new ResizeObserver(() => {
      if (!node.hasAttribute('data-resizing')) {
        settledHeight.current = node.offsetHeight;
      }
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useIsomorphicEffect(() => {
    const node = ref.current;
    if (!node) {
      return undefined;
    }
    const from = settledHeight.current;
    const to = node.offsetHeight;
    settledHeight.current = to;
    if (from === null || from === to || to === 0 || reduceMotion) {
      return undefined;
    }
    const finish = () => {
      node.style.height = '';
      node.removeAttribute('data-resizing');
    };
    node.style.height = `${from}px`;
    node.setAttribute('data-resizing', '');
    node.getBoundingClientRect();
    node.style.height = `${to}px`;
    const timer = window.setTimeout(finish, RESIZE_FALLBACK_MS);
    const handleEnd = (event: TransitionEvent) => {
      if (event.target === node && event.propertyName === 'height') {
        finish();
      }
    };
    node.addEventListener('transitionend', handleEnd);
    return () => {
      window.clearTimeout(timer);
      node.removeEventListener('transitionend', handleEnd);
      finish();
    };
  }, [view, reduceMotion]);

  return ref;
}

/** Tool card for the "ask user" tool: a header with question navigation and the active QuestionPrompt, collapsing into a summary once answered */
export function QuestionTool(props: QuestionToolProps) {
  return <QuestionToolCard key={props.part.toolCallId} {...props} />;
}

function QuestionToolCard({
  part,
  context,
  needsAttention = false,
  onLater,
  labels: labelsProp,
  className,
  style,
}: QuestionToolProps) {
  const labels = { ...DEFAULT_QUESTION_TOOL_LABELS, ...labelsProp };
  const [localIndex, setLocalIndex] = useState(part.input?.questionIndex ?? 1);
  const questions: QuestionConfig[] = part.input?.questions ?? [];
  const totalQuestions = part.input?.totalQuestions ?? questions.length;
  const isControlled = typeof part.input?.questionIndex === 'number';
  const questionIndex = isControlled ? (part.input?.questionIndex ?? 1) : localIndex;
  const clampedIndex = Math.max(1, Math.min(questionIndex, totalQuestions));
  const question = questions[clampedIndex - 1];
  const [localAnswers, setLocalAnswers] = useState<Record<number, QuestionAnswer>>({});
  const [reviewing, setReviewing] = useState(false);
  const [reviewConfirmed, setReviewConfirmed] = useState(false);
  const [focusTarget, setFocusTarget] = useState<FocusTarget>(null);
  const [announcement, setAnnouncement] = useState('');
  const reviewTitleRef = useRef<HTMLParagraphElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const withReview = !!part.input?.review;
  const showProgress = part.input?.showProgress ?? withReview;

  const outputAnswer = part.output?.answer;
  const outputAnswers = part.output?.answers;
  const answeredCount = Object.keys(localAnswers).length;
  const allAnswered = totalQuestions > 0 && answeredCount >= totalQuestions;
  const isComplete =
    !!outputAnswer || !!outputAnswers || (withReview ? reviewConfirmed : allAnswered);
  const showNavigation = totalQuestions > 1 && !isComplete;
  const canGoPrev = clampedIndex > 1;
  const canGoNext = clampedIndex < totalQuestions;
  const view = isComplete ? 'summary' : reviewing ? 'review' : `question-${clampedIndex}`;
  const viewportRef = useHeightTransition(view);

  const { pending: pendingLabel, skipped, answered } = labels;
  const summaryRows = useMemo(() => {
    if (!isComplete) {
      return [];
    }
    const answerLabels = { skipped, answered };
    const recorded = outputAnswers ?? (answeredCount > 0 ? localAnswers : undefined);
    if (recorded && totalQuestions > 1) {
      return Array.from({ length: totalQuestions }, (_, idx) => {
        const answer = recorded[idx + 1];
        return {
          index: idx + 1,
          title: questions[idx]?.title,
          text: answer
            ? formatQuestionAnswer(answer, questions[idx]?.options ?? [], answerLabels)
            : pendingLabel,
        };
      });
    }
    const single = outputAnswer ?? recorded?.[1] ?? localAnswers[clampedIndex];
    const allOptions = questions.flatMap((item) => item.options ?? []);
    return [
      {
        index: 1,
        title: totalQuestions === 1 ? questions[0]?.title : undefined,
        text: single ? formatQuestionAnswer(single, allOptions, answerLabels) : pendingLabel,
      },
    ];
  }, [
    isComplete,
    outputAnswer,
    outputAnswers,
    localAnswers,
    answeredCount,
    clampedIndex,
    questions,
    totalQuestions,
    pendingLabel,
    skipped,
    answered,
  ]);

  useEffect(() => {
    if (focusTarget === 'review' && reviewing) {
      reviewTitleRef.current?.focus();
    }
    if (focusTarget === 'summary' && isComplete) {
      summaryRef.current?.focus();
    }
  }, [focusTarget, reviewing, isComplete]);

  if (!question) {
    return null;
  }

  const goPrev = () => {
    if (!canGoPrev) {
      return;
    }
    part.input?.onPreviousQuestion?.();
    if (!isControlled) {
      setLocalIndex((prev) => Math.max(1, prev - 1));
    }
  };

  const goTo = (index: number) => {
    setReviewing(false);
    if (!isControlled) {
      setLocalIndex(index);
    }
  };

  const goNext = () => {
    if (!canGoNext) {
      return;
    }
    part.input?.onNextQuestion?.();
    if (!isControlled) {
      setLocalIndex((prev) => Math.min(totalQuestions, prev + 1));
    }
  };

  const showIndex = summaryRows.length > 1;

  return (
    <Box
      className={cx(classes.root, className)}
      style={style}
      data-complete={isComplete || undefined}
    >
      <QuestionHeader
        index={clampedIndex}
        total={totalQuestions}
        showNavigation={showNavigation}
        context={context}
        attention={needsAttention && !isComplete}
        onLater={isComplete ? undefined : onLater}
        onPrevious={() => {
          setFocusTarget(null);
          goPrev();
        }}
        onNext={() => {
          setFocusTarget(null);
          goNext();
        }}
        labels={labels.header}
      />

      <VisuallyHidden role="status" aria-live="polite">
        {announcement}
      </VisuallyHidden>

      <div ref={viewportRef} className={classes.viewport}>
        {!isComplete && showProgress && totalQuestions > 1 && (
          <Group
            gap={4}
            px={12}
            pt={6}
            wrap="wrap"
            role="navigation"
            aria-label={part.input?.stepsLabel ?? labels.steps}
            className={classes.steps}
          >
            {Array.from({ length: totalQuestions }, (_, idx) => {
              const index = idx + 1;
              const isAnswered = !!localAnswers[index];
              const current = !reviewing && index === clampedIndex;
              return (
                <Button
                  key={index}
                  size="compact-xs"
                  radius="xl"
                  variant={current ? 'light' : 'subtle'}
                  color="gray"
                  className={classes.step}
                  leftSection={isAnswered ? <IconCheck size={12} aria-hidden /> : undefined}
                  aria-current={current ? 'step' : undefined}
                  aria-label={labels.step(index, isAnswered)}
                  data-answered={isAnswered || undefined}
                  disabled={isControlled || (!isAnswered && !current)}
                  onClick={() => {
                    setFocusTarget(null);
                    goTo(index);
                  }}
                >
                  {index}
                </Button>
              );
            })}
          </Group>
        )}

        {isComplete ? (
          <div
            ref={summaryRef}
            role="group"
            aria-label={labels.summary}
            tabIndex={-1}
            className={classes.summary}
          >
            {summaryRows.map((row, idx) => (
              <React.Fragment key={row.index}>
                {idx > 0 && (
                  <span className={classes.summarySeparator} aria-hidden>
                    {' • '}
                  </span>
                )}
                <span className={classes.summaryRow}>
                  {showIndex && <span className={classes.summaryIndex}>{row.index}: </span>}
                  {row.title && <span className={classes.summaryQuestion}>{row.title}</span>}
                  <span className={classes.summaryAnswer}>{row.text}</span>
                </span>
              </React.Fragment>
            ))}
          </div>
        ) : reviewing ? (
          <Stack gap={10} p={12} className={classes.review}>
            <Text
              ref={reviewTitleRef}
              size="sm"
              fw={500}
              tabIndex={-1}
              role="heading"
              aria-level={3}
              className={classes.reviewTitle}
            >
              {part.input?.reviewTitle ?? labels.reviewTitle}
            </Text>
            {questions.slice(0, totalQuestions).map((item, idx) => {
              const answer = localAnswers[idx + 1];
              return (
                <Group key={idx} gap={10} wrap="nowrap" align="flex-start" justify="space-between">
                  <Stack gap={0} miw={0} flex={1}>
                    <Text size="xs" className={classes.reviewQuestion}>
                      {idx + 1}. {item.title}
                    </Text>
                    <Text size="sm">
                      {answer
                        ? formatQuestionAnswer(answer, item.options ?? [], labels)
                        : labels.pending}
                    </Text>
                  </Stack>
                  {!isControlled && (
                    <Button
                      size="compact-xs"
                      variant="subtle"
                      color="gray"
                      className={classes.reviewEdit}
                      onClick={() => {
                        setFocusTarget('prompt');
                        goTo(idx + 1);
                      }}
                    >
                      {part.input?.reviewEditLabel ?? labels.reviewEdit}
                    </Button>
                  )}
                </Group>
              );
            })}
            <Group justify="flex-end">
              <Button
                size="compact-sm"
                disabled={!allAnswered}
                onClick={() => {
                  setReviewConfirmed(true);
                  setReviewing(false);
                  setFocusTarget('summary');
                  setAnnouncement('');
                  part.input?.onSubmitAnswers?.(localAnswers);
                }}
              >
                {part.input?.reviewSubmitLabel ?? labels.reviewSubmit}
              </Button>
            </Group>
          </Stack>
        ) : (
          <QuestionPrompt
            key={`${clampedIndex}-${question.title}`}
            questions={questions}
            questionIndex={clampedIndex}
            totalQuestions={totalQuestions}
            initialAnswer={localAnswers[clampedIndex]}
            autoFocus={focusTarget === 'prompt'}
            nextLabel={part.input?.nextLabel}
            skipLabel={part.input?.skipLabel}
            allowSkip={part.input?.allowSkip}
            labels={labels.prompt}
            submitLabel={
              withReview
                ? (part.input?.nextLabel ??
                  labels.prompt.next ??
                  DEFAULT_QUESTION_PROMPT_LABELS.next)
                : part.input?.submitLabel
            }
            onSubmit={(nextAnswer) => {
              const nextAnswers = { ...localAnswers, [clampedIndex]: nextAnswer };
              setLocalAnswers(nextAnswers);
              part.input?.onSubmitAnswer?.(nextAnswer);
              const firstUnanswered = Array.from(
                { length: totalQuestions },
                (_, idx) => idx + 1
              ).find((index) => !nextAnswers[index]);
              const finished = firstUnanswered === undefined;
              setAnnouncement(
                finished && !withReview
                  ? ''
                  : labels.announceAnswer(
                      formatQuestionAnswer(nextAnswer, question.options ?? [], labels)
                    )
              );
              if (finished) {
                setFocusTarget(withReview ? 'review' : 'summary');
                if (withReview) {
                  setReviewing(true);
                }
              } else if (clampedIndex < totalQuestions) {
                setFocusTarget('prompt');
                goNext();
              } else {
                setFocusTarget('prompt');
                goTo(firstUnanswered);
              }
            }}
          />
        )}
      </div>
    </Box>
  );
}

QuestionTool.displayName = 'QuestionTool';
