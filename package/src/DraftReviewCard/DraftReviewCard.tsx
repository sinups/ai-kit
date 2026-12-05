import React, { useEffect, useId, useRef, useState } from 'react';
import {
  ActionIcon,
  Anchor,
  Avatar,
  Button,
  Divider,
  Menu,
  Paper,
  rem,
  SegmentedControl,
  Skeleton,
  Textarea,
  UnstyledButton,
} from '@mantine/core';
import { useIsomorphicEffect, useReducedMotion, useUncontrolled } from '@mantine/hooks';
import {
  IconCheck,
  IconChevronDown,
  IconPaperclip,
  IconPencil,
  IconPlus,
  IconX,
} from '@tabler/icons-react';
import { ErrorMessage } from '../ErrorMessage/ErrorMessage';
import { usePendingActions } from '../hooks/use-pending-actions';
import { ShortcutHint } from '../primitives/ShortcutHint/ShortcutHint';
import { StatusBadge } from '../primitives/StatusBadge/StatusBadge';
import { VisuallyHiddenStatus } from '../primitives/VisuallyHiddenStatus/VisuallyHiddenStatus';
import { Spinner } from '../Spinner/Spinner';
import { cx } from '../utils/cx';
import {
  DEFAULT_DRAFT_REVIEW_CARD_LABELS,
  findById,
  getToneStatus,
  isFolded,
  resolveToneBody,
  splitName,
  type DraftAttachment,
  type DraftRecipient,
  type DraftReviewBadge,
  type DraftReviewCardLabels,
  type DraftReviewLink,
  type DraftReviewPhase,
  type DraftReviewResult,
  type DraftTone,
} from './draft-review';
import classes from './DraftReviewCard.module.css';

export interface DraftReviewCardProps {
  /** What the draft is about, for example a record number `SUB-1182`; names the card */
  title?: React.ReactNode;
  /** Line under the title, for example the account `Northwind Logistics` */
  subtitle?: React.ReactNode;
  /** Value on the right of the header, for example `$8,900` */
  value?: React.ReactNode;
  /** Tag next to the title, for example `{ label: 'Renews in 5 days', tone: 'warning' }` */
  badge?: DraftReviewBadge;
  /** People or places the draft can go to; the first is picked unless `defaultRecipientId` names another */
  recipients?: DraftRecipient[];
  /** Id of the picked recipient when controlled; pair it with `onRecipientChange` */
  recipientId?: string;
  /** Id of the picked recipient when uncontrolled, the first recipient by default */
  defaultRecipientId?: string;
  /** Called when another recipient is picked */
  onRecipientChange?: (id: string, recipient: DraftRecipient) => void;
  /** Variants of the text, for example Friendly, Short and Formal; picking one replaces the text */
  tones?: DraftTone[];
  /** Id of the picked tone when controlled, `null` once the text was edited by hand; pair it with `onToneChange` */
  toneId?: string | null;
  /** Id of the picked tone when uncontrolled, the first tone by default */
  defaultToneId?: string | null;
  /** Called when a tone is picked, with `null` when an edit by hand leaves every tone */
  onToneChange?: (id: string | null) => void;
  /** Text of the draft when controlled; pair it with `onBodyChange` */
  body?: string;
  /** Text of the draft when uncontrolled, the text of the picked tone by default */
  defaultBody?: string;
  /** Called when the text changes by an edit, a tone or a recipient the tone text follows */
  onBodyChange?: (body: string) => void;
  /** Link added after the text, outside the editable part */
  link?: DraftReviewLink;
  /** File that goes with the draft; it can be removed and added back */
  attachment?: DraftAttachment;
  /** Whether the attachment goes with the draft when controlled; pair it with `onAttachedChange` */
  attached?: boolean;
  /** Whether the attachment goes with the draft when uncontrolled, `true` by default */
  defaultAttached?: boolean;
  /** Called when the attachment is removed or added back */
  onAttachedChange?: (attached: boolean) => void;
  /** Who wrote the draft, shown in the footer, for example `Renewal agent` */
  author?: React.ReactNode;
  /** Phase when controlled; pair it with `onPhaseChange` */
  phase?: DraftReviewPhase;
  /** Phase when uncontrolled, `draft` by default */
  defaultPhase?: DraftReviewPhase;
  /** Called when the draft moves to another phase: `sending` when Send starts, then `sent`, or `draft` again when it fails; `discarded` after Discard and `draft` after Undo */
  onPhaseChange?: (phase: DraftReviewPhase) => void;
  /** Sends the draft; a returned promise keeps the card in `sending`, a rejection keeps the draft and shows the error */
  onSend?: (result: DraftReviewResult) => void | Promise<void>;
  /** Throws the draft away; a rejection keeps the draft and shows the error */
  onDiscard?: () => void | Promise<void>;
  /** Takes Send or Discard back from the receipt, with the phase being undone */
  onUndo?: (phase: 'sent' | 'discarded') => void | Promise<void>;
  /** Shows Undo in the receipt, `true` by default */
  withUndo?: boolean;
  /** Lets the text be edited in place, `true` by default */
  editable?: boolean;
  /** Sends with ⌘ Enter or Ctrl Enter anywhere in the card and shows the hint, `true` by default */
  withShortcut?: boolean;
  /** Shows placeholders while the agent writes the draft */
  loading?: boolean;
  /** Message shown instead of the text when the draft could not be written */
  error?: string;
  /** Adds Retry to `error` */
  onRetry?: () => void;
  /** Locks every control */
  disabled?: boolean;
  /** Draws the card surface, `true` by default; turn it off inside a host card */
  withCard?: boolean;
  /** Overrides of the default English labels */
  labels?: Partial<DraftReviewCardLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

type FocusTarget = 'receipt' | 'send' | null;

const FOLD_MS = 360;

/** Agent-written draft for review: context, recipient, tone, inline edit, attachment, Send and Discard with Undo */
export function DraftReviewCard({
  title,
  subtitle,
  value,
  badge,
  recipients = [],
  recipientId,
  defaultRecipientId,
  onRecipientChange,
  tones = [],
  toneId,
  defaultToneId,
  onToneChange,
  body,
  defaultBody,
  onBodyChange,
  link,
  attachment,
  attached,
  defaultAttached = true,
  onAttachedChange,
  author,
  phase,
  defaultPhase = 'draft',
  onPhaseChange,
  onSend,
  onDiscard,
  onUndo,
  withUndo = true,
  editable = true,
  withShortcut = true,
  loading = false,
  error,
  onRetry,
  disabled = false,
  withCard = true,
  labels: labelsProp,
  className,
  style,
}: DraftReviewCardProps) {
  const labels = { ...DEFAULT_DRAFT_REVIEW_CARD_LABELS, ...labelsProp };
  const baseId = useId();
  const titleId = `${baseId}-title`;
  const reduceMotion = useReducedMotion();

  const [pickedRecipientId, setRecipientId] = useUncontrolled<string | undefined>({
    value: recipientId,
    defaultValue: defaultRecipientId,
    finalValue: recipients[0]?.id,
  });
  const recipient = findById(recipients, pickedRecipientId) ?? recipients[0];

  const ownText = body !== undefined || defaultBody !== undefined;
  const initialToneId =
    defaultToneId !== undefined ? defaultToneId : ownText ? null : (tones[0]?.id ?? null);
  const [pickedToneId, setToneId] = useUncontrolled<string | null>({
    value: toneId,
    defaultValue: initialToneId,
    finalValue: null,
    onChange: onToneChange,
  });
  const tone = findById(tones, pickedToneId);

  const [text, setText] = useUncontrolled<string>({
    value: body,
    defaultValue: defaultBody ?? resolveToneBody(findById(tones, initialToneId), recipient),
    finalValue: '',
    onChange: onBodyChange,
  });

  const [isAttached, setAttached] = useUncontrolled<boolean>({
    value: attached,
    defaultValue: defaultAttached,
    finalValue: true,
    onChange: onAttachedChange,
  });

  const [currentPhase, setPhase] = useUncontrolled<DraftReviewPhase>({
    value: phase,
    defaultValue: defaultPhase,
    finalValue: 'draft',
    onChange: onPhaseChange,
  });

  const {
    isPending,
    tryRun,
    error: actionError,
    clearError,
  } = usePendingActions(labels.actionError);
  const sending = currentPhase === 'sending' || isPending('send');
  const busy = sending || isPending();
  const shownPhase: DraftReviewPhase = sending ? 'sending' : currentPhase;
  const folded = isFolded(shownPhase);

  const [editing, setEditing] = useState(false);
  const [edited, setEdited] = useState(false);
  const [swapKey, setSwapKey] = useState(0);
  const [announcement, setAnnouncement] = useState('');

  const rootRef = useRef<HTMLDivElement>(null);
  const recipientRef = useRef<HTMLButtonElement>(null);
  const [menuRoom, setMenuRoom] = useState(0);
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const editRef = useRef<HTMLButtonElement>(null);
  const sendRef = useRef<HTMLButtonElement>(null);
  const receiptRef = useRef<HTMLDivElement>(null);
  const undoRef = useRef<HTMLButtonElement>(null);
  const focusAfter = useRef<FocusTarget>(null);
  const lastHeight = useRef(0);
  const lastFolded = useRef(folded);

  useIsomorphicEffect(() => {
    if (lastFolded.current === folded) {
      return undefined;
    }
    lastFolded.current = folded;
    const outer = outerRef.current;
    const inner = innerRef.current;
    const from = lastHeight.current;
    if (!outer || !inner || reduceMotion || from === 0) {
      return undefined;
    }
    outer.style.height = `${from}px`;
    outer.getBoundingClientRect();
    outer.setAttribute('data-folding', '');
    outer.style.height = `${inner.offsetHeight}px`;
    const finish = () => {
      outer.style.height = '';
      outer.removeAttribute('data-folding');
    };
    const timer = window.setTimeout(finish, FOLD_MS);
    return () => {
      window.clearTimeout(timer);
      finish();
    };
  }, [folded, reduceMotion]);

  useIsomorphicEffect(() => {
    const outer = outerRef.current;
    if (outer && !outer.hasAttribute('data-folding')) {
      lastHeight.current = outer.offsetHeight;
    }
  });

  useEffect(() => {
    const target = focusAfter.current;
    if (!target) {
      return;
    }
    if (target === 'receipt' && folded) {
      focusAfter.current = null;
      (undoRef.current ?? receiptRef.current)?.focus();
    } else if (target === 'send' && !folded) {
      focusAfter.current = null;
      sendRef.current?.focus();
    }
  }, [folded]);

  const trimmed = text.trim();
  const shownAttachment = attachment && isAttached ? attachment : undefined;
  const ready = !loading && !error;
  const locked = disabled || busy;

  const pickRecipient = (id: string) => {
    const next = findById(recipients, id);
    if (!next || next.id === recipient?.id) {
      return;
    }
    setRecipientId(id);
    onRecipientChange?.(id, next);
    if (tone && !edited) {
      setText(resolveToneBody(tone, next));
    }
  };

  const pickTone = (id: string) => {
    const next = findById(tones, id);
    if (!next) {
      return;
    }
    setToneId(id);
    setEdited(false);
    setSwapKey((key) => key + 1);
    setText(resolveToneBody(next, recipient));
  };

  const editText = (next: string) => {
    setText(next);
    if (!edited) {
      setEdited(true);
    }
    if (pickedToneId !== null) {
      setToneId(null);
    }
  };

  const stopEditing = () => {
    setEditing(false);
    editRef.current?.focus();
  };

  const send = async () => {
    if (locked || folded || !ready || !trimmed || !onSend) {
      return;
    }
    clearError();
    setEditing(false);
    sendRef.current?.focus();
    const result: DraftReviewResult = {
      body: text,
      recipient,
      toneId: pickedToneId ?? undefined,
      attachment: shownAttachment,
      edited,
    };
    setPhase('sending');
    const ok = await tryRun('send', () => onSend(result), { exclusive: true });
    if (ok) {
      focusAfter.current = 'receipt';
      setAnnouncement(labels.sentTo(recipient?.name));
      setPhase('sent');
    } else {
      setPhase('draft');
    }
  };

  const discard = async () => {
    if (locked || folded) {
      return;
    }
    clearError();
    setEditing(false);
    const ok = await tryRun('discard', () => onDiscard?.(), { exclusive: true });
    if (ok) {
      focusAfter.current = 'receipt';
      setAnnouncement(labels.discardedReceipt);
      setPhase('discarded');
    }
  };

  const undo = async () => {
    if (!folded || busy || disabled) {
      return;
    }
    const undone = shownPhase as 'sent' | 'discarded';
    clearError();
    const ok = await tryRun('undo', () => onUndo?.(undone), { exclusive: true });
    if (ok) {
      focusAfter.current = 'send';
      setAnnouncement(labels.restored);
      setPhase('draft');
    }
  };

  const onRootKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (
      withShortcut &&
      event.key === 'Enter' &&
      (event.metaKey || event.ctrlKey) &&
      !event.defaultPrevented
    ) {
      event.preventDefault();
      send();
    }
  };

  const hasHeader =
    title !== undefined || subtitle !== undefined || value !== undefined || badge !== undefined;

  const renderHeader = () => (
    <>
      <div className={classes.header}>
        <div className={classes.headerLine}>
          {title !== undefined && (
            <span id={titleId} className={classes.title}>
              {title}
            </span>
          )}
          {badge && (
            <StatusBadge
              status={getToneStatus(badge.tone)}
              label={badge.label}
              withIcon={false}
              size="xs"
              className={classes.badge}
            />
          )}
          {value !== undefined && <span className={classes.value}>{value}</span>}
        </div>
        {subtitle !== undefined && <span className={classes.subtitle}>{subtitle}</span>}
      </div>
      <Divider />
    </>
  );

  const renderRecipient = () => {
    if (!recipient) {
      return null;
    }
    const face = (
      <>
        <span className={classes.recipientName}>{recipient.name}</span>
        {recipient.address && <span className={classes.recipientAddress}>{recipient.address}</span>}
      </>
    );
    const fullName = recipient.address
      ? `${recipient.name} <${recipient.address}>`
      : recipient.name;
    return (
      <div className={classes.to}>
        <span className={classes.toLabel}>{labels.to}</span>
        {recipients.length > 1 ? (
          <Menu
            position="bottom-start"
            offset={4}
            width={
              menuRoom > 0
                ? `min(var(--ae-draft-review-menu-width, ${rem(280)}), ${rem(menuRoom)})`
                : `var(--ae-draft-review-menu-width, ${rem(280)})`
            }
            onOpen={() => {
              const card = rootRef.current?.getBoundingClientRect();
              const target = recipientRef.current?.getBoundingClientRect();
              setMenuRoom(card && target ? card.right - target.left - 8 : 0);
            }}
            disabled={disabled}
          >
            <Menu.Target>
              <UnstyledButton
                ref={recipientRef}
                className={classes.recipient}
                title={fullName}
                disabled={disabled}
                aria-label={`${labels.to} ${fullName}`}
              >
                {face}
                <IconChevronDown className={classes.chevron} aria-hidden />
              </UnstyledButton>
            </Menu.Target>
            <Menu.Dropdown className={classes.menu} aria-label={labels.recipient}>
              <Menu.RadioGroup value={recipient.id} onChange={pickRecipient}>
                {recipients.map((item) => (
                  <Menu.RadioItem
                    key={item.id}
                    value={item.id}
                    closeMenuOnClick
                    className={classes.option}
                    classNames={{ itemIndicator: classes.check }}
                    checkIcon={<IconCheck />}
                  >
                    <span className={classes.optionBody}>
                      <Avatar
                        src={item.avatarUrl}
                        name={item.name}
                        radius="xl"
                        className={classes.avatar}
                        classNames={{ placeholder: classes.avatar }}
                        aria-hidden
                      />
                      <span className={classes.optionText}>
                        <span className={classes.optionName}>{item.name}</span>
                        {item.address && (
                          <span className={classes.optionAddress}>{item.address}</span>
                        )}
                      </span>
                    </span>
                  </Menu.RadioItem>
                ))}
              </Menu.RadioGroup>
            </Menu.Dropdown>
          </Menu>
        ) : (
          <span className={classes.recipient} data-static title={fullName}>
            {face}
          </span>
        )}
      </div>
    );
  };

  const renderAttachment = () => {
    if (!attachment) {
      return null;
    }
    if (!isAttached) {
      return (
        <Button
          variant="subtle"
          color="gray"
          size="sm"
          className={classes.attach}
          leftSection={<IconPlus className={classes.attachIcon} aria-hidden />}
          disabled={disabled}
          onClick={() => setAttached(true)}
        >
          <span className={classes.fileName} title={attachment.name}>
            {labels.attach(attachment.name)}
          </span>
        </Button>
      );
    }
    return (
      <span className={classes.file}>
        <IconPaperclip className={classes.fileIcon} aria-hidden />
        <span className={classes.fileName} title={attachment.name}>
          {attachment.name}
        </span>
        <ActionIcon
          variant="subtle"
          color="gray"
          size="xs"
          className={classes.fileRemove}
          aria-label={labels.removeAttachment(attachment.name)}
          disabled={disabled}
          onClick={() => setAttached(false)}
        >
          <IconX aria-hidden />
        </ActionIcon>
      </span>
    );
  };

  const renderText = () => {
    if (editing && editable) {
      return (
        <Textarea
          variant="unstyled"
          autosize
          minRows={2}
          autoFocus
          aria-label={labels.bodyLabel}
          value={text}
          readOnly={disabled}
          classNames={{ input: classes.editor, wrapper: classes.editorWrapper }}
          onChange={(event) => editText(event.currentTarget.value)}
          onFocus={(event) => {
            const end = event.currentTarget.value.length;
            event.currentTarget.setSelectionRange(end, end);
          }}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              event.preventDefault();
              event.stopPropagation();
              stopEditing();
            }
          }}
        />
      );
    }
    return (
      <div
        key={swapKey}
        className={classes.text}
        data-swap={swapKey > 0 || undefined}
        data-editable={(editable && !locked) || undefined}
        data-empty={!trimmed || undefined}
        onClick={(event) => {
          if (editable && !locked && !(event.target as HTMLElement).closest('a')) {
            setEditing(true);
          }
        }}
      >
        {trimmed ? text : labels.empty}
        {link && (
          <>
            {' '}
            <Anchor href={link.href} inherit className={classes.link}>
              {link.label}
            </Anchor>
          </>
        )}
      </div>
    );
  };

  const renderDraft = () => {
    if (loading) {
      return (
        <div className={classes.draft} aria-hidden>
          <div className={classes.meta}>
            <Skeleton className={classes.skeletonMeta} />
          </div>
          <Divider />
          <div className={classes.textWrap}>
            <Skeleton className={classes.skeletonLine} />
            <Skeleton className={classes.skeletonLine} data-short />
          </div>
        </div>
      );
    }
    if (error) {
      return (
        <div className={classes.textWrap} data-error>
          <ErrorMessage layout="row" fullWidth message={error} onRetry={onRetry} />
        </div>
      );
    }
    const hasMeta = !!recipient || !!attachment;
    return (
      <div className={classes.draft} data-sending={sending || undefined} inert={busy || undefined}>
        {hasMeta && (
          <>
            <div className={classes.meta}>
              {renderRecipient()}
              {renderAttachment()}
            </div>
            <Divider />
          </>
        )}
        <div className={classes.body}>
          <div className={classes.textWrap}>{renderText()}</div>
          {(tones.length > 0 || editable || withShortcut) && (
            <div className={classes.tune}>
              {tones.length > 0 && (
                <SegmentedControl
                  className={classes.tones}
                  aria-label={labels.tone}
                  data={tones.map((item) => ({ value: item.id, label: item.label }))}
                  value={pickedToneId ?? ''}
                  onChange={pickTone}
                  disabled={disabled}
                />
              )}
              {editable && (
                <ActionIcon
                  ref={editRef}
                  variant="subtle"
                  color="gray"
                  size="md"
                  className={classes.edit}
                  aria-label={labels.edit}
                  aria-pressed={editing}
                  disabled={disabled}
                  onClick={() => (editing ? stopEditing() : setEditing(true))}
                >
                  <IconPencil aria-hidden />
                </ActionIcon>
              )}
              {withShortcut && onSend && (
                <span className={classes.hint} aria-hidden>
                  <ShortcutHint keys="mod+enter" />
                  <span>{labels.sendShortcut}</span>
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderReceipt = () => {
    const sent = shownPhase === 'sent';
    const receiptText = sent ? labels.sentTo(recipient?.name) : labels.discardedReceipt;
    const [before, name, after] = sent
      ? splitName(receiptText, recipient?.name)
      : [receiptText, '', ''];
    return (
      <div
        ref={receiptRef}
        className={classes.receipt}
        tabIndex={-1}
        data-tone={sent ? 'success' : 'neutral'}
      >
        <span className={classes.receiptTile} aria-hidden>
          {sent ? <IconCheck /> : <IconX />}
        </span>
        <span className={classes.receiptText} title={receiptText}>
          {before}
          {name && <strong>{name}</strong>}
          {after}
        </span>
        {withUndo && (
          <Button
            ref={undoRef}
            variant="subtle"
            color="gray"
            size="sm"
            className={classes.undo}
            loading={isPending('undo')}
            disabled={disabled}
            onClick={undo}
          >
            {labels.undo}
          </Button>
        )}
      </div>
    );
  };

  const footerStatus =
    shownPhase === 'sent'
      ? { status: 'success' as const, label: labels.sent }
      : shownPhase === 'discarded'
        ? { status: 'idle' as const, label: labels.discarded }
        : { status: 'success' as const, label: labels.ready };

  const renderFooter = () => {
    if (loading) {
      return (
        <div className={classes.footer} aria-hidden>
          <Skeleton className={classes.skeletonStatus} />
          <div className={classes.actions}>
            <Skeleton className={classes.skeletonAction} />
          </div>
        </div>
      );
    }
    return (
      <div className={classes.footer}>
        {actionError ? (
          <span className={classes.actionError} role="alert">
            {actionError}
          </span>
        ) : (
          <span className={classes.origin}>
            {author !== undefined && <span className={classes.author}>{author}</span>}
            {ready && (
              <StatusBadge
                status={footerStatus.status}
                label={footerStatus.label}
                withIcon={false}
                size="xs"
                className={classes.status}
              />
            )}
          </span>
        )}
        {ready && !folded && (
          <div className={classes.actions}>
            <Button
              variant="default"
              size="sm"
              className={classes.action}
              disabled={disabled}
              aria-disabled={sending || undefined}
              loading={isPending('discard')}
              onClick={discard}
            >
              {labels.discard}
            </Button>
            {onSend && (
              <Button
                ref={sendRef}
                size="sm"
                className={classes.action}
                leftSection={sending ? <Spinner size={14} /> : undefined}
                aria-disabled={sending || undefined}
                aria-keyshortcuts={withShortcut ? 'Meta+Enter Control+Enter' : undefined}
                disabled={disabled || !trimmed || isPending('discard')}
                onClick={send}
              >
                {sending ? labels.sending : labels.send}
              </Button>
            )}
          </div>
        )}
      </div>
    );
  };

  const content = (
    <>
      {hasHeader && renderHeader()}
      <div ref={outerRef} className={classes.stage}>
        <div ref={innerRef} className={classes.stageInner}>
          {folded ? renderReceipt() : renderDraft()}
        </div>
      </div>
      <Divider />
      {renderFooter()}
      <VisuallyHiddenStatus>{loading ? labels.loading : announcement}</VisuallyHiddenStatus>
    </>
  );

  const rootProps = {
    ref: rootRef,
    className: cx(classes.root, className),
    style,
    'aria-labelledby': title !== undefined ? titleId : undefined,
    'aria-label': title !== undefined ? undefined : labels.title,
    'aria-busy': loading || sending || undefined,
    'data-phase': shownPhase,
    'data-editing': (editing && !folded) || undefined,
    'data-loading': loading || undefined,
    onKeyDown: onRootKeyDown,
  };

  if (withCard) {
    return (
      <Paper component="section" variant="card" data-with-card {...rootProps}>
        {content}
      </Paper>
    );
  }

  return <section {...rootProps}>{content}</section>;
}

DraftReviewCard.displayName = 'DraftReviewCard';
