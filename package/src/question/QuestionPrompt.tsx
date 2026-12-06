import React, { useEffect, useRef, useState } from 'react';
import { Badge, Box, Checkbox, Radio, Textarea, TextInput, UnstyledButton } from '@mantine/core';
import { useElementSize, useId, useMergedRef } from '@mantine/hooks';
import { Markdown } from '../Markdown/Markdown';
import { cx } from '../utils/cx';
import {
  QUESTION_CUSTOM_ID,
  buildQuestionAnswer,
  canSubmitQuestion,
  getInitialQuestionDraft,
  getPreviewOption,
  toPreviewMarkdown,
} from './question-answer';
import classes from './QuestionPrompt.module.css';

export type QuestionOptionPreview = {
  /** `markdown` renders the content as Markdown, `code` as a code block */
  kind: 'markdown' | 'code';
  /** Markdown or source code to show */
  content: string;
  /** Code block language for `code` previews */
  language?: string;
};

export type QuestionOption = {
  /** Stable id, returned in `QuestionAnswer.selectedIds` */
  id: string;
  /** Text of the option */
  label: string;
  /** Quiet second line under the label */
  description?: string;
  /** Marks the option the agent suggests with a `Recommended` chip */
  recommended?: boolean;
  /** Shown beside the options when the prompt is wide and under the chosen option when narrow */
  preview?: QuestionOptionPreview;
  /** Picture of the option in the `tiles` layout: an image address */
  image?: string;
  /** Text alternative of `image`, empty by default because the label already names the option */
  imageAlt?: string;
  /** Picture of the option in the `tiles` layout drawn by the host; wins over `image` */
  media?: React.ReactNode;
};

export type QuestionConfig = {
  /** `single` takes one option, `multi` several, `text` a free answer without options */
  kind: 'single' | 'multi' | 'text';
  /** The question itself */
  title: string;
  /** Second line under the question, for the context the person needs to answer */
  description?: string;
  /** Choices of a `single` or `multi` question; the first 26 get the letters A–Z as shortcuts */
  options?: QuestionOption[];
  /**
   * Shape of the options: `button` keeps the lettered rows, `checkbox` draws the familiar boxes —
   * squares for `multi`, circles for `single`. `button` by default.
   */
  control?: 'button' | 'checkbox';
  /**
   * `list` keeps one option per row; `tiles` lays the options out as picture tiles in a grid
   * (`image` or `media` of each option) with the free-text option under it. `list` by default.
   */
  layout?: 'list' | 'tiles';
  /** Shortcut keys of the options: `letters` A–Z or `numbers` 1–9; `numbers` by default for `tiles`, `letters` otherwise */
  optionKeys?: 'letters' | 'numbers';
  /** A `single` question sends its answer as soon as an option is picked; the primary button is hidden */
  submitOnSelect?: boolean;
  /** Adds a free-text option after the predefined ones */
  allowCustom?: boolean;
  /** Accessible name of the free-text option, `labels.customAnswer` by default */
  customLabel?: string;
  /** Placeholder of the free-text option, `labels.answerPlaceholder` by default */
  customPlaceholder?: string;
  /** Fewest options a `multi` answer needs, `1` by default */
  minSelections?: number;
  /** Most options a `multi` answer may have; Send stays off above it */
  maxSelections?: number;
  /** Placeholder for the `text` kind */
  placeholder?: string;
  /** Adds an optional notes field whose value is sent as `QuestionAnswer.notes` */
  allowNotes?: boolean;
  /** Notes field placeholder, `Add a note (optional)` by default */
  notesPlaceholder?: string;
};

export type QuestionAnswer = {
  /** Kind of the question answered, or `skip` when it was skipped */
  kind: 'single' | 'multi' | 'text' | 'skip';
  /** Ids of the chosen options, for `single` and `multi` */
  selectedIds?: string[];
  /** The typed answer of a `text` question, or the free-text option of a choice */
  text?: string;
  /** Free-form note added to the answer when the question allows notes */
  notes?: string;
};

const LETTER_COUNT = 26;

const NUMBER_KEY_COUNT = 9;

export function optionBadge(idx: number, keys: 'letters' | 'numbers' = 'letters') {
  if (keys === 'numbers') {
    return String(idx + 1);
  }
  return idx < LETTER_COUNT ? String.fromCharCode(65 + idx) : String(idx + 1);
}

export function optionIndexFromKey(key: string, keys: 'letters' | 'numbers'): number {
  if (keys === 'numbers') {
    return /^[1-9]$/.test(key) ? Number(key) - 1 : -1;
  }
  return /^[a-z]$/i.test(key) ? key.toUpperCase().charCodeAt(0) - 65 : -1;
}

function hasShortcut(idx: number, keys: 'letters' | 'numbers') {
  return idx < (keys === 'numbers' ? NUMBER_KEY_COUNT : LETTER_COUNT);
}

const WIDE_PREVIEW_WIDTH = 640;
const NARROW_WIDTH = 280;

export interface QuestionPromptLabels {
  /** Primary action on the last question, `Send` by default */
  submit: string;
  /** Primary action while questions are left, `Next` by default */
  next: string;
  /** Skip button, `Skip` by default */
  skip: string;
  /** Button that walks back through the questions, `Previous` by default */
  previous: string;
  /** Button that walks forward through the questions, `Next` by default */
  nextQuestion: string;
  /** Placeholder of the free-text answer and of the custom option, `Type your answer` by default */
  answerPlaceholder: string;
  /** Placeholder and accessible label of the notes field, `Add a note (optional)` by default */
  notesPlaceholder: string;
  /** Chip of an option with `recommended`, `Recommended` by default */
  recommended: string;
  /** Accessible name of the free-text option, `Your own answer` by default */
  customAnswer: string;
}

export const DEFAULT_QUESTION_PROMPT_LABELS: QuestionPromptLabels = {
  submit: 'Send',
  next: 'Next',
  skip: 'Skip',
  previous: 'Previous',
  nextQuestion: 'Next',
  answerPlaceholder: 'Type your answer',
  notesPlaceholder: 'Add a note (optional)',
  recommended: 'Recommended',
  customAnswer: 'Your own answer',
};

export interface QuestionPromptProps {
  /** Questions of the session; only the one at `questionIndex` is shown */
  questions: QuestionConfig[];
  /** 1-based index of the active question, `1` by default */
  questionIndex?: number;
  /** Number of questions in the session; decides Next or Submit and the navigation, `questions.length` by default */
  totalQuestions?: number;
  /** Shows the Previous button when there is more than one question; the host moves `questionIndex` back */
  onPreviousQuestion?: () => void;
  /** Shows the Next button when there is more than one question; the host moves `questionIndex` forward without answering */
  onNextQuestion?: () => void;
  /**
   * Answer used to pre-fill the form when revisiting a question.
   * Read only on mount: hosts remount the prompt (via `key`) when the active question changes.
   */
  initialAnswer?: QuestionAnswer;
  /** Label for the primary action on the LAST question, `labels.submit` by default */
  submitLabel?: string;
  /**
   * Label for the primary action when there are more questions ahead, `labels.next` by default.
   * The host (for example QuestionTool) is expected to advance to the next question after `onSubmit` fires.
   */
  nextLabel?: string;
  /** `labels.skip` by default */
  skipLabel?: string;
  /** Whether the skip button is shown, `true` by default */
  allowSkip?: boolean;
  /** Overrides of the default English labels */
  labels?: Partial<QuestionPromptLabels>;
  /** Called with the answer of the active question */
  onSubmit: (answer: QuestionAnswer) => void;
  /**
   * Called when the skip button is pressed. When provided, `onSubmit` is NOT called for the skip.
   * When omitted, skipping is reported as `onSubmit({ kind: 'skip' })`.
   */
  onSkip?: () => void;
  /**
   * Moves focus to the chosen option, or to the first answer control, when the prompt mounts.
   * Set it for the question that replaces an answered one, so focus does not fall back to the page.
   */
  autoFocus?: boolean;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

/**
 * Single question form: lettered options for single/multi choice, optional custom answer, or a free-text area.
 * Inside the lettered options the letter keys pick an option, the arrow keys, Home and End move focus,
 * and Enter in the custom answer sends it.
 */
export function QuestionPrompt({
  questions,
  questionIndex = 1,
  totalQuestions,
  onPreviousQuestion,
  onNextQuestion,
  submitLabel,
  nextLabel,
  skipLabel,
  allowSkip = true,
  initialAnswer,
  onSubmit,
  onSkip,
  autoFocus = false,
  labels: labelsProp,
  className,
  style,
}: QuestionPromptProps) {
  const labels = { ...DEFAULT_QUESTION_PROMPT_LABELS, ...labelsProp };
  const resolvedTotal = totalQuestions ?? questions.length;
  const clampedIndex = Math.max(1, Math.min(questionIndex, resolvedTotal));
  const activeQuestion = questions[clampedIndex - 1];
  const [initialState] = useState(() => getInitialQuestionDraft(initialAnswer, activeQuestion));
  const [selectedIds, setSelectedIds] = useState(initialState.selectedIds);
  const [customText, setCustomText] = useState(initialState.customText);
  const [textValue, setTextValue] = useState(initialState.textValue);
  const [notes, setNotes] = useState(initialState.notes);
  const [activeOptionId, setActiveOptionId] = useState<string | null>(null);
  const { ref: sizeRef, width } = useElementSize();
  const rootRef = useRef<HTMLDivElement>(null);
  const optionsRef = useRef<HTMLDivElement>(null);
  const ref = useMergedRef(sizeRef, rootRef);
  const titleId = useId();
  const customEnabled = activeQuestion?.allowCustom ?? false;
  const asBoxes = activeQuestion?.control === 'checkbox';
  const asTiles = !asBoxes && activeQuestion?.layout === 'tiles';
  const keys = activeQuestion?.optionKeys ?? (asTiles ? 'numbers' : 'letters');
  const submitOnSelect = activeQuestion?.kind === 'single' && !!activeQuestion.submitOnSelect;
  const showNav = resolvedTotal > 1 && (!!onPreviousQuestion || !!onNextQuestion);
  const canGoPrev = clampedIndex > 1;
  const canGoNext = clampedIndex < resolvedTotal;
  const isLastQuestion = clampedIndex >= resolvedTotal;
  const primaryLabel = isLastQuestion ? (submitLabel ?? labels.submit) : (nextLabel ?? labels.next);

  const draft = { selectedIds, customText, textValue, notes };
  const canSubmit = activeQuestion ? canSubmitQuestion(activeQuestion, draft) : false;

  const toggleMulti = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSingleSelect = (id: string) => {
    setSelectedIds([id]);
  };

  const handleCustomTextChange = (nextValue: string) => {
    setCustomText(nextValue);
    if (!activeQuestion) {
      return;
    }
    if (activeQuestion.kind === 'single') {
      setSelectedIds(nextValue.trim().length > 0 ? [QUESTION_CUSTOM_ID] : []);
      return;
    }
    setSelectedIds((prev) => {
      const hasCustom = prev.includes(QUESTION_CUSTOM_ID);
      if (nextValue.trim().length > 0 && !hasCustom) {
        return [...prev, QUESTION_CUSTOM_ID];
      }
      if (nextValue.trim().length === 0 && hasCustom) {
        return prev.filter((id) => id !== QUESTION_CUSTOM_ID);
      }
      return prev;
    });
  };

  const handleSubmit = () => {
    if (!canSubmit || !activeQuestion) {
      return;
    }
    onSubmit(buildQuestionAnswer(activeQuestion, draft));
  };

  useEffect(() => {
    if (!autoFocus) {
      return;
    }
    const root = rootRef.current;
    const target =
      root?.querySelector<HTMLElement>('[aria-pressed="true"], input:checked') ??
      root?.querySelector<HTMLElement>('button, input, textarea');
    target?.focus();
  }, [autoFocus]);

  const handleSkip = () => {
    if (onSkip) {
      onSkip();
      return;
    }
    onSubmit({ kind: 'skip' });
  };

  if (!activeQuestion) {
    return null;
  }

  const options = activeQuestion.options ?? [];
  const showSubmit = !submitOnSelect || selectedIds.includes(QUESTION_CUSTOM_ID);

  const pickOption = (option: QuestionOption) => {
    if (activeQuestion.kind === 'single') {
      handleSingleSelect(option.id);
      if (customEnabled) {
        setCustomText('');
      }
      if (submitOnSelect) {
        onSubmit(
          buildQuestionAnswer(activeQuestion, {
            ...draft,
            selectedIds: [option.id],
            customText: '',
          })
        );
      }
    } else {
      toggleMulti(option.id);
    }
  };

  const handleOptionsKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (asBoxes || event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }
    const target = event.target as HTMLElement;
    const typing = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA';
    const stops = Array.from(
      optionsRef.current?.querySelectorAll<HTMLElement>('[data-question-stop]') ?? []
    );
    const current = stops.indexOf(target);
    const moveTo = (index: number) => {
      event.preventDefault();
      stops[Math.max(0, Math.min(stops.length - 1, index))]?.focus();
    };
    if (event.key === 'ArrowDown' || (asTiles && !typing && event.key === 'ArrowRight')) {
      moveTo(current + 1);
      return;
    }
    if (event.key === 'ArrowUp' || (asTiles && !typing && event.key === 'ArrowLeft')) {
      moveTo(current - 1);
      return;
    }
    if (typing) {
      return;
    }
    if (event.key === 'Home') {
      moveTo(0);
      return;
    }
    if (event.key === 'End') {
      moveTo(stops.length - 1);
      return;
    }
    const index = optionIndexFromKey(event.key, keys);
    if (index < 0) {
      return;
    }
    if (index >= 0 && index < options.length) {
      pickOption(options[index]);
      moveTo(index);
    } else if (customEnabled && index === options.length) {
      moveTo(index);
    }
  };

  const submitOnEnter = (event: React.KeyboardEvent<HTMLElement>, withModifier: boolean) => {
    if (event.key !== 'Enter' || event.nativeEvent.isComposing) {
      return;
    }
    if (withModifier && !event.metaKey && !event.ctrlKey) {
      return;
    }
    event.preventDefault();
    handleSubmit();
  };
  const previewOption =
    activeQuestion.kind !== 'text'
      ? getPreviewOption(options, selectedIds, activeOptionId)
      : undefined;
  const isWide = width >= WIDE_PREVIEW_WIDTH;
  const renderPreview = (className: string) =>
    width > 0 && previewOption?.preview ? (
      <div
        className={className}
        data-preview={previewOption.id}
        data-kind={previewOption.preview.kind}
      >
        <Markdown content={toPreviewMarkdown(previewOption.preview)} />
      </div>
    ) : null;

  return (
    <Box ref={ref} className={cx(classes.root, className)} style={style}>
      <div className={classes.content}>
        <div className={classes.header}>
          <div className={classes.title}>
            <span className={classes.indexBadge}>{clampedIndex}</span>
            <span id={titleId} role="heading" aria-level={3} className={classes.titleText}>
              {activeQuestion.title}
            </span>
          </div>
          {activeQuestion.description && (
            <div className={classes.description}>{activeQuestion.description}</div>
          )}
        </div>

        {activeQuestion.kind !== 'text' && options.length > 0 && (
          <div
            className={classes.choice}
            data-wide-preview={(isWide && !!previewOption) || undefined}
            data-narrow={(width > 0 && width < NARROW_WIDTH) || undefined}
          >
            <div
              ref={optionsRef}
              role="group"
              aria-labelledby={titleId}
              className={classes.options}
              data-layout={asTiles ? 'tiles' : undefined}
              style={
                asTiles
                  ? ({ '--question-tiles-count': options.length } as React.CSSProperties)
                  : undefined
              }
              onKeyDown={handleOptionsKeyDown}
            >
              {options.map((option, idx) => {
                const checked = selectedIds.includes(option.id);
                const pick = () => pickOption(option);
                const hover = option.preview ? () => setActiveOptionId(option.id) : undefined;
                const label = (
                  <span className={classes.optionLabel}>
                    <span className={classes.optionTitle}>{option.label}</span>
                    {option.description && (
                      <span className={classes.optionDescription}> {option.description}</span>
                    )}
                  </span>
                );
                const recommended = option.recommended ? (
                  <Badge size="xs" className={classes.recommended}>
                    {labels.recommended}
                  </Badge>
                ) : null;
                const inlinePreview =
                  !asTiles &&
                  !isWide &&
                  previewOption?.id === option.id &&
                  (checked || activeOptionId === option.id) &&
                  renderPreview(classes.inlinePreview);
                if (asBoxes) {
                  const Control = activeQuestion.kind === 'single' ? Radio : Checkbox;
                  return (
                    <React.Fragment key={option.id}>
                      <Control
                        size="sm"
                        checked={checked}
                        onChange={pick}
                        onMouseEnter={hover}
                        onFocus={hover}
                        className={classes.box}
                        classNames={{ label: classes.boxLabel }}
                        label={
                          <>
                            {label}
                            {recommended}
                          </>
                        }
                      />
                      {inlinePreview}
                    </React.Fragment>
                  );
                }
                const keyBadge = (
                  <span className={classes.badge} data-checked={checked || undefined}>
                    {optionBadge(idx, keys)}
                  </span>
                );
                if (asTiles) {
                  return (
                    <UnstyledButton
                      key={option.id}
                      onClick={pick}
                      className={classes.tile}
                      data-question-stop
                      data-checked={checked || undefined}
                      data-recommended={option.recommended || undefined}
                      aria-pressed={checked}
                      aria-keyshortcuts={
                        hasShortcut(idx, keys) ? optionBadge(idx, keys) : undefined
                      }
                    >
                      <span className={classes.tileMedia}>
                        {option.media ??
                          (option.image ? (
                            <img src={option.image} alt={option.imageAlt ?? ''} loading="lazy" />
                          ) : null)}
                        {recommended}
                      </span>
                      <span className={classes.tileFooter}>
                        {keyBadge}
                        {label}
                      </span>
                    </UnstyledButton>
                  );
                }
                return (
                  <React.Fragment key={option.id}>
                    <UnstyledButton
                      onMouseEnter={hover}
                      onFocus={hover}
                      onClick={pick}
                      className={classes.option}
                      data-question-stop
                      data-checked={checked || undefined}
                      data-recommended={option.recommended || undefined}
                      aria-pressed={checked}
                      aria-keyshortcuts={
                        hasShortcut(idx, keys) ? optionBadge(idx, keys) : undefined
                      }
                    >
                      {keyBadge}
                      {label}
                      {recommended}
                    </UnstyledButton>
                    {inlinePreview}
                  </React.Fragment>
                );
              })}

              {customEnabled && (
                <div className={classes.custom}>
                  <span
                    className={classes.badge}
                    data-checked={selectedIds.includes(QUESTION_CUSTOM_ID) || undefined}
                    aria-hidden
                  >
                    {optionBadge(options.length, keys)}
                  </span>
                  <TextInput
                    variant="unstyled"
                    value={customText}
                    onChange={(event) => handleCustomTextChange(event.currentTarget.value)}
                    onKeyDown={(event) => submitOnEnter(event, false)}
                    placeholder={activeQuestion.customPlaceholder ?? labels.answerPlaceholder}
                    aria-label={activeQuestion.customLabel ?? labels.customAnswer}
                    data-question-stop
                    classNames={{ root: classes.customInputRoot, input: classes.customInput }}
                  />
                </div>
              )}
            </div>
            {isWide && !asTiles && renderPreview(classes.sidePreview)}
          </div>
        )}

        {activeQuestion.kind === 'text' && (
          <Textarea
            variant="unstyled"
            value={textValue}
            onChange={(event) => setTextValue(event.currentTarget.value)}
            onKeyDown={(event) => submitOnEnter(event, true)}
            placeholder={activeQuestion.placeholder ?? labels.answerPlaceholder}
            aria-labelledby={titleId}
            rows={3}
            resize="vertical"
            classNames={{ root: classes.textareaRoot, input: classes.textarea }}
          />
        )}

        {activeQuestion.allowNotes && (
          <Textarea
            variant="unstyled"
            value={notes}
            onChange={(event) => setNotes(event.currentTarget.value)}
            onKeyDown={(event) => submitOnEnter(event, true)}
            placeholder={activeQuestion.notesPlaceholder ?? labels.notesPlaceholder}
            aria-label={activeQuestion.notesPlaceholder ?? labels.notesPlaceholder}
            autosize
            minRows={1}
            maxRows={4}
            classNames={{ root: classes.textareaRoot, input: classes.textarea }}
          />
        )}
      </div>

      {(showNav || allowSkip || showSubmit) && (
        <div className={classes.footer} data-nav={showNav || undefined}>
          {showNav && (
            <div className={classes.footerGroup}>
              {onPreviousQuestion && (
                <UnstyledButton
                  onClick={onPreviousQuestion}
                  disabled={!canGoPrev}
                  className={classes.navButton}
                >
                  {labels.previous}
                </UnstyledButton>
              )}
              {onNextQuestion && (
                <UnstyledButton
                  onClick={onNextQuestion}
                  disabled={!canGoNext}
                  className={classes.navButton}
                >
                  {labels.nextQuestion}
                </UnstyledButton>
              )}
            </div>
          )}
          <div className={cx(classes.footerGroup, classes.footerActions)}>
            {allowSkip && (
              <UnstyledButton onClick={handleSkip} className={classes.skipButton}>
                {skipLabel ?? labels.skip}
              </UnstyledButton>
            )}
            {showSubmit && (
              <UnstyledButton
                onClick={handleSubmit}
                disabled={!canSubmit}
                className={classes.submitButton}
              >
                {primaryLabel}
              </UnstyledButton>
            )}
          </div>
        </div>
      )}
    </Box>
  );
}

QuestionPrompt.displayName = 'QuestionPrompt';
