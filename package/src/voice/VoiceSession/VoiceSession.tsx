import React, { Fragment, memo, useEffect, useRef, useState } from 'react';
import {
  ActionIcon,
  Avatar,
  Badge,
  Button,
  Divider,
  Menu,
  Paper,
  Text,
  VisuallyHidden,
} from '@mantine/core';
import { useElementSize, useIsomorphicEffect, useMergedRef, useUncontrolled } from '@mantine/hooks';
import {
  IconAdjustmentsHorizontal,
  IconAlignLeft,
  IconCheck,
  IconCircleDot,
  IconClock,
  IconCpu,
  IconGauge,
  IconMessage,
  IconMicrophone,
  IconPlayerPause,
  IconPlayerPlay,
  IconVolume,
  IconWorld,
} from '@tabler/icons-react';
import { AgentAvatar } from '../../agents/AgentAvatar/AgentAvatar';
import { ErrorMessage } from '../../ErrorMessage/ErrorMessage';
import { StatusBadge } from '../../primitives/StatusBadge/StatusBadge';
import type { AgentUiStatus } from '../../primitives/StatusBadge/status-meta';
import { VisuallyHiddenStatus } from '../../primitives/VisuallyHiddenStatus/VisuallyHiddenStatus';
import { cx } from '../../utils/cx';
import { MicButton, type MicButtonLabels, type MicState } from '../MicButton/MicButton';
import { VoiceLanes } from './VoiceLanes';
import {
  DEFAULT_VOICE_SESSION_LABELS,
  formatCallTime,
  formatVoiceMs,
  formatVoiceNumber,
  layoutLatency,
  splitWords,
  summarizeVoiceSession,
  turnResponseMs,
  type VoiceLatencyStage,
  type VoiceSessionAgent,
  type VoiceSessionLabels,
  type VoiceSessionLevels,
  type VoiceSessionPerson,
  type VoiceSessionSettingsSection,
  type VoiceSessionStatus,
  type VoiceTurn,
} from './voice-session';
import classes from './VoiceSession.module.css';

export interface VoiceSessionMic {
  /** State of the person's microphone, see `MicButton` */
  state: MicState;
  /** Input level from 0 to 1 for the ring while listening */
  level?: number;
  /** Mutes or unmutes; the host moves `state` */
  onToggle?: () => void;
  /** Labels of the microphone button */
  labels?: Partial<MicButtonLabels>;
}

export interface VoiceSessionProps {
  /** Who is on the call: its avatar and, with `color`, the colour of its voice */
  agent: VoiceSessionAgent;
  /** The person on the line, `labels.you` without a photo by default */
  person?: VoiceSessionPerson;
  /** Heading of the card, the agent's name by default */
  title?: string;
  /** What the call is about, next to the heading */
  subtitle?: string;
  /** Where the call is: the badge, the lanes and the latency follow it */
  status: VoiceSessionStatus;
  /** Turns of the call, oldest first; the last two are the transcript, every agent turn counts toward the P50 */
  turns?: VoiceTurn[];
  /** How loud each side is right now, from 0 to 1, sampled every 90ms into the lanes */
  levels?: VoiceSessionLevels;
  /** The last seconds before the card opened, one entry per 90ms, so the lanes start filled */
  initialLevels?: VoiceSessionLevels[];
  /** `Date.now()` when the call started; the footer counts the call time from it */
  startedAt?: number;
  /** Voice to voice above this is over budget: a red badge and a red pause, `800` by default */
  budgetMs?: number;
  /** Controlled pause: the lanes stand still and the call time stops */
  paused?: boolean;
  /** Initial pause when uncontrolled, `false` by default */
  defaultPaused?: boolean;
  /** Renders the Pause / Resume button while the call is on; called with the next value */
  onPausedChange?: (paused: boolean) => void;
  /** Renders Barge in while the call is on: the person takes over from the agent */
  onBargeIn?: () => void;
  /** Renders the person's microphone button in the footer while the call is on */
  mic?: VoiceSessionMic;
  /** Sections of the settings menu behind the icon in the header */
  settings?: VoiceSessionSettingsSection[];
  /** Shows the last two lines of the transcript above the lanes, `true` by default */
  showTranscript?: boolean;
  /** The connection failed; shown as a line with Retry above the footer */
  error?: string;
  /** Retry of the failed connection */
  onRetry?: () => void;
  /** Formats milliseconds in badges, the legend and pause labels, `1,060 ms` by default */
  formatMs?: (ms: number) => string;
  /** Overrides of the default English labels */
  labels?: Partial<VoiceSessionLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

const STAGE_ICONS: Record<VoiceLatencyStage, React.ComponentType<{ size?: number }>> = {
  endpoint: IconCircleDot,
  transcribe: IconAlignLeft,
  model: IconCpu,
  voice: IconVolume,
  network: IconWorld,
};

const STATUS_BADGE: Record<VoiceSessionStatus, AgentUiStatus> = {
  connecting: 'pending',
  listening: 'success',
  thinking: 'running',
  speaking: 'running',
  ended: 'idle',
};

function useCallElapsed(startedAt: number | undefined, running: boolean): number | undefined {
  const pausedTotal = useRef(0);
  const stoppedAt = useRef<number | null>(null);
  const [elapsed, setElapsed] = useState<number | undefined>(undefined);

  useEffect(() => {
    if (startedAt === undefined) {
      return undefined;
    }
    const measure = () =>
      setElapsed((stoppedAt.current ?? Date.now()) - startedAt - pausedTotal.current);
    if (!running) {
      if (stoppedAt.current === null) {
        stoppedAt.current = Date.now();
      }
      measure();
      return undefined;
    }
    if (stoppedAt.current !== null) {
      pausedTotal.current += Date.now() - stoppedAt.current;
      stoppedAt.current = null;
    }
    measure();
    const id = window.setInterval(measure, 1000);
    return () => window.clearInterval(id);
  }, [startedAt, running]);

  return startedAt === undefined ? undefined : elapsed;
}

function lastSaidLine(turns: VoiceTurn[]): VoiceTurn | undefined {
  return [...turns]
    .reverse()
    .find(
      (turn) => turn.spokenWords === undefined || turn.spokenWords >= splitWords(turn.text).length
    );
}

type TranscriptAnchor = 'start' | 'said' | 'end';

interface TranscriptView {
  shift: number;
  cutStart: boolean;
  cutEnd: boolean;
}

function measureTranscript(
  box: HTMLElement,
  content: HTMLElement,
  anchor: TranscriptAnchor
): TranscriptView {
  const room = box.clientHeight;
  const full = content.getBoundingClientRect().height;
  const overflow = Math.max(0, full - room);
  let shift = 0;
  if (overflow > 1 && anchor === 'end') {
    shift = overflow;
  } else if (overflow > 1 && anchor === 'said') {
    const said = content.querySelectorAll('[data-said]');
    const last = said[said.length - 1];
    if (last) {
      const bottom = last.getBoundingClientRect().bottom - content.getBoundingClientRect().top;
      shift = Math.min(overflow, Math.max(0, bottom - room));
    }
  }
  shift = Math.round(shift);
  return { shift, cutStart: shift > 0, cutEnd: overflow - shift > 1 };
}

function TranscriptText({
  anchor,
  children,
}: {
  anchor: TranscriptAnchor;
  children: React.ReactNode;
}) {
  const outer = useElementSize();
  const inner = useElementSize();
  const box = useRef<HTMLSpanElement>(null);
  const content = useRef<HTMLSpanElement>(null);
  const outerRef = useMergedRef(outer.ref, box);
  const innerRef = useMergedRef(inner.ref, content);
  const [view, setView] = useState<TranscriptView>({ shift: 0, cutStart: false, cutEnd: false });

  useIsomorphicEffect(() => {
    if (!box.current || !content.current) {
      return;
    }
    const next = measureTranscript(box.current, content.current, anchor);
    setView((current) =>
      current.shift === next.shift &&
      current.cutStart === next.cutStart &&
      current.cutEnd === next.cutEnd
        ? current
        : next
    );
  });

  return (
    <span
      ref={outerRef}
      className={classes.text}
      data-anchor={anchor}
      data-cut-start={view.cutStart || undefined}
      data-cut-end={view.cutEnd || undefined}
    >
      <span
        ref={innerRef}
        className={classes.textInner}
        style={
          view.shift > 0
            ? ({ '--vs-text-shift': `${view.shift}px` } as React.CSSProperties)
            : undefined
        }
      >
        {children}
      </span>
    </span>
  );
}

function transcriptAnchor(turn: VoiceTurn, spoken: number, total: number): TranscriptAnchor {
  if (turn.interrupted) {
    return 'end';
  }
  return spoken < total ? 'said' : 'start';
}

/** Live voice call with an agent: transcript, both voices as lanes with the pause measured, and voice-to-voice latency against a budget */
export const VoiceSession = memo(function VoiceSession({
  agent,
  person: personProp,
  title,
  subtitle,
  status,
  turns = [],
  levels,
  initialLevels,
  startedAt,
  budgetMs = 800,
  paused: pausedProp,
  defaultPaused = false,
  onPausedChange,
  onBargeIn,
  mic,
  settings,
  showTranscript = true,
  error,
  onRetry,
  formatMs = formatVoiceMs,
  labels: labelsProp,
  className,
  style,
}: VoiceSessionProps) {
  const labels = { ...DEFAULT_VOICE_SESSION_LABELS, ...labelsProp };
  const [paused, setPaused] = useUncontrolled({
    value: pausedProp,
    defaultValue: defaultPaused,
    finalValue: false,
    onChange: onPausedChange,
  });
  const [hot, setHot] = useState<VoiceLatencyStage | null>(null);
  const ended = status === 'ended';
  const running = !paused && !ended;
  const elapsed = useCallElapsed(startedAt, running);

  const agentName = agent.displayName || agent.name;
  const person = personProp ?? { name: labels.you };
  const summary = summarizeVoiceSession(turns);
  const measuredTotal = summary.measured ? turnResponseMs(summary.measured) : undefined;
  const layout =
    measuredTotal !== undefined
      ? layoutLatency(summary.measured?.latency, measuredTotal, budgetMs)
      : undefined;
  const waiting = status === 'thinking';
  const ownFormat = formatMs !== formatVoiceMs;
  let bigValue = labels.noValue;
  if (measuredTotal !== undefined) {
    bigValue = ownFormat ? formatMs(measuredTotal) : formatVoiceNumber(measuredTotal);
  }
  const showTurn = status !== 'connecting' || summary.personTurns > 0;
  const said = lastSaidLine(turns);

  let badgeStatus: AgentUiStatus = STATUS_BADGE[status];
  let badgeLabel = labels[status];
  if (error && !ended) {
    badgeStatus = 'error';
    badgeLabel = labels.disconnected;
  } else if (paused && !ended) {
    badgeStatus = 'idle';
    badgeLabel = labels.paused;
  }

  let budgetBadge: React.ReactNode = null;
  if (waiting && layout) {
    budgetBadge = <StatusBadge status="idle" label={labels.measuring} withIcon={false} size="sm" />;
  } else if (layout) {
    budgetBadge =
      layout.delta > 0 ? (
        <StatusBadge
          status="error"
          label={labels.over(formatMs(layout.delta))}
          withIcon={false}
          size="sm"
        />
      ) : (
        <StatusBadge
          status="success"
          label={labels.under(formatMs(-layout.delta))}
          withIcon={false}
          size="sm"
        />
      );
  }

  const agentMark = <AgentAvatar agent={agent} size={16} className={classes.mark} />;
  const personMark = (
    <Avatar
      src={person.avatarUrl}
      name={person.name}
      size={16}
      radius="xl"
      color="initials"
      className={classes.mark}
      aria-hidden
    />
  );
  const speaker = (turn: VoiceTurn) => (
    <span className={classes.speaker}>
      {turn.speaker === 'agent' ? agentMark : personMark}
      <span className={classes.speakerName}>
        {turn.speaker === 'agent' ? agentName : person.name}
      </span>
    </span>
  );

  const stats: { key: string; icon: React.ReactNode; text: string; label?: string }[] = [];
  if (elapsed !== undefined) {
    stats.push({
      key: 'time',
      icon: <IconClock />,
      text: formatCallTime(elapsed),
      label: `${labels.callTime} ${formatCallTime(elapsed)}`,
    });
  }
  stats.push({ key: 'turns', icon: <IconMessage />, text: labels.turns(summary.personTurns) });
  if (summary.medianMs !== undefined) {
    stats.push({
      key: 'p50',
      icon: <IconGauge />,
      text: labels.median(formatMs(summary.medianMs)),
    });
  }

  const latencyParts =
    layout?.segments
      .map((segment) => `${labels[segment.stage]} ${formatMs(segment.ms)}`)
      .join(', ') ?? '';

  return (
    <Paper
      component="section"
      variant="card"
      className={cx(classes.root, className)}
      style={
        agent.color
          ? ({
              ...style,
              '--vs-agent-color': `light-dark(var(--mantine-color-${agent.color}-filled), var(--mantine-color-${agent.color}-4))`,
            } as React.CSSProperties)
          : style
      }
      aria-label={labels.region(agentName)}
      data-status={status}
      data-paused={(paused && !ended) || undefined}
    >
      <header className={classes.header}>
        {agentMark}
        <Text component="h3" className={classes.title} title={title ?? agentName}>
          {title ?? agentName}
        </Text>
        {subtitle && (
          <Text component="span" className={classes.subtitle} title={subtitle}>
            {subtitle}
          </Text>
        )}
        {settings && settings.length > 0 && (
          <Menu position="bottom-end" withinPortal>
            <Menu.Target>
              <ActionIcon
                variant="subtle"
                color="gray"
                size="sm"
                className={classes.settings}
                aria-label={labels.settings}
              >
                <IconAdjustmentsHorizontal size={16} />
              </ActionIcon>
            </Menu.Target>
            <Menu.Dropdown aria-label={labels.settings} className={classes.menu}>
              {settings.map((section, sectionIndex) => (
                <Fragment key={section.title ?? sectionIndex}>
                  {sectionIndex > 0 && <Menu.Divider />}
                  {section.title && <Menu.Label>{section.title}</Menu.Label>}
                  {section.items.map((item) => {
                    const checkable = item.checked !== undefined;
                    const role = section.exclusive ? 'menuitemradio' : 'menuitemcheckbox';
                    return (
                      <Menu.Item
                        key={item.id}
                        leftSection={item.icon}
                        rightSection={
                          checkable ? (
                            <IconCheck
                              size={16}
                              className={classes.check}
                              data-checked={item.checked || undefined}
                              aria-hidden
                            />
                          ) : undefined
                        }
                        closeMenuOnClick={!checkable}
                        onClick={item.onSelect}
                        renderRoot={
                          checkable
                            ? (props) => (
                                <button
                                  type="button"
                                  {...props}
                                  role={role}
                                  aria-checked={item.checked}
                                />
                              )
                            : undefined
                        }
                      >
                        {item.label}
                      </Menu.Item>
                    );
                  })}
                </Fragment>
              ))}
            </Menu.Dropdown>
          </Menu>
        )}
      </header>
      <Divider className={classes.headerRule} />

      <div className={classes.panel}>
        <div className={classes.turnRow}>
          {showTurn && <span className={classes.turn}>{labels.turn(summary.turnNumber)}</span>}
          <StatusBadge
            status={badgeStatus}
            label={badgeLabel}
            withIcon={false}
            size="sm"
            role="status"
          />
        </div>

        {showTranscript && (
          <div className={classes.words}>
            {summary.exchange.length === 0 ? (
              <p className={classes.hint}>{labels.emptyTranscript}</p>
            ) : (
              summary.exchange.map((turn) => {
                const words = splitWords(turn.text);
                const spoken = turn.spokenWords ?? words.length;
                return (
                  <div key={turn.id} className={classes.line} data-speaker={turn.speaker}>
                    {speaker(turn)}
                    <TranscriptText anchor={transcriptAnchor(turn, spoken, words.length)}>
                      {words.map((word, index) => (
                        <span
                          key={index}
                          className={classes.word}
                          data-said={index < spoken || undefined}
                        >
                          {word}
                        </span>
                      ))}
                      {turn.interrupted && (
                        <Badge size="xs" className={classes.cut}>
                          {labels.interrupted}
                        </Badge>
                      )}
                    </TranscriptText>
                  </div>
                );
              })
            )}
          </div>
        )}

        <VoiceLanes
          levels={levels}
          initialLevels={initialLevels}
          status={status}
          running={running}
          turns={turns}
          budgetMs={budgetMs}
          personName={
            <>
              {personMark}
              <span className={classes.laneLabel}>{person.name}</span>
            </>
          }
          agentName={
            <>
              {agentMark}
              <span className={classes.laneLabel}>{agentName}</span>
            </>
          }
          labels={labels}
          formatMs={formatMs}
        />
      </div>

      <Divider />

      <div className={classes.latency} data-waiting={waiting || undefined}>
        <div className={classes.bigRow}>
          <span className={classes.big}>
            <b className={classes.bigValue}>{bigValue}</b>
            {measuredTotal !== undefined && !ownFormat && (
              <span className={classes.bigUnit}>{labels.unit}</span>
            )}
            <span className={classes.bigLabel}>{labels.voiceToVoice}</span>
          </span>
          {budgetBadge}
        </div>
        <div
          className={classes.bar}
          role="img"
          aria-label={
            layout
              ? labels.latencyBar(formatMs(layout.total), formatMs(budgetMs), latencyParts)
              : labels.waitingForAnswer
          }
        >
          {layout?.segments.map((segment) => (
            <span
              key={segment.stage}
              className={classes.segment}
              data-stage={segment.stage}
              data-dim={(hot !== null && hot !== segment.stage) || undefined}
              style={{ width: `calc(${segment.width}% - ${2 - 2 / layout.segments.length}px)` }}
            />
          ))}
          {layout && (
            <i className={classes.budget} style={{ insetInlineStart: `${layout.budgetAt}%` }} />
          )}
        </div>
        {layout ? (
          <ul className={classes.legend}>
            {layout.segments.map((segment) => {
              const Icon = STAGE_ICONS[segment.stage];
              return (
                <li
                  key={segment.stage}
                  className={classes.legendItem}
                  data-stage={segment.stage}
                  data-hot={hot === segment.stage || undefined}
                  data-dim={(hot !== null && hot !== segment.stage) || undefined}
                  onMouseEnter={() => setHot(segment.stage)}
                  onMouseLeave={() => setHot(null)}
                >
                  <span className={classes.legendLabel} aria-hidden>
                    <span className={classes.legendIcon}>
                      <Icon size={16} />
                    </span>
                    <span className={classes.legendText}>{labels[segment.stage]}</span>
                  </span>
                  <span className={classes.legendValue} aria-hidden>
                    {formatMs(segment.ms)}
                  </span>
                  <VisuallyHidden>
                    {labels.stagePart(labels[segment.stage], formatMs(segment.ms), segment.share)}
                  </VisuallyHidden>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className={classes.wait}>{labels.waitingForAnswer}</p>
        )}
      </div>

      {error && (
        <div className={classes.error}>
          <ErrorMessage layout="row" message={error} onRetry={onRetry} fullWidth />
        </div>
      )}

      <Divider />

      <footer className={classes.footer}>
        <div className={classes.stats}>
          {stats.map((stat) => (
            <Badge
              key={stat.key}
              size="sm"
              variant="light"
              color="gray"
              className={classes.stat}
              classNames={{ section: classes.statIcon }}
              leftSection={stat.icon}
              aria-label={stat.label}
            >
              {stat.text}
            </Badge>
          ))}
        </div>
        {!ended && (mic || onPausedChange || onBargeIn) && (
          <div className={classes.actions}>
            {mic && (
              <MicButton
                state={mic.state}
                level={mic.level}
                onToggle={mic.onToggle}
                labels={mic.labels}
                className={classes.mic}
              />
            )}
            {onPausedChange && (
              <Button
                size="sm"
                variant="default"
                className={classes.action}
                leftSection={paused ? <IconPlayerPlay size={16} /> : <IconPlayerPause size={16} />}
                onClick={() => setPaused(!paused)}
              >
                {paused ? labels.resumeCall : labels.pauseCall}
              </Button>
            )}
            {onBargeIn && (
              <Button
                size="sm"
                className={classes.action}
                leftSection={<IconMicrophone size={16} />}
                onClick={onBargeIn}
              >
                {labels.bargeIn}
              </Button>
            )}
          </div>
        )}
      </footer>

      <VisuallyHiddenStatus>
        {said ? labels.said(said.speaker === 'agent' ? agentName : person.name, said.text) : null}
      </VisuallyHiddenStatus>
    </Paper>
  );
});

VoiceSession.displayName = 'VoiceSession';
