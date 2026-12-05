import React, { memo, useEffect, useRef, useState } from 'react';
import { Box, Tooltip } from '@mantine/core';
import { useElementSize, useReducedMotion } from '@mantine/hooks';
import {
  VOICE_SAMPLE_MS,
  createVoiceLanes,
  followVoiceStatus,
  layoutLatency,
  pauseMs,
  pushVoiceSample,
  shownVoiceTick,
  stagePartsText,
  turnResponseMs,
  type VoiceLanesState,
  type VoiceSessionLabels,
  type VoiceSessionLevels,
  type VoiceSessionStatus,
  type VoiceTurn,
} from './voice-session';
import classes from './VoiceSession.module.css';

const PITCH = 5;
const BAR_WIDTH = 2;
const SILENCE = 0.04;
const AMPLITUDE = 26;
const HEIGHT = 84;
const PERSON_Y = 16;
const AGENT_Y = 68;

export interface VoiceLanesProps {
  levels: VoiceSessionLevels | undefined;
  initialLevels: VoiceSessionLevels[] | undefined;
  status: VoiceSessionStatus;
  running: boolean;
  turns: VoiceTurn[];
  budgetMs: number;
  personName: React.ReactNode;
  agentName: React.ReactNode;
  labels: VoiceSessionLabels;
  formatMs: (ms: number) => string;
}

function lastAgentTurnId(turns: VoiceTurn[]): string | undefined {
  return [...turns].reverse().find((turn) => turn.speaker === 'agent')?.id;
}

function useVoiceLanes(
  levels: VoiceSessionLevels | undefined,
  initialLevels: VoiceSessionLevels[] | undefined,
  status: VoiceSessionStatus,
  running: boolean,
  turns: VoiceTurn[]
): VoiceLanesState {
  const [lanes, setLanes] = useState(() => createVoiceLanes(initialLevels));
  const levelsRef = useRef(levels);
  levelsRef.current = levels;
  const turnsRef = useRef(turns);
  turnsRef.current = turns;

  useEffect(() => {
    if (!running) {
      return undefined;
    }
    const id = window.setInterval(() => {
      setLanes((current) => pushVoiceSample(current, levelsRef.current ?? {}));
    }, VOICE_SAMPLE_MS);
    return () => window.clearInterval(id);
  }, [running]);

  useEffect(() => {
    setLanes((current) => followVoiceStatus(current, status, lastAgentTurnId(turnsRef.current)));
  }, [status]);

  return lanes;
}

export const VoiceLanes = memo(function VoiceLanes({
  levels,
  initialLevels,
  status,
  running,
  turns,
  budgetMs,
  personName,
  agentName,
  labels,
  formatMs,
}: VoiceLanesProps) {
  const lanes = useVoiceLanes(levels, initialLevels, status, running, turns);
  const reducedMotion = useReducedMotion();
  const { ref, width } = useElementSize();
  const count = Math.max(0, Math.floor(width / PITCH));
  const shownTick = shownVoiceTick(lanes.tick, reducedMotion);
  const newest = shownTick - 1;
  const xOf = (index: number) => width - (newest - index) * PITCH - PITCH / 2;
  const inPause = (index: number) =>
    lanes.pauses.some((pause) => index >= pause.start && index < (pause.end ?? lanes.tick));

  const marks: React.ReactNode[] = [];
  for (let offset = count - 1; offset >= 0; offset -= 1) {
    const index = newest - offset;
    const at = index - (lanes.tick - lanes.person.length);
    if (at < 0) {
      continue;
    }
    const x = xOf(index);
    for (const lane of ['person', 'agent'] as const) {
      const level = lanes[lane][at] ?? 0;
      const center = lane === 'person' ? PERSON_Y : AGENT_Y;
      if (level > SILENCE) {
        const height = Math.max(4, level * AMPLITUDE);
        marks.push(
          <rect
            key={`${lane}-${index}`}
            className={classes.waveBar}
            data-lane={lane}
            x={x - BAR_WIDTH / 2}
            y={center - height / 2}
            width={BAR_WIDTH}
            height={height}
            rx={BAR_WIDTH / 2}
          />
        );
      } else {
        marks.push(
          <circle
            key={`${lane}-${index}`}
            className={classes.waveDot}
            data-lane={lane}
            data-pause={(lane === 'agent' && inPause(index)) || undefined}
            cx={x}
            cy={center}
            r={0.75}
          />
        );
      }
    }
  }

  return (
    <div className={classes.lanes}>
      <span className={classes.laneName} data-lane="person">
        {personName}
      </span>
      <span className={classes.laneName} data-lane="agent">
        {agentName}
      </span>
      <Box
        ref={ref}
        className={classes.track}
        style={{ '--vs-track-width': `${width}px` } as React.CSSProperties}
      >
        <svg
          className={classes.wave}
          width={width}
          height={HEIGHT}
          viewBox={`0 0 ${Math.max(1, width)} ${HEIGHT}`}
          aria-hidden
          focusable="false"
        >
          {marks}
        </svg>
        {width > 0 &&
          lanes.pauses.map((pause) => {
            const end = Math.min(pause.end ?? lanes.tick, shownTick);
            const center = (xOf(Math.min(pause.start, end)) + xOf(end)) / 2;
            if (center < 0) {
              return null;
            }
            const live = pause.end === undefined;
            const ms = pauseMs(pause, lanes.tick, turns);
            const turn = pause.turnId ? turns.find((item) => item.id === pause.turnId) : undefined;
            const latency = turn && turnResponseMs(turn) !== undefined ? turn.latency : undefined;
            const slow = ms > budgetMs;
            const parts = stagePartsText(latency, labels);
            const segments = layoutLatency(latency, ms, budgetMs).segments.sort(
              (a, b) => b.ms - a.ms
            );
            return (
              <Tooltip
                key={pause.id}
                events={{ hover: true, focus: false, touch: true }}
                position="top"
                label={
                  <span className={classes.tip}>
                    <span className={classes.tipHead}>
                      <b>{formatMs(ms)}</b>
                      <span>{labels.pauseCaption}</span>
                    </span>
                    {segments.map((segment) => (
                      <span key={segment.stage} className={classes.tipPart}>
                        <i className={classes.swatch} data-stage={segment.stage} />
                        <span>{labels[segment.stage]}</span>
                        <b>{segment.share}%</b>
                      </span>
                    ))}
                  </span>
                }
              >
                <Box
                  component="span"
                  role="img"
                  className={classes.pause}
                  data-live={live || undefined}
                  data-slow={slow || undefined}
                  style={{ '--vs-pause-x': `${center}px` } as React.CSSProperties}
                  aria-label={labels.pause(
                    formatMs(ms),
                    slow ? formatMs(ms - budgetMs) : null,
                    parts
                  )}
                >
                  {formatMs(ms)}
                </Box>
              </Tooltip>
            );
          })}
      </Box>
    </div>
  );
});

VoiceLanes.displayName = 'VoiceLanes';
