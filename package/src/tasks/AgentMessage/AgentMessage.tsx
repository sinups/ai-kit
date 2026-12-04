import React, { memo, useId } from 'react';
import { Badge, Box, Button, Text } from '@mantine/core';
import { useUncontrolled } from '@mantine/hooks';
import { IconArrowRight, IconChevronDown } from '@tabler/icons-react';
import { Unfold } from '../../primitives/Unfold/Unfold';
import { cx } from '../../utils/cx';
import { DEFAULT_BACKGROUND_TASK_LABELS, toTimestamp } from '../task-utils';
import type { AgentIdentity, AgentMessageData, BackgroundTaskLabels } from '../types';
import classes from './AgentMessage.module.css';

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
  /** Overrides of the default English labels: `showMessage`, `hideMessage` and `broadcast` are read */
  labels?: Partial<BackgroundTaskLabels>;
  /** Draws the message on its own surface when it stands alone in a feed, not inside a host card; in the Modern look it is a bubble as wide as its text */
  withSurface?: boolean;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

const defaultFormatTime = (date: Date) =>
  date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });

function AgentName({ agent, className }: { agent: AgentIdentity; className: string }) {
  return (
    <Badge
      size="sm"
      variant="dot"
      color={agent.color ?? 'gray'}
      tt="none"
      title={agent.name}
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
  className,
  style,
}: AgentMessageProps) {
  const labels = { ...DEFAULT_BACKGROUND_TASK_LABELS, ...labelsProp };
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

  return (
    <Box
      className={cx(classes.root, className)}
      style={style}
      data-with-surface={withSurface || undefined}
    >
      <div className={classes.header}>
        <div className={classes.route}>
          <AgentName agent={message.from} className={classes.sender} />
          <span className={classes.to}>
            <IconArrowRight size={12} className={classes.arrow} aria-hidden />
            {message.to ? (
              <AgentName agent={message.to} className={classes.recipient} />
            ) : (
              <Text span size="xs" className={classes.broadcast}>
                {labels.broadcast}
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
        {message.summary}
      </Text>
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
