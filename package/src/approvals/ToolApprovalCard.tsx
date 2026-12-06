import React, { memo, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Badge, Box, Checkbox, ThemeIcon, UnstyledButton, type MantineColor } from '@mantine/core';
import { IconChevronDown, IconTool } from '@tabler/icons-react';
import type { JsonSchema } from '../primitives/SchemaView/schema';
import { ShortcutHint } from '../primitives/ShortcutHint/ShortcutHint';
import { StatusMark } from '../primitives/StatusMark/StatusMark';
import { Unfold } from '../primitives/Unfold/Unfold';
import { VisuallyHiddenStatus } from '../primitives/VisuallyHiddenStatus/VisuallyHiddenStatus';
import { Spinner } from '../Spinner/Spinner';
import type { ToolApprovalRisk } from '../tools/ToolApprovalFooter';
import { cx } from '../utils/cx';
import { readApprovalParams, type ApprovalParam } from './approval-params';
import classes from './ToolApprovalCard.module.css';

/** Tool or server named in the request: a name and, for a server, its mark */
export type ToolApprovalCardTarget = {
  name: string;
  /** Icon shown before the name, for example the logo of the MCP server */
  icon?: React.ReactNode;
};

export type ToolApprovalCardDecision = 'declined' | 'once' | 'always';

type Answer = () => void | Promise<unknown>;

export interface ToolApprovalCardLabels {
  /** Sentence of the request, `{agent}`, `{tool}` and `{server}` are replaced */
  sentence: string;
  /** Sentence used when no server is given, `{agent}` and `{tool}` are replaced */
  sentenceWithoutServer: string;
  /** Who asks, `The agent` by default */
  agent: string;
  /** Refuse button, `Decline` by default */
  decline: string;
  /** Approve once button, `Allow once` by default */
  allowOnce: string;
  /** Approve from now on button, `Always allow` by default */
  alwaysAllow: string;
  /** Checkbox that turns the main button into always allow, with `alwaysAllowControl="checkbox"`, `Always allow this action` by default */
  alwaysAllowCheckbox: string;
  /** Accessible name of the toggle that opens the arguments, `Arguments of the call` by default */
  params: string;
  /** Outcome shown and announced after `Allow once`, `Allowed once` by default */
  allowedOnce: string;
  /** Outcome shown and announced after `Always allow`, `Always allowed` by default */
  allowedAlways: string;
  /** Outcome shown and announced after `Decline`, `Declined` by default */
  declined: string;
  /** Risk badges, `Low risk`, `Medium risk` and `High risk` by default */
  risk: Partial<Record<ToolApprovalRisk, string>>;
}

export const DEFAULT_TOOL_APPROVAL_CARD_LABELS: ToolApprovalCardLabels = {
  sentence: '{agent} wants to use {tool} from {server}',
  sentenceWithoutServer: '{agent} wants to use {tool}',
  agent: 'The agent',
  decline: 'Decline',
  allowOnce: 'Allow once',
  alwaysAllow: 'Always allow',
  alwaysAllowCheckbox: 'Always allow this action',
  params: 'Arguments of the call',
  allowedOnce: 'Allowed once',
  allowedAlways: 'Always allowed',
  declined: 'Declined',
  risk: { low: 'Low risk', medium: 'Medium risk', high: 'High risk' },
};

export interface ToolApprovalCardProps {
  /** Tool the agent wants to call */
  tool: ToolApprovalCardTarget;
  /** Server the tool belongs to, for example the MCP server */
  server?: ToolApprovalCardTarget;
  /** Arguments of the call: the input of the tool, or lines prepared by the host */
  params?: unknown;
  /** Input schema of the tool: gives the order and the titles of the arguments */
  schema?: JsonSchema;
  /** Locale of numbers and dates, the locale of the runtime by default */
  locale?: string;
  /** Anything shown under the arguments, for example the rule that caused the prompt */
  children?: React.ReactNode;
  /** Arguments are open at mount, `true` by default */
  defaultExpanded?: boolean;
  /** Controlled state of the arguments */
  expanded?: boolean;
  /** Called when the reader opens or closes the arguments */
  onExpandedChange?: (expanded: boolean) => void;
  /** Called when the call is refused. Return a promise to keep the card waiting: the button shows a spinner until it settles, and a rejection gives the buttons back */
  onDecline?: Answer;
  /** Called when the call is allowed this one time; a returned promise is awaited like in `onDecline` */
  onAllowOnce?: Answer;
  /** Called when the call is allowed from now on; the button is left out without it. A returned promise is awaited like in `onDecline` */
  onAlwaysAllow?: Answer;
  /** Decision made elsewhere: the buttons stop responding and the chosen one stays marked */
  decision?: ToolApprovalCardDecision | null;
  /** Blocks the buttons while the host is busy with the answer */
  disabled?: boolean;
  /** Esc refuses, Mod+Enter allows once and Shift+Mod+Enter allows always, `true` by default. The keys go to the card that holds the focus; with the focus outside every card the last pending one on the page answers Mod+Enter, while Esc there is left to the page. Typing in a field, also one inside the card, an open menu or a dialog is left alone */
  shortcuts?: boolean;
  /** How risky the call is, shown as a badge in the header */
  risk?: ToolApprovalRisk;
  /** What stays after the answer: `card` keeps the whole request with the chosen button marked, `row` folds it into one line with the outcome. The look decides by default: `card` in Default, `row` in Modern */
  resolved?: 'card' | 'row';
  /** Heading shown instead of the sentence, for example what the call will do. A string also names the card for assistive tech */
  title?: React.ReactNode;
  /** Line above the heading, for example the agent and the time of the request */
  meta?: React.ReactNode;
  /** Muted line under the heading, for example what the call acts on */
  subtitle?: React.ReactNode;
  /** How `Always allow` is offered when `onAlwaysAllow` is set: `button` is a third button, `checkbox` a checkbox next to the answers that makes the main button call `onAlwaysAllow`, `button` by default */
  alwaysAllowControl?: 'button' | 'checkbox';
  /** Text shown above the arguments, for example why the agent needs the call */
  description?: React.ReactNode;
  /** Overrides of the default English labels */
  labels?: Partial<ToolApprovalCardLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

const PLACEHOLDER = /(\{agent\}|\{tool\}|\{server\})/;

const RISK_COLORS: Record<ToolApprovalRisk, MantineColor> = {
  low: 'green',
  medium: 'yellow',
  high: 'red',
};

const CARD = '[data-approval-shortcuts]';
const LISTENING = '[data-approval-shortcuts="on"]';
const TYPING =
  'input:not([type="checkbox"], [type="radio"]), textarea, select, [contenteditable]:not([contenteditable="false"])';
const LAYER = '[role="dialog"], [role="menu"], [role="listbox"]';

function isParamList(value: unknown): value is ApprovalParam[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) => typeof item === 'object' && item !== null && 'label' in item && 'value' in item
    )
  );
}

function isThenable(value: unknown): value is PromiseLike<unknown> {
  return typeof value === 'object' && value !== null && 'then' in value;
}

function ownsShortcut(root: HTMLElement | null, event: KeyboardEvent) {
  if (!root || event.defaultPrevented) {
    return false;
  }
  const target = event.target instanceof Element ? event.target : null;
  if (target?.closest(TYPING)) {
    return false;
  }
  const focused = target?.closest(CARD);
  if (focused) {
    return focused === root;
  }
  if (event.key === 'Escape') {
    return false;
  }
  const layer = target?.closest(LAYER);
  if (layer && !layer.contains(root)) {
    return false;
  }
  const listening = root.ownerDocument.querySelectorAll(LISTENING);
  return listening[listening.length - 1] === root;
}

/**
 * Standalone request to run a tool: one sentence naming the tool and the server it comes from, the
 * arguments of the call under it, and the three answers with their keyboard shortcuts. Use it where
 * the call has not started yet and the reader decides whether it may; `ToolApprovalFooter` is the
 * compact form that lives under a tool card.
 */
export const ToolApprovalCard = memo(function ToolApprovalCard({
  tool,
  server,
  params,
  schema,
  locale,
  children,
  defaultExpanded = true,
  expanded: expandedProp,
  onExpandedChange,
  onDecline,
  onAllowOnce,
  onAlwaysAllow,
  decision: decisionProp,
  disabled = false,
  shortcuts = true,
  risk,
  resolved,
  title,
  meta,
  subtitle,
  alwaysAllowControl = 'button',
  description,
  labels: labelsProp,
  className,
  style,
}: ToolApprovalCardProps) {
  const labels = {
    ...DEFAULT_TOOL_APPROVAL_CARD_LABELS,
    ...labelsProp,
    risk: { ...DEFAULT_TOOL_APPROVAL_CARD_LABELS.risk, ...labelsProp?.risk },
  };
  const paramsId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const focusAfterAnswer = useRef(false);
  const mounted = useRef(true);
  const [ownExpanded, setOwnExpanded] = useState(defaultExpanded);
  const [ownDecision, setOwnDecision] = useState<ToolApprovalCardDecision | null>(null);
  const [sending, setSending] = useState<ToolApprovalCardDecision | null>(null);
  const [alwaysChecked, setAlwaysChecked] = useState(false);
  const withCheckbox = alwaysAllowControl === 'checkbox' && Boolean(onAlwaysAllow);
  const expanded = expandedProp ?? ownExpanded;
  const decision = decisionProp !== undefined ? decisionProp : ownDecision;

  const rows = useMemo(
    () => (isParamList(params) ? params : readApprovalParams(params, { schema, locale })),
    [params, schema, locale]
  );
  const hasParams = rows.length > 0 || Boolean(children) || Boolean(description);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    if (decision && focusAfterAnswer.current) {
      focusAfterAnswer.current = false;
      rootRef.current?.focus();
    }
  }, [decision]);

  const settle = (next: ToolApprovalCardDecision, hadFocus: boolean) => {
    focusAfterAnswer.current = hadFocus;
    if (decisionProp === undefined) {
      setOwnDecision(next);
    }
  };

  const answer = (next: ToolApprovalCardDecision, callback?: Answer) => {
    if (decision || disabled || sending) {
      return;
    }
    const root = rootRef.current;
    const hadFocus = Boolean(root?.contains(root.ownerDocument.activeElement));
    const result = callback?.();
    if (!isThenable(result)) {
      settle(next, hadFocus);
      return;
    }
    setSending(next);
    result.then(
      () => {
        if (mounted.current) {
          setSending(null);
          settle(next, hadFocus);
        }
      },
      () => {
        if (mounted.current) {
          setSending(null);
        }
      }
    );
  };

  const answerRef = useRef(answer);
  answerRef.current = answer;
  const alwaysRef = useRef(false);
  alwaysRef.current = withCheckbox && alwaysChecked;

  const listening = shortcuts && !decision && !disabled && !sending;

  useEffect(() => {
    if (!listening || typeof document === 'undefined') {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.isComposing || !ownsShortcut(rootRef.current, event)) {
        return;
      }
      if (event.key === 'Escape' && onDecline) {
        event.preventDefault();
        answerRef.current('declined', onDecline);
        return;
      }
      if (event.key !== 'Enter' || !(event.metaKey || event.ctrlKey)) {
        return;
      }
      if (event.shiftKey && onAlwaysAllow) {
        event.preventDefault();
        answerRef.current('always', onAlwaysAllow);
        return;
      }
      if (!event.shiftKey && onAllowOnce) {
        event.preventDefault();
        if (alwaysRef.current && onAlwaysAllow) {
          answerRef.current('always', onAlwaysAllow);
          return;
        }
        answerRef.current('once', onAllowOnce);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [listening, onDecline, onAllowOnce, onAlwaysAllow]);

  const toggle = () => {
    const next = !expanded;
    if (expandedProp === undefined) {
      setOwnExpanded(next);
    }
    onExpandedChange?.(next);
  };

  const template = server ? labels.sentence : labels.sentenceWithoutServer;
  const parts = template.split(PLACEHOLDER).filter(Boolean);
  const sentence = parts.map((part, index) => {
    const key = `${index}:${part}`;
    if (part === '{agent}') {
      return (
        <span key={key} className={classes.agent}>
          {labels.agent}
        </span>
      );
    }
    if (part === '{tool}') {
      return (
        <span key={key} className={classes.chip} data-part="tool">
          {tool.icon && <span className={classes.chipIcon}>{tool.icon}</span>}
          {tool.name}
        </span>
      );
    }
    if (part === '{server}' && server) {
      return (
        <span key={key} className={classes.chip} data-part="server">
          {server.icon && <span className={classes.chipIcon}>{server.icon}</span>}
          {server.name}
        </span>
      );
    }
    return <React.Fragment key={key}>{part}</React.Fragment>;
  });
  const names: Record<string, string> = {
    '{agent}': labels.agent,
    '{tool}': tool.name,
    '{server}': server?.name ?? '',
  };
  const titled = title !== undefined && title !== null && title !== false;
  const plainSentence =
    titled && typeof title === 'string' ? title : parts.map((part) => names[part] ?? part).join('');
  const outcomeSentence = parts.map((part, index) =>
    part in names ? (
      <span key={`${index}:${part}`} className={classes.outcomeName}>
        {names[part]}
      </span>
    ) : (
      <React.Fragment key={`${index}:${part}`}>{part}</React.Fragment>
    )
  );
  const outcomes: Record<ToolApprovalCardDecision, string> = {
    declined: labels.declined,
    once: labels.allowedOnce,
    always: labels.allowedAlways,
  };
  const outcome = decision ? outcomes[decision] : '';

  const mainAlways = withCheckbox && alwaysChecked;
  const button = (
    kind: ToolApprovalCardDecision,
    label: string,
    keys: string,
    spoken: string,
    callback: Answer | undefined,
    primary?: boolean
  ) => {
    if (!callback) {
      return null;
    }
    const covers: ToolApprovalCardDecision[] =
      withCheckbox && kind === 'once' ? ['once', 'always'] : [kind];
    const chosen = decision ? covers.includes(decision) : false;
    const busy = sending ? covers.includes(sending) : false;
    return (
      <UnstyledButton
        className={cx(classes.button, primary && classes.primary)}
        variant={primary ? 'filled' : undefined}
        data-answer={kind}
        data-quiet={(withCheckbox && kind === 'declined') || undefined}
        data-chosen={chosen || undefined}
        data-loading={busy || undefined}
        data-keys={shortcuts || undefined}
        disabled={Boolean(decision) || disabled}
        aria-disabled={sending ? true : undefined}
        aria-busy={busy || undefined}
        aria-keyshortcuts={shortcuts ? spoken : undefined}
        onClick={() =>
          kind === 'once' && mainAlways ? answer('always', onAlwaysAllow) : answer(kind, callback)
        }
      >
        {label}
        {(shortcuts || busy) && (
          <span className={classes.trail}>
            {shortcuts && (
              <span className={classes.keySlot} data-hidden={busy || undefined} aria-hidden>
                <ShortcutHint keys={keys} className={classes.keys} />
              </span>
            )}
            {busy && <Spinner size={14} className={classes.spinner} />}
          </span>
        )}
      </UnstyledButton>
    );
  };

  return (
    <Box
      ref={rootRef}
      className={cx(classes.root, className)}
      style={style}
      data-decided={decision || undefined}
      data-resolved={resolved}
      data-approval-shortcuts={listening ? 'on' : 'off'}
      role="group"
      aria-label={plainSentence}
      tabIndex={-1}
    >
      <VisuallyHiddenStatus>{decision ? `${outcome}: ${plainSentence}` : ''}</VisuallyHiddenStatus>
      {decision && (
        <div className={classes.outcome} data-outcome={decision}>
          <StatusMark status={decision === 'declined' ? 'cancelled' : 'success'} />
          <p className={classes.outcomeSentence}>{titled ? title : outcomeSentence}</p>
          <span className={classes.outcomeLabel}>{outcome}</span>
        </div>
      )}
      <div className={classes.fold}>
        <div className={classes.clip}>
          <div className={classes.card}>
            <div className={classes.header}>
              <ThemeIcon variant="tile" className={classes.tile} aria-hidden>
                {server?.icon ?? tool.icon ?? <IconTool />}
              </ThemeIcon>
              {meta || subtitle ? (
                <div className={classes.heading}>
                  {meta && <div className={classes.meta}>{meta}</div>}
                  <p className={classes.sentence} data-titled={titled || undefined}>
                    {titled ? title : sentence}
                  </p>
                  {subtitle && <div className={classes.subtitle}>{subtitle}</div>}
                </div>
              ) : (
                <p className={classes.sentence} data-titled={titled || undefined}>
                  {titled ? title : sentence}
                </p>
              )}
              {risk && (
                <Badge
                  size="xs"
                  variant="light"
                  color={RISK_COLORS[risk]}
                  className={classes.risk}
                  data-risk={risk}
                >
                  {labels.risk[risk]}
                </Badge>
              )}
              {hasParams && (
                <UnstyledButton
                  className={classes.toggle}
                  aria-label={labels.params}
                  aria-expanded={expanded}
                  aria-controls={paramsId}
                  onClick={toggle}
                >
                  <IconChevronDown size={16} data-expanded={expanded || undefined} />
                </UnstyledButton>
              )}
            </div>
            {hasParams && (
              <Unfold id={paramsId} open={expanded} className={classes.unfold}>
                <div className={classes.params}>
                  {description && <div className={classes.description}>{description}</div>}
                  {rows.length > 0 && (
                    <dl className={classes.list}>
                      {rows.map((row, index) => (
                        <React.Fragment key={`${index}:${row.label}`}>
                          <dt className={classes.name}>{row.label}</dt>
                          <dd className={classes.value}>{row.value}</dd>
                        </React.Fragment>
                      ))}
                    </dl>
                  )}
                  {children}
                </div>
              </Unfold>
            )}
            <div className={classes.actions} data-control={withCheckbox ? 'checkbox' : undefined}>
              {withCheckbox ? (
                <Checkbox
                  size="xs"
                  className={classes.always}
                  label={labels.alwaysAllowCheckbox}
                  checked={alwaysChecked || decision === 'always'}
                  disabled={Boolean(decision) || disabled || Boolean(sending)}
                  onChange={(event) => setAlwaysChecked(event.currentTarget.checked)}
                />
              ) : (
                button('declined', labels.decline, 'escape', 'Escape', onDecline)
              )}
              <div className={classes.allow}>
                {withCheckbox && button('declined', labels.decline, 'escape', 'Escape', onDecline)}
                {!withCheckbox &&
                  button(
                    'always',
                    labels.alwaysAllow,
                    'shift+mod+enter',
                    'Shift+Meta+Enter Shift+Control+Enter',
                    onAlwaysAllow
                  )}
                {button(
                  'once',
                  labels.allowOnce,
                  'mod+enter',
                  'Meta+Enter Control+Enter',
                  onAllowOnce,
                  true
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Box>
  );
});

ToolApprovalCard.displayName = 'ToolApprovalCard';
