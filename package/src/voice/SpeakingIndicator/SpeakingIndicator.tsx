import React, { memo, useEffect, useRef, useState } from 'react';
import { ActionIcon, Box, Group, Text } from '@mantine/core';
import { IconPlayerStopFilled } from '@tabler/icons-react';
import { VisuallyHiddenStatus } from '../../primitives/VisuallyHiddenStatus/VisuallyHiddenStatus';
import { TextShimmer } from '../../TextShimmer/TextShimmer';
import { cx } from '../../utils/cx';
import { VoiceLevel } from '../VoiceLevel/VoiceLevel';
import classes from './SpeakingIndicator.module.css';

export interface SpeakingIndicatorLabels {
  /** Caption while the assistant speaks, `Speaking` by default */
  speaking: string;
  /** Accessible label of the stop button, `Stop speaking` by default */
  stop: string;
  /** Visible word on the stop button in looks that label it, such as Modern, `Stop` by default; keep it a part of `stop` */
  stopCaption: string;
  /** Accessible name of the indicator, which takes focus after the stop button, `Assistant voice` by default */
  region: string;
}

export const DEFAULT_SPEAKING_INDICATOR_LABELS: SpeakingIndicatorLabels = {
  speaking: 'Speaking',
  stop: 'Stop speaking',
  stopCaption: 'Stop',
  region: 'Assistant voice',
};

export interface SpeakingIndicatorProps {
  /** The assistant's voice is playing; the indicator is empty otherwise */
  speaking: boolean;
  /** Output level from 0 to 1, per bar or one number, see `VoiceLevel` */
  levels?: number[] | number;
  /** Renders a stop button when set */
  onStop?: () => void;
  /** Overrides of the default English labels */
  labels?: Partial<SpeakingIndicatorLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

/** "The assistant is speaking" line with its level and a stop button; playback stays with the host */
export const SpeakingIndicator = memo(function SpeakingIndicator({
  speaking,
  levels = 0,
  onStop,
  labels: labelsProp,
  className,
  style,
}: SpeakingIndicatorProps) {
  const labels = { ...DEFAULT_SPEAKING_INDICATOR_LABELS, ...labelsProp };
  const rootRef = useRef<HTMLDivElement>(null);
  const stoppedFromButton = useRef(false);
  const speakingNow = useRef(speaking);
  speakingNow.current = speaking;
  const [holdsFocus, setHoldsFocus] = useState(false);

  useEffect(() => {
    if (speaking) {
      return;
    }
    if (stoppedFromButton.current) {
      const active = document.activeElement;
      if (!active || active === document.body) {
        setHoldsFocus(true);
      }
    }
    stoppedFromButton.current = false;
  }, [speaking]);

  useEffect(() => {
    if (holdsFocus) {
      rootRef.current?.focus({ preventScroll: true });
    }
  }, [holdsFocus]);

  const stop = () => {
    stoppedFromButton.current = true;
    onStop?.();
  };

  const leaveStop = () => {
    if (speakingNow.current) {
      stoppedFromButton.current = false;
    }
  };

  const named = speaking || holdsFocus;

  return (
    <Box
      ref={rootRef}
      className={cx(classes.root, className)}
      style={style}
      tabIndex={-1}
      role={named ? 'group' : undefined}
      aria-label={named ? labels.region : undefined}
      data-speaking={speaking || undefined}
      data-holds-focus={holdsFocus || undefined}
      onBlur={holdsFocus ? () => setHoldsFocus(false) : undefined}
    >
      {speaking && (
        <Group gap="var(--ae-space-sm)" wrap="nowrap" className={classes.line}>
          <VoiceLevel levels={levels} source="assistant" size="xs" />
          <TextShimmer className={cx(classes.caption, classes.shimmer)} aria-hidden>
            {labels.speaking}
          </TextShimmer>
          <Text component="span" className={cx(classes.caption, classes.still)} aria-hidden>
            {labels.speaking}
          </Text>
          {onStop && (
            <ActionIcon
              variant="subtle"
              color="gray"
              size="sm"
              radius="xl"
              className={classes.stop}
              classNames={{ icon: classes.stopInner }}
              onClick={stop}
              onBlur={leaveStop}
              aria-label={labels.stop}
            >
              <IconPlayerStopFilled size={12} className={classes.stopIcon} />
              <Box component="span" className={classes.stopCaption}>
                {labels.stopCaption}
              </Box>
            </ActionIcon>
          )}
        </Group>
      )}
      <VisuallyHiddenStatus>{speaking ? labels.speaking : null}</VisuallyHiddenStatus>
    </Box>
  );
});

SpeakingIndicator.displayName = 'SpeakingIndicator';
