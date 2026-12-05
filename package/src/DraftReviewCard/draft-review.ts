import type { AgentUiStatus, StatusTone } from '../primitives/StatusBadge/status-meta';

/** Where the draft is: written and waiting, on its way, sent or thrown away */
export type DraftReviewPhase = 'draft' | 'sending' | 'sent' | 'discarded';

export interface DraftRecipient {
  /** Stable id, passed back through `recipientId` and the callbacks */
  id: string;
  /** Name shown on the recipient button and in the receipt, for example `Jonas Weber` */
  name: string;
  /** Address next to the name: an email, a channel, a handle */
  address?: string;
  /** Photo in the list of recipients; initials of `name` without one */
  avatarUrl?: string;
}

export interface DraftTone {
  /** Stable id, passed back through `toneId` and `onToneChange` */
  id: string;
  /** Short name on the tone switch, for example `Friendly` */
  label: string;
  /** Text of the draft in this tone; a function gets the picked recipient so the greeting follows it */
  body: string | ((recipient?: DraftRecipient) => string);
}

export interface DraftAttachment {
  /** File name, for example `Renewal-quote.pdf` */
  name: string;
  /** Size in bytes, kept in the send result */
  size?: number;
  /** Address of the file, kept in the send result */
  href?: string;
}

export interface DraftReviewLink {
  /** Text of the link added after the draft text */
  label: string;
  /** Address the link opens */
  href: string;
}

export interface DraftReviewBadge {
  /** Text of the tag next to the title, for example `Renews in 5 days` */
  label: string;
  /** Colour of the tag from the status tones, `neutral` by default */
  tone?: StatusTone;
}

/** What goes out when the draft is sent */
export interface DraftReviewResult {
  /** Final text, edits included */
  body: string;
  /** Picked recipient */
  recipient?: DraftRecipient;
  /** Picked tone, `undefined` once the text was edited by hand */
  toneId?: string;
  /** Attachment, `undefined` when it was removed */
  attachment?: DraftAttachment;
  /** Whether the text was edited by hand */
  edited: boolean;
}

export interface DraftReviewCardLabels {
  /** Accessible name of the card when there is no `title` */
  title: string;
  /** Word before the recipient */
  to: string;
  /** Name of the list of recipients */
  recipient: string;
  /** Name of the tone switch */
  tone: string;
  /** Button that turns the text into a field */
  edit: string;
  /** Name of the text field */
  bodyLabel: string;
  /** Button that removes the attachment */
  removeAttachment: (name: string) => string;
  /** Button that adds a removed attachment back */
  attach: (name: string) => string;
  /** Send button */
  send: string;
  /** Send button while the draft is being sent */
  sending: string;
  /** Discard button */
  discard: string;
  /** Button in the receipt that takes Send or Discard back */
  undo: string;
  /** Status in the footer while the draft waits */
  ready: string;
  /** Status in the footer after Send */
  sent: string;
  /** Status in the footer after Discard */
  discarded: string;
  /** Receipt after Send; the recipient name in it is shown bold */
  sentTo: (name?: string) => string;
  /** Receipt after Discard */
  discardedReceipt: string;
  /** Announced after Undo */
  restored: string;
  /** Words after the shortcut keys */
  sendShortcut: string;
  /** Shown instead of an empty text */
  empty: string;
  /** Error when `onSend`, `onDiscard` or `onUndo` reject without a message */
  actionError: string;
  /** Announced while the draft loads */
  loading: string;
}

export const DEFAULT_DRAFT_REVIEW_CARD_LABELS: DraftReviewCardLabels = {
  title: 'Draft for review',
  to: 'To',
  recipient: 'Recipient',
  tone: 'Tone',
  edit: 'Edit text',
  bodyLabel: 'Draft text',
  removeAttachment: (name) => `Remove ${name}`,
  attach: (name) => `Attach ${name}`,
  send: 'Send',
  sending: 'Sending',
  discard: 'Discard',
  undo: 'Undo',
  ready: 'Ready for review',
  sent: 'Sent',
  discarded: 'Discarded',
  sentTo: (name) => (name ? `Sent to ${name}` : 'Sent'),
  discardedReceipt: 'Draft discarded',
  restored: 'Draft restored',
  sendShortcut: 'to send',
  empty: 'The draft is empty',
  actionError: 'Could not update the draft',
  loading: 'Loading draft',
};

const TONE_STATUS: Record<StatusTone, AgentUiStatus> = {
  neutral: 'idle',
  info: 'running',
  success: 'success',
  warning: 'warning',
  danger: 'error',
};

export function getToneStatus(tone: StatusTone | undefined): AgentUiStatus {
  return TONE_STATUS[tone ?? 'neutral'] ?? 'idle';
}

export function findById<T extends { id: string }>(
  items: readonly T[] | undefined,
  id: string | null | undefined
): T | undefined {
  return id == null ? undefined : items?.find((item) => item.id === id);
}

export function resolveToneBody(tone: DraftTone | undefined, recipient?: DraftRecipient): string {
  if (!tone) {
    return '';
  }
  return typeof tone.body === 'function' ? tone.body(recipient) : tone.body;
}

export function isFolded(phase: DraftReviewPhase): boolean {
  return phase === 'sent' || phase === 'discarded';
}

export function splitName(text: string, name: string | undefined): [string, string, string] {
  const at = name ? text.indexOf(name) : -1;
  if (!name || at < 0) {
    return [text, '', ''];
  }
  return [text.slice(0, at), name, text.slice(at + name.length)];
}
