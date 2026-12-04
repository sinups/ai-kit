import React, { memo, useRef } from 'react';
import { Group, Loader, Text } from '@mantine/core';
import { IconClock } from '@tabler/icons-react';
import { useChatLabels } from '../labels/chat-labels';
import { Spinner } from '../Spinner/Spinner';
import type { TurnSummaryPart } from '../types';
import { cx } from '../utils/cx';
import {
  DEFAULT_TURN_SUMMARY_LABELS,
  getTurnSummaryParts,
  type TurnSummaryLabels,
  type TurnSummarySegment,
} from './turn-summary';
import classes from './TurnSummary.module.css';

export interface TurnSummaryProps extends Omit<TurnSummaryPart, 'type'> {
  /** Overrides of the default English labels */
  labels?: Partial<TurnSummaryLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

const SEPARATOR = ' · ';

function SegmentText({ segment }: { segment: TurnSummarySegment }) {
  const at = segment.value ? segment.text.indexOf(segment.value) : -1;
  if (!segment.value || at === -1) {
    return <>{segment.text}</>;
  }
  return (
    <>
      {segment.text.slice(0, at)}
      <span className={classes.value} data-turn-summary-value>
        {segment.value}
      </span>
      {segment.text.slice(at + segment.value.length)}
    </>
  );
}

function Separator() {
  return (
    <span className={classes.separator} data-turn-summary-separator>
      {SEPARATOR}
    </span>
  );
}

/** End-of-turn line: `Took 2m 3s · 40k / 100k · 2 tasks left running` */
export const TurnSummary = memo(function TurnSummary({
  durationMs,
  tokens,
  tokenBudget,
  backgroundTasks,
  labels,
  className,
  style,
}: TurnSummaryProps) {
  const contextLabels = useChatLabels('turnSummary');
  const durationUnits = useChatLabels('durationUnits');
  const parts = getTurnSummaryParts(
    { durationMs, tokens, tokenBudget, backgroundTasks },
    { ...DEFAULT_TURN_SUMMARY_LABELS, ...contextLabels, ...labels },
    durationUnits
  );

  const workedRef = useRef<HTMLParagraphElement>(null);
  const tokensRef = useRef<HTMLParagraphElement>(null);
  const tailRef = useRef<HTMLParagraphElement>(null);

  if (parts.length === 0) {
    return null;
  }

  const worked = parts.find((part) => part.kind === 'worked');
  const tokensPart = parts.find((part) => part.kind === 'tokens');
  const tail = parts.find((part) => part.kind === 'backgroundTasks');
  const text = parts.map((part) => part.text).join(SEPARATOR);

  const showFullTextWhenCut = (event: React.PointerEvent<HTMLDivElement>) => {
    const cut = [workedRef.current, tokensRef.current, tailRef.current].some(
      (node) => node !== null && node.scrollWidth > node.clientWidth
    );
    if (cut) {
      event.currentTarget.setAttribute('title', text);
    } else {
      event.currentTarget.removeAttribute('title');
    }
  };

  return (
    <Group
      gap={6}
      wrap="nowrap"
      className={cx(classes.root, className)}
      style={style}
      role="status"
      data-turn-summary
      data-running={tail ? true : undefined}
      onPointerEnter={showFullTextWhenCut}
    >
      {tail ? (
        <>
          <Loader size={12} color="gray" className={classes.loader} aria-hidden />
          <Spinner size={12} className={classes.spinner} />
        </>
      ) : (
        <IconClock size={12} className={classes.icon} aria-hidden />
      )}
      <Group gap={0} wrap="nowrap" miw={0} className={classes.text}>
        {worked && (
          <Text ref={workedRef} inherit truncate className={classes.worked}>
            <SegmentText segment={worked} />
          </Text>
        )}
        {(tokensPart || tail) && (
          <Group gap={0} wrap="nowrap" className={classes.rest}>
            {tokensPart && (
              <Text ref={tokensRef} inherit truncate className={classes.tokens}>
                {worked && <Separator />}
                <SegmentText segment={tokensPart} />
              </Text>
            )}
            {tail && (
              <Text ref={tailRef} inherit truncate className={classes.tail}>
                {(worked || tokensPart) && <Separator />}
                <SegmentText segment={tail} />
              </Text>
            )}
          </Group>
        )}
      </Group>
    </Group>
  );
});

TurnSummary.displayName = 'TurnSummary';
