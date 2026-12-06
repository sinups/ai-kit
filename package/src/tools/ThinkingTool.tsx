import React, { memo, useMemo, useRef, useState } from 'react';
import { ScrollArea, UnstyledButton } from '@mantine/core';
import { IconWorldSearch } from '@tabler/icons-react';
import { useAnimationTime } from '../hooks/use-animation-clock';
import { useToolComplete } from '../hooks/use-tool-complete';
import { useChatLabels } from '../labels/chat-labels';
import { Markdown } from '../Markdown/Markdown';
import { StatusMark } from '../primitives/StatusMark/StatusMark';
import { ToolRowBase } from '../ToolRowBase/ToolRowBase';
import type { ToolPart } from '../types';
import type { StepState, ToolCallStep } from '../types/timeline';
import { cx } from '../utils/cx';
import { formatElapsedTime } from '../utils/format-elapsed';
import { useFirstSeen } from './tool-presentation';
import { ToolActivity } from './ToolActivity';
import { getReportedRunDuration } from './use-elapsed';
import { noopComplete, useToolStep } from './use-tool-step';
import classes from './ThinkingTool.module.css';

export interface ThinkingToolLabels {
  /** Row while the model thinks, `Thinking` by default */
  thinking: string;
  /** Row once the thought is complete, gets the duration or an empty string, `Thought for 4s` by default */
  thought: (duration: string) => string;
  /** Closing line of the opened steps once the thought is complete, shown in the modern look, `Finished thinking` by default */
  finished?: string;
  /** First step of the opened reasoning when `sources` are passed, `Searched` by default */
  searched?: string;
  /** Chip that shows the sources hidden past `maxSources`, `+3 more` by default */
  moreSources?: (count: number) => string;
  /** Accessible name of the list of sources, `Sources` by default */
  sourcesList?: string;
}

export const DEFAULT_THINKING_TOOL_LABELS: ThinkingToolLabels = {
  thinking: 'Thinking',
  thought: (duration) => (duration ? `Thought for ${duration}` : 'Thought'),
  finished: 'Finished thinking',
  searched: 'Searched',
  moreSources: (count) => `+${count} more`,
  sourcesList: 'Sources',
};

export interface ThinkingSource {
  /** Stable key of the chip, the title is used when it is missing */
  id?: string;
  /** Text of the chip, for example `Slack – #team-offsite` */
  title: string;
  /** Address the chip opens in a new tab; without it the chip is plain text */
  href?: string;
  /** Icon before the title, for example the favicon of the source */
  icon?: React.ReactNode;
}

const DEFAULT_MAX_SOURCES = 4;

export function normalizeThinkingSources(value: unknown): ThinkingSource[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.flatMap((item): ThinkingSource[] => {
    if (typeof item === 'string') {
      return item.trim() ? [{ title: item }] : [];
    }
    if (!item || typeof item !== 'object') {
      return [];
    }
    const { id, title, href, url } = item as Record<string, unknown>;
    const link = typeof href === 'string' ? href : typeof url === 'string' ? url : undefined;
    const text = typeof title === 'string' && title.trim() ? title : link;
    if (!text) {
      return [];
    }
    return [{ id: typeof id === 'string' ? id : undefined, title: text, href: link }];
  });
}

export interface ThinkingCollapsedProps {
  /** Timeline step describing the tool call */
  step: ToolCallStep;
  /** Animation state of the step, the card shows shimmer while `animating` */
  state: StepState;
  /** Called once `step.duration` elapses while animating */
  onComplete: () => void;
  /** How long the thought took, formatted; the finished row names it when set */
  duration?: string;
  /** How long the model has been thinking, formatted; shown at the end of the row while it thinks */
  elapsed?: string;
  /** Initial expanded state in uncontrolled mode */
  defaultOpen?: boolean;
  /** Controlled expanded state */
  expanded?: boolean;
  /** Called when the row is toggled */
  onToggleExpand?: () => void;
  /** Sources the model searched, shown as a `Searched` step with chips before the reasoning */
  sources?: ThinkingSource[];
  /** How many source chips show before the `+N more` chip, `4` by default */
  maxSources?: number;
  /** Overrides of the default English labels */
  labels?: Partial<ThinkingToolLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

const LIST_ITEM = /^ {0,3}(?:[-*+]|\d{1,9}[.)])(?:\s|$)/;
const LINK_DEFINITION = /^ {0,3}\[[^\]]+\]:\s*\S/;
const FENCE = /^\s*(```|~~~)/;

function continuesList(previous: string | undefined, block: string): boolean {
  if (previous === undefined || !LIST_ITEM.test(previous)) {
    return false;
  }
  return LIST_ITEM.test(block) || /^(?: {2,}|\t)\S/.test(block);
}

export function splitThoughtSteps(text: string): string[] {
  const blocks: string[] = [];
  const definitions: string[] = [];
  let current: string[] = [];
  let inFence = false;
  const flush = () => {
    if (current.length > 0) {
      blocks.push(current.join('\n'));
    }
    current = [];
  };
  for (const line of text.split('\n')) {
    if (FENCE.test(line)) {
      inFence = !inFence;
    }
    if (!inFence && line.trim() === '') {
      flush();
      continue;
    }
    if (!inFence && current.length === 0 && LINK_DEFINITION.test(line)) {
      definitions.push(line);
      continue;
    }
    current.push(line);
  }
  flush();

  const steps: string[] = [];
  for (const block of blocks) {
    if (continuesList(steps[steps.length - 1], block)) {
      steps[steps.length - 1] += `\n\n${block}`;
    } else {
      steps.push(block);
    }
  }
  if (definitions.length === 0) {
    return steps;
  }
  const tail = definitions.join('\n');
  return steps.map((step) =>
    step.includes('[') && !FENCE.test(step) ? `${step}\n\n${tail}` : step
  );
}

const MARK_DIAGONAL = [0, 1, 2, 1, 2, 3, 2, 3, 4];

function ThinkingMark({ active, settled }: { active: boolean; settled: boolean }) {
  return (
    <svg
      className={classes.mark}
      data-active={active || undefined}
      data-settled={settled || undefined}
      viewBox="0 0 12 12"
      aria-hidden="true"
      data-part="thinking-mark"
    >
      {MARK_DIAGONAL.map((diagonal, index) => (
        <rect
          key={index}
          x={(index % 3) * 4 + 0.5}
          y={Math.floor(index / 3) * 4 + 0.5}
          width="3"
          height="3"
          rx="0.8"
          style={
            {
              '--thinking-mark-diagonal': diagonal,
              '--thinking-mark-column': (index % 3) - 1,
              '--thinking-mark-row': Math.floor(index / 3) - 1,
            } as React.CSSProperties
          }
        />
      ))}
    </svg>
  );
}

function SourceChip({ source }: { source: ThinkingSource }) {
  const content = (
    <>
      {source.icon && (
        <span className={classes.sourceIcon} aria-hidden="true">
          {source.icon}
        </span>
      )}
      <span className={classes.sourceTitle}>{source.title}</span>
    </>
  );
  return source.href ? (
    <a
      className={classes.source}
      href={source.href}
      target="_blank"
      rel="noopener noreferrer"
      title={source.title}
    >
      {content}
    </a>
  ) : (
    <span className={classes.source} title={source.title}>
      {content}
    </span>
  );
}

function SourcesStep({
  sources,
  maxSources,
  labels,
}: {
  sources: ThinkingSource[];
  maxSources: number;
  labels: ThinkingToolLabels;
}) {
  const [showAll, setShowAll] = useState(false);
  const listRef = useRef<HTMLUListElement>(null);
  const limit = Math.max(0, Math.floor(maxSources));
  const hidden = showAll ? 0 : Math.max(0, sources.length - limit);
  const visible = hidden > 0 ? sources.slice(0, limit) : sources;
  return (
    <li className={classes.step} data-kind="sources">
      <IconWorldSearch className={classes.sourcesMark} aria-hidden="true" />
      <div className={classes.sourcesLabel}>
        {labels.searched ?? DEFAULT_THINKING_TOOL_LABELS.searched}
      </div>
      <ul
        ref={listRef}
        className={classes.sources}
        aria-label={labels.sourcesList ?? DEFAULT_THINKING_TOOL_LABELS.sourcesList}
        tabIndex={-1}
      >
        {visible.map((source, index) => (
          <li key={source.id ?? `${index}-${source.title}`} className={classes.sourceItem}>
            <SourceChip source={source} />
          </li>
        ))}
        {hidden > 0 && (
          <li className={classes.sourceItem}>
            <UnstyledButton
              className={classes.source}
              data-more
              onClick={() => {
                setShowAll(true);
                requestAnimationFrame(() => listRef.current?.focus());
              }}
            >
              {(labels.moreSources ?? DEFAULT_THINKING_TOOL_LABELS.moreSources!)(hidden)}
            </UnstyledButton>
          </li>
        )}
      </ul>
    </li>
  );
}

function ThoughtSteps({
  text,
  live,
  labels,
  sources,
  maxSources,
}: {
  text: string;
  live: boolean;
  labels: ThinkingToolLabels;
  sources: ThinkingSource[];
  maxSources: number;
}) {
  const steps = splitThoughtSteps(text);
  const withSources = sources.length > 0;
  return (
    <div
      className={classes.log}
      data-single={(!withSources && steps.length < 2) || undefined}
      data-live={live || undefined}
    >
      <ScrollArea.Autosize mah={320} type="auto" offsetScrollbars="present">
        <ol className={classes.steps}>
          {withSources && <SourcesStep sources={sources} maxSources={maxSources} labels={labels} />}
          {steps.map((step, index) => {
            const active = live && index === steps.length - 1;
            return (
              <li key={index} className={classes.step} data-active={active || undefined}>
                <span className={classes.dot} aria-hidden="true" />
                <Markdown content={step} className={classes.text} streaming={active} />
              </li>
            );
          })}
        </ol>
      </ScrollArea.Autosize>
      <div className={classes.finished} aria-hidden="true" data-part="thinking-finished">
        <StatusMark status={live ? 'queued' : 'success'} className={classes.finishedMark} />
        {labels.finished ?? DEFAULT_THINKING_TOOL_LABELS.finished}
      </div>
    </div>
  );
}

/** "Thinking" / "Thought" row that expands to reveal the reasoning text */
export function ThinkingCollapsed({
  step,
  state,
  onComplete,
  duration = '',
  elapsed,
  defaultOpen,
  expanded,
  onToggleExpand,
  sources = [],
  maxSources = DEFAULT_MAX_SOURCES,
  labels: labelsProp,
  className,
  style,
}: ThinkingCollapsedProps) {
  const live = state === 'animating';
  useToolComplete(live, step.duration, onComplete);
  const [seenLive, setSeenLive] = useState(live);
  if (live && !seenLive) {
    setSeenLive(true);
  }
  const labels: ThinkingToolLabels = {
    ...DEFAULT_THINKING_TOOL_LABELS,
    ...useChatLabels('thinkingTool'),
    ...labelsProp,
  };
  const completeLabel = labels.thought(duration);

  return (
    <ToolRowBase
      icon={<ThinkingMark active={live} settled={seenLive && !live} />}
      shimmerLabel={labels.thinking}
      completeLabel={completeLabel}
      isAnimating={live}
      announcement={seenLive && !live ? completeLabel : ''}
      trailingContent={elapsed ? <ToolActivity elapsed={elapsed} /> : undefined}
      expandable={!!step.thoughtContent || sources.length > 0}
      defaultOpen={defaultOpen}
      expanded={expanded}
      onToggleExpand={onToggleExpand}
      className={cx(classes.root, className)}
      style={style}
    >
      <ThoughtSteps
        text={step.thoughtContent ?? ''}
        live={live}
        labels={labels}
        sources={sources}
        maxSources={maxSources}
      />
    </ToolRowBase>
  );
}

export interface ThinkingToolProps {
  /**
   * Tool part in AI SDK v5 shape, `input.thought` or string output is the reasoning text. A thought
   * restored from history is timed by the host: `callProviderMetadata.custom.startedAt` with
   * `durationMs` or `endedAt`
   */
  part?: ToolPart;
  /** Timeline step, used together with `state` and `onComplete` instead of `part` */
  step?: ToolCallStep;
  /** Animation state of the step */
  state?: StepState;
  /** Called once `step.duration` elapses while animating */
  onComplete?: () => void;
  /** Initial expanded state in uncontrolled mode */
  defaultOpen?: boolean;
  /** Controlled expanded state; flip it yourself in `onToggleExpand` */
  expanded?: boolean;
  /** Called when the row is pressed, without the next state: with `expanded` set, negate it here */
  onToggleExpand?: () => void;
  /**
   * Sources the model searched, shown as a `Searched` step with chips before the reasoning;
   * `part.input.sources` (strings or `{ title, href | url }`) is used when omitted
   */
  sources?: ThinkingSource[];
  /** How many source chips show before the `+N more` chip, `4` by default */
  maxSources?: number;
  /** Overrides of the default English labels */
  labels?: Partial<ThinkingToolLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

/**
 * Accepts either a `tool-Thinking` part or an explicit timeline step. A part is timed from its first
 * render to the moment it completes, so the finished row reads `Thought for 4s`.
 */
export const ThinkingTool = memo(function ThinkingTool({
  part,
  step: externalStep,
  state: externalState,
  onComplete: externalOnComplete,
  defaultOpen,
  expanded,
  onToggleExpand,
  sources: sourcesProp,
  maxSources,
  labels,
  className,
  style,
}: ThinkingToolProps) {
  const fromPart = useToolStep(
    externalStep && externalState && externalOnComplete ? undefined : part,
    'Thinking',
    'thinking'
  );
  const isThinking = fromPart?.stepState === 'animating';
  const firstSeen = useFirstSeen();
  const callId = part?.toolCallId;
  const startedAt = firstSeen(callId);
  const finishedAt = isThinking || !fromPart ? undefined : firstSeen(callId, ':done');
  // A thought seen while it ran was marked before it finished; one restored from history gets its
  // mark only now, so the reports of the host stand in for the time it was never measured here.
  const liveAt = firstSeen(callId, ':live');
  const reported =
    part && finishedAt !== undefined && liveAt >= finishedAt
      ? getReportedRunDuration([part])
      : undefined;
  const now = useAnimationTime({
    intervalMs: 1000,
    active: isThinking,
    respectReducedMotion: false,
  });
  const units = useChatLabels('durationUnits');
  const partSources = (part?.input as { sources?: unknown } | undefined)?.sources;
  const sources = useMemo(
    () => sourcesProp ?? normalizeThinkingSources(partSources),
    [sourcesProp, partSources]
  );

  const external = externalStep && externalState && externalOnComplete;
  if (!external && !fromPart) {
    return null;
  }

  return (
    <ThinkingCollapsed
      step={external ? externalStep : fromPart!.step}
      state={external ? externalState : fromPart!.stepState}
      onComplete={external ? externalOnComplete : noopComplete}
      elapsed={isThinking ? formatElapsedTime(now - startedAt, units) : undefined}
      duration={
        external || finishedAt === undefined
          ? undefined
          : formatElapsedTime(reported ?? finishedAt - startedAt, units)
      }
      defaultOpen={defaultOpen}
      expanded={expanded}
      onToggleExpand={onToggleExpand}
      sources={sources}
      maxSources={maxSources}
      labels={labels}
      className={className}
      style={style}
    />
  );
});

ThinkingTool.displayName = 'ThinkingTool';
