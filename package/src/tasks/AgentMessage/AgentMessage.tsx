import React, { memo, useId } from 'react';
import { Badge, Box, Button, Text, VisuallyHidden } from '@mantine/core';
import { useUncontrolled } from '@mantine/hooks';
import { IconArrowRight, IconChevronDown } from '@tabler/icons-react';
import { Unfold } from '../../primitives/Unfold/Unfold';
import { cx } from '../../utils/cx';
import { DEFAULT_BACKGROUND_TASK_LABELS, toTimestamp } from '../task-utils';
import type { AgentIdentity, AgentMessageData, BackgroundTaskLabels } from '../types';
import classes from './AgentMessage.module.css';

export interface AgentMessageLabels extends Pick<
  BackgroundTaskLabels,
  'showMessage' | 'hideMessage' | 'broadcast'
> {
  /** Word read by screen readers between the sender and the recipient, `to` by default */
  messageTo: string;
}

export const DEFAULT_AGENT_MESSAGE_LABELS: AgentMessageLabels = {
  showMessage: DEFAULT_BACKGROUND_TASK_LABELS.showMessage,
  hideMessage: DEFAULT_BACKGROUND_TASK_LABELS.hideMessage,
  broadcast: DEFAULT_BACKGROUND_TASK_LABELS.broadcast,
  messageTo: 'to',
};

export interface AgentMessageProps {
  /** Message between agents */
  message: AgentMessageData;
  /** Shows the full content from the start, when `expanded` is not controlled */
  defaultExpanded?: boolean;
  /** Whether the full content is shown, for a controlled message */
  expanded?: boolean;
  /** Called with the new state when the show or hide button is pressed */
  onExpandedChange?: (expanded: boolean) => void;
  /** Formats the timestamp, `HH:MM` in the user locale by default */
  formatTime?: (date: Date) => string;
  /** Overrides of the default English labels: `showMessage`, `hideMessage`, `broadcast` and `messageTo` are read, so the labels of `TaskDetail` can be passed as they are */
  labels?: Partial<BackgroundTaskLabels & AgentMessageLabels>;
  /** The message this one answers, shown under the recipient in at most two lines, for example the task the orchestrator gave */
  quote?: React.ReactNode;
  /** Anything under the summary, for example chips of the tools the agent called or the files it attached */
  children?: React.ReactNode;
  /** Mark before a name instead of the colored dot, for example the agent's glyph; `role` tells the sender from the recipient, return `null` for no mark */
  renderAgentMark?: (agent: AgentIdentity, role: AgentMessageRole) => React.ReactNode;
  /** What stands before the recipient: `arrow` (default, screen readers hear `labels.messageTo`) or `label`, the visible word `labels.messageTo`, as in `to Writer` */
  recipientPrefix?: 'arrow' | 'label';
  /** Rich summary instead of the plain `message.summary`, for example the same words with inline app logos */
  renderSummary?: (message: AgentMessageData) => React.ReactNode;
  /** Draws the message on its own surface when it stands alone in a feed, not inside a host card; in the Modern look it is a bubble as wide as its text */
  withSurface?: boolean;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

export type AgentMessageRole = 'sender' | 'recipient';

const defaultFormatTime = (date: Date) =>
  date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });

function AgentName({
  agent,
  role,
  renderMark,
  className,
}: {
  agent: AgentIdentity;
  role: AgentMessageRole;
  renderMark?: AgentMessageProps['renderAgentMark'];
  className: string;
}) {
  const mark = renderMark?.(agent, role);
  const hasMark = mark !== undefined && mark !== null && mark !== false;
  return (
    <Badge
      size="sm"
      variant="dot"
      color={agent.color ?? 'gray'}
      tt="none"
      title={agent.name}
      leftSection={hasMark ? mark : undefined}
      data-mark={renderMark ? (hasMark ? 'custom' : 'none') : undefined}
      className={cx(classes.agent, className)}
      classNames={{ label: classes.agentLabel }}
    >
      {agent.name}
    </Badge>
  );
}

/** Message sent from one agent to another: sender and recipient colors, a summary and expandable content */
export const AgentMessage = memo(function AgentMessage({
  message,
  defaultExpanded = false,
  expanded: expandedProp,
  onExpandedChange,
  formatTime = defaultFormatTime,
  labels: labelsProp,
  withSurface = false,
  renderAgentMark,
  recipientPrefix = 'arrow',
  renderSummary,
  quote,
  children,
  className,
  style,
}: AgentMessageProps) {
  const labels = { ...DEFAULT_AGENT_MESSAGE_LABELS, ...labelsProp };
  const [expanded, setExpanded] = useUncontrolled({
    value: expandedProp,
    defaultValue: defaultExpanded,
    finalValue: false,
    onChange: onExpandedChange,
  });
  const contentId = useId();
  const timestamp = toTimestamp(message.timestamp);
  const time = timestamp !== undefined && Number.isFinite(timestamp) ? new Date(timestamp) : null;
  const hasContent = Boolean(message.content && message.content !== message.summary);
  const quoted = quote !== undefined && quote !== null && quote !== false && quote !== '';

  return (
    <Box
      className={cx(classes.root, className)}
      style={style}
      data-with-surface={withSurface || undefined}
    >
      <div className={classes.header}>
        <div className={classes.route}>
          <AgentName
            agent={message.from}
            role="sender"
            renderMark={renderAgentMark}
            className={classes.sender}
          />
          <span className={classes.to} data-quoted={quoted || undefined}>
            {recipientPrefix === 'label' ? (
              <Text span size="xs" className={classes.toLabel}>
                {labels.messageTo}{' '}
              </Text>
            ) : (
              <>
                <IconArrowRight size={12} className={classes.arrow} aria-hidden />
                <VisuallyHidden component="span"> {labels.messageTo} </VisuallyHidden>
              </>
            )}
            {message.to ? (
              <AgentName
                agent={message.to}
                role="recipient"
                renderMark={renderAgentMark}
                className={classes.recipient}
              />
            ) : (
              <Text span size="xs" className={classes.broadcast}>
                {labels.broadcast}
              </Text>
            )}
            {quoted && (
              <Text span size="xs" className={classes.quote}>
                {quote}
              </Text>
            )}
          </span>
        </div>
        {time && (
          <Text component="time" size="xs" dateTime={time.toISOString()} className={classes.time}>
            {formatTime(time)}
          </Text>
        )}
      </div>
      <Text size="sm" className={classes.summary}>
        {renderSummary ? renderSummary(message) : message.summary}
      </Text>
      {children !== undefined && children !== null && children !== false && (
        <div className={classes.extra}>{children}</div>
      )}
      {hasContent && (
        <>
          <Unfold id={contentId} open={expanded} className={classes.unfold}>
            <Text size="sm" className={classes.content}>
              {message.content}
            </Text>
          </Unfold>
          <Button
            variant="subtle"
            color="gray"
            size="compact-xs"
            className={classes.toggle}
            aria-expanded={expanded}
            aria-controls={contentId}
            rightSection={
              <IconChevronDown
                size={12}
                aria-hidden
                className={classes.chevron}
                data-expanded={expanded || undefined}
              />
            }
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? labels.hideMessage : labels.showMessage}
          </Button>
        </>
      )}
    </Box>
  );
});

AgentMessage.displayName = 'AgentMessage';
