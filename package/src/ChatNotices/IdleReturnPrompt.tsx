import React, { memo } from 'react';
import { fillTemplate } from '../utils/fill-template';
import { formatTokens } from '../utils/format-tokens';
import { formatAwayDuration, type AwayDurationUnits } from './chat-notices';
import { NoticeBar, type NoticeBarAction } from './NoticeBar';

export interface IdleReturnPromptLabels {
  /** `{duration}` is replaced, for example `3h` */
  title: string;
  /** Shown when `tokens` is a positive number, `{tokens}` is replaced, for example `180k` */
  message: string;
  /** Shown when `tokens` is not set, zero or not a number */
  messageWithoutTokens: string;
  /** Main button, always shown, `Continue` by default */
  continue: string;
  /** Button shown when `onNewChat` is set, `New chat with this message` by default */
  newChat: string;
  /** Quiet button shown when `onDontAskAgain` is set, `Stop asking` by default */
  dontAskAgain: string;
  /** Accessible label of the close button, shown when `onDismiss` is set */
  close: string;
  /** Suffixes of the `{duration}` in `title`, `{ minutes: 'm', hours: 'h', days: 'd' }` by default */
  awayUnits: Partial<AwayDurationUnits>;
}

export interface IdleReturnPromptProps {
  /** How long the user was away, in milliseconds; shown rounded down to minutes, hours or days */
  awayMs: number;
  /** Size of the conversation in tokens; left out of the message when not set, zero or not a finite number */
  tokens?: number;
  /** Keeps working in this conversation; return a promise to show the button as busy until it settles */
  onContinue: () => void | Promise<unknown>;
  /** Starts a new chat carrying over the drafted message, the button is rendered only when set; a returned promise keeps it busy */
  onNewChat?: () => void | Promise<unknown>;
  /** Turns the prompt off, the button is rendered only when set; a returned promise keeps it busy */
  onDontAskAgain?: () => void | Promise<unknown>;
  /** Hides the prompt without a choice: renders a close button and closes on Escape inside the prompt */
  onDismiss?: () => void;
  /** Overrides of the default English labels */
  labels?: Partial<IdleReturnPromptLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

export const DEFAULT_IDLE_RETURN_PROMPT_LABELS: IdleReturnPromptLabels = {
  title: 'Welcome back, {duration} since your last message.',
  message: 'This chat already holds {tokens} tokens. Keep going here or start fresh?',
  messageWithoutTokens: 'Keep going here or start fresh?',
  continue: 'Continue',
  newChat: 'New chat with this message',
  dontAskAgain: 'Stop asking',
  close: 'Dismiss',
  awayUnits: {},
};

function hasTokenCount(tokens: number | undefined): tokens is number {
  return tokens !== undefined && Number.isFinite(tokens) && tokens > 0;
}

/** Asks a returning user whether to keep a long conversation or start fresh */
export const IdleReturnPrompt = memo(function IdleReturnPrompt({
  awayMs,
  tokens,
  onContinue,
  onNewChat,
  onDontAskAgain,
  onDismiss,
  labels: labelsProp,
  className,
  style,
}: IdleReturnPromptProps) {
  const labels = { ...DEFAULT_IDLE_RETURN_PROMPT_LABELS, ...labelsProp };
  const message = hasTokenCount(tokens)
    ? fillTemplate(labels.message, { tokens: formatTokens(tokens) })
    : labels.messageWithoutTokens;

  const actions: NoticeBarAction[] = [
    { label: labels.continue, onClick: onContinue, kind: 'primary' },
  ];
  if (onNewChat) {
    actions.push({ label: labels.newChat, onClick: onNewChat });
  }
  if (onDontAskAgain) {
    actions.push({ label: labels.dontAskAgain, onClick: onDontAskAgain, kind: 'muted' });
  }

  return (
    <NoticeBar
      title={fillTemplate(labels.title, { duration: formatAwayDuration(awayMs, labels.awayUnits) })}
      description={message}
      actions={actions}
      onClose={onDismiss}
      labels={{ close: labels.close }}
      className={className}
      style={style}
    />
  );
});

IdleReturnPrompt.displayName = 'IdleReturnPrompt';
