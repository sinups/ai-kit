import React, { memo, useCallback, useId, useLayoutEffect, useRef, useState } from 'react';
import {
  ActionIcon,
  Anchor,
  Badge,
  Box,
  Button,
  Divider,
  Highlight,
  Popover,
  RingProgress,
  Skeleton,
  ThemeIcon,
  UnstyledButton,
  VisuallyHidden,
} from '@mantine/core';
import { useElementSize, useReducedMotion, useUncontrolled } from '@mantine/hooks';
import {
  IconAlignLeft,
  IconCheck,
  IconFileText,
  IconPlayerStopFilled,
  IconQuote,
  IconWorld,
  IconZoomIn,
  type Icon,
} from '@tabler/icons-react';
import type { AgentDefinition } from '../agents/types';
import { AgentAvatar } from '../agents/AgentAvatar/AgentAvatar';
import { ErrorMessage } from '../ErrorMessage/ErrorMessage';
import { ModelBadge } from '../input/ModelPicker';
import { StatusBadge } from '../primitives/StatusBadge/StatusBadge';
import { StatusMark } from '../primitives/StatusMark/StatusMark';
import { TaskElapsed } from '../tasks/TaskMeta';
import type { ModelOption } from '../types';
import { cx } from '../utils/cx';
import { isSafeHttpUrl } from '../utils/safe-url';
import {
  DEFAULT_RESEARCH_PROGRESS_LABELS,
  getActiveIds,
  getCitingSections,
  getResearchTotals,
  getSourceDomain,
  type ResearchProgressLabelOverrides,
  type ResearchProgressLabels,
  type ResearchSection,
  type ResearchSource,
  type ResearchStatus,
} from './research-progress';
import classes from './ResearchProgress.module.css';

const MAX_CITE_TILES = 3;

type Timestamp = number | Date;

export interface ResearchProgressProps {
  /** What the agent was asked; it names the card for screen readers */
  question?: string;
  /** The agent that researches */
  agent: Pick<AgentDefinition, 'name' | 'displayName' | 'color' | 'icon'>;
  /** Model the agent runs on, shown after its name */
  model?: ModelOption;
  /** Sources in the order the agent found them */
  sources: ResearchSource[];
  /** Sections of the report, in order */
  sections: ResearchSection[];
  /** State of the whole run, `running` by default */
  status?: ResearchStatus;
  /** When the run started; the header shows the elapsed time from it */
  startedAt?: Timestamp;
  /** When the run ended; the elapsed time stops there */
  endedAt?: Timestamp;
  /** Message shown under the header when `status` is `error` */
  error?: string;
  /** Shows Stop while the run is going */
  onStop?: () => void;
  /** Shows Retry next to the error */
  onRetry?: () => void;
  /** Shows Open report at the end of the footer once the run is done */
  onOpen?: () => void;
  /** Shows Dig deeper on every section that is not written yet, while the run is going */
  onDeeper?: (sectionId: string) => void;
  /** Id of the source whose card is open (controlled) */
  openSource?: string | null;
  /** Id of the source whose card is open at first (uncontrolled) */
  defaultOpenSource?: string | null;
  /** Called when a source card opens or closes */
  onOpenSourceChange?: (sourceId: string | null) => void;
  /** The source list is never shorter than this many rows, `4` by default */
  rows?: number;
  /** Overrides of the default English labels */
  labels?: ResearchProgressLabelOverrides;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

function SourceTile({ source, size }: { source: ResearchSource; size?: number }) {
  return (
    <ThemeIcon variant="tile" size={size} className={classes.tile} aria-hidden>
      {source.icon ?? <IconWorld className={classes.globe} />}
    </ThemeIcon>
  );
}

function SourceState({
  source,
  labels,
  running,
}: {
  source: ResearchSource;
  labels: ResearchProgressLabels;
  running: boolean;
}) {
  if (source.status === 'read') {
    return <IconCheck className={classes.check} aria-hidden />;
  }
  if (source.status === 'reading' && running) {
    return <StatusMark status="running" size={14} className={classes.spin} />;
  }
  if (source.status === 'failed') {
    return <StatusMark status="error" size={12} />;
  }
  if (source.status === 'skipped') {
    return (
      <span className={classes.skipped} aria-hidden>
        {labels.skipped}
      </span>
    );
  }
  return null;
}

function Stat({
  icon: StatIcon,
  label,
  value,
  valueKey,
}: {
  icon: Icon;
  label: string;
  value: React.ReactNode;
  valueKey: string;
}) {
  return (
    <span className={classes.stat}>
      <StatIcon className={classes.statIcon} aria-hidden />
      <span className={classes.statLabel}>{label}</span>
      <span className={classes.statValue} key={valueKey}>
        {value}
      </span>
    </span>
  );
}

function wirePath(x1: number, y1: number, x2: number, y2: number): string {
  const mid = (x1 + x2) / 2;
  const dy = y2 - y1;
  if (Math.abs(dy) < 1) {
    return `M ${x1} ${y1} H ${x2}`;
  }
  const r = Math.min(6, Math.abs(dy) / 2, Math.abs(x2 - x1) / 2);
  const dir = Math.sign(dy);
  return [
    `M ${x1} ${y1}`,
    `H ${mid - r}`,
    `Q ${mid} ${y1} ${mid} ${y1 + dir * r}`,
    `V ${y2 - dir * r}`,
    `Q ${mid} ${y2} ${mid + r} ${y2}`,
    `H ${x2}`,
  ].join(' ');
}

type Wire = { d: string; x1: number; y1: number; x2: number; y2: number };

/** Deep research run: the sources the agent finds, the report it writes section by section and the totals */
export const ResearchProgress = memo(function ResearchProgress({
  question,
  agent,
  model,
  sources,
  sections,
  status = 'running',
  startedAt,
  endedAt,
  error,
  onStop,
  onRetry,
  onOpen,
  onDeeper,
  openSource,
  defaultOpenSource,
  onOpenSourceChange,
  rows = 4,
  labels: labelsProp,
  className,
  style,
}: ResearchProgressProps) {
  const labels: ResearchProgressLabels = {
    ...DEFAULT_RESEARCH_PROGRESS_LABELS,
    ...labelsProp,
    sourceState: { ...DEFAULT_RESEARCH_PROGRESS_LABELS.sourceState, ...labelsProp?.sourceState },
    sectionState: { ...DEFAULT_RESEARCH_PROGRESS_LABELS.sectionState, ...labelsProp?.sectionState },
  };
  const fmt = labels.formatNumber;
  const id = useId();
  const reduceMotion = useReducedMotion();
  const [opened, setOpened] = useUncontrolled<string | null>({
    value: openSource,
    defaultValue: defaultOpenSource,
    finalValue: null,
    onChange: onOpenSourceChange,
  });
  const [initialSources] = useState(() => new Set(sources.map((source) => source.id)));
  const [initialCites] = useState(
    () =>
      new Set(
        sections.flatMap((section) => (section.cites ?? []).map((cite) => `${section.id}:${cite}`))
      )
  );
  const [initialDone] = useState(
    () => new Set(sections.filter((section) => section.status === 'done').map((s) => s.id))
  );
  const [focusId, setFocusId] = useState<string | null>(null);
  const [trapId, setTrapId] = useState<string | null>(null);
  if (trapId !== null && opened !== trapId) {
    setTrapId(null);
  }
  const { ref: rootRef, width } = useElementSize<HTMLElement>();
  const bodyRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const sourceRefs = useRef(new Map<string, HTMLButtonElement>());
  const sectionRefs = useRef(new Map<string, HTMLLIElement>());
  const [wire, setWire] = useState<Wire | null>(null);
  const [more, setMore] = useState(false);

  const running = status === 'running';
  const agentName = agent.displayName || agent.name;
  const totals = getResearchTotals(sources, sections);
  const active = getActiveIds(sources, sections, status);
  const planning = running && sources.length === 0 && sections.length === 0;
  const sourceById = new Map(sources.map((source) => [source.id, source]));
  const activeSource = active.source ? sourceById.get(active.source) : undefined;
  const activeSection = sections.find((section) => section.id === active.section);
  const rovingId =
    (focusId && sourceById.has(focusId) ? focusId : undefined) ?? active.source ?? sources[0]?.id;

  const measureWire = useCallback(() => {
    const body = bodyRef.current;
    const list = listRef.current;
    const from = active.source ? sourceRefs.current.get(active.source) : undefined;
    const to = active.section ? sectionRefs.current.get(active.section) : undefined;
    if (list) {
      setMore(list.scrollHeight - list.scrollTop - list.clientHeight > 1);
    }
    if (!body || !list || !from || !to) {
      setWire(null);
      return;
    }
    const box = body.getBoundingClientRect();
    const view = list.getBoundingClientRect();
    const a = from.getBoundingClientRect();
    const b = to.getBoundingClientRect();
    if (box.width === 0 || b.left <= a.right) {
      setWire(null);
      return;
    }
    const x1 = Math.round(a.right - box.left + 8);
    const y1 = Math.round(
      Math.min(Math.max(a.top + a.height / 2, view.top + 6), view.bottom - 6) - box.top
    );
    const x2 = Math.round(b.left - box.left);
    const y2 = Math.round(b.top - box.top + Math.min(20, b.height / 2));
    setWire({ d: wirePath(x1, y1, x2, y2), x1, y1, x2, y2 });
  }, [active.source, active.section]);

  useLayoutEffect(() => {
    const list = listRef.current;
    const column = list?.parentElement;
    const row = list?.firstElementChild as HTMLElement | null | undefined;
    if (!list || !column) {
      return;
    }
    list.style.maxHeight = '';
    const unit = row?.offsetHeight ?? 0;
    if (unit === 0 || getComputedStyle(list).flexGrow === '0') {
      return;
    }
    const room = column.getBoundingClientRect().bottom - list.getBoundingClientRect().top;
    const whole = Math.floor(room / unit + 0.01) * unit;
    if (whole > 0 && whole < room - 0.5) {
      list.style.maxHeight = `${whole}px`;
    }
  }, [width, sources, sections, error, status]);

  useLayoutEffect(() => {
    measureWire();
  }, [measureWire, width, sources, sections, error]);

  useLayoutEffect(() => {
    const list = listRef.current;
    const row = active.source ? sourceRefs.current.get(active.source) : undefined;
    if (!list || !row || typeof list.scrollTo !== 'function') {
      return;
    }
    const unit = row.offsetHeight;
    if (unit === 0) {
      return;
    }
    const top = row.offsetTop - list.offsetTop;
    const index = Math.round(top / unit);
    const fit = Math.max(1, Math.floor(list.clientHeight / unit));
    const first = Math.ceil(list.scrollTop / unit - 0.01);
    if (index >= first && index < first + fit) {
      return;
    }
    const nextFirst = index < first ? index : Math.max(0, index - fit + 1);
    list.scrollTo({ top: nextFirst * unit, behavior: reduceMotion ? 'auto' : 'smooth' });
  }, [active.source, reduceMotion]);

  const moveFocus = (event: React.KeyboardEvent<HTMLElement>) => {
    const keys = ['ArrowDown', 'ArrowUp', 'Home', 'End'];
    if (!keys.includes(event.key) || sources.length === 0) {
      return;
    }
    event.preventDefault();
    const current = sources.findIndex((source) => source.id === rovingId);
    const last = sources.length - 1;
    const next =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? last
          : event.key === 'ArrowDown'
            ? Math.min(last, current + 1)
            : Math.max(0, current - 1);
    const nextId = sources[next].id;
    setFocusId(nextId);
    sourceRefs.current.get(nextId)?.focus();
  };

  let announcement = '';
  if (status === 'done') {
    announcement = labels.ready;
  } else if (status === 'stopped') {
    announcement = labels.stopped;
  } else if (status === 'error') {
    announcement = labels.failed;
  } else if (activeSection) {
    announcement = labels.nowWriting(activeSection.title);
  } else if (activeSource) {
    announcement = labels.nowReading(activeSource.title);
  }

  const headStatus =
    status === 'done' ? (
      <StatusBadge status="success" label={labels.ready} size="xs" withIcon={false} />
    ) : status === 'stopped' ? (
      <StatusBadge status="disabled" label={labels.stopped} size="xs" withIcon={false} />
    ) : status === 'error' ? (
      <StatusBadge status="error" label={labels.failed} size="xs" withIcon={false} />
    ) : null;

  const percent = totals.sections > 0 ? (totals.done / totals.sections) * 100 : 0;

  return (
    <Box
      component="section"
      ref={rootRef}
      className={cx(classes.root, className)}
      style={{ ...style, '--rp-rows': Math.max(1, rows) } as React.CSSProperties}
      aria-label={labels.region(question)}
      data-status={status}
    >
      <header className={classes.head}>
        <span className={classes.agent}>
          <AgentAvatar agent={agent} size="sm" className={classes.avatar} />
          <span className={classes.name} title={agentName}>
            {agentName}
          </span>
          {model && <ModelBadge models={[model]} value={model.id} className={classes.model} />}
        </span>
        <span className={classes.headEnd}>
          {startedAt !== undefined && (
            <span className={classes.time}>
              <TaskElapsed
                task={{ status: running ? 'running' : 'completed', startedAt, endedAt }}
              />
            </span>
          )}
          {headStatus}
          {running && onStop && (
            <Button
              variant="default"
              size="sm"
              className={classes.stop}
              classNames={{ section: classes.stopSection, label: classes.stopLabel }}
              leftSection={<IconPlayerStopFilled className={classes.stopIcon} aria-hidden />}
              onClick={onStop}
            >
              {labels.stop}
            </Button>
          )}
        </span>
      </header>

      {status === 'error' && error && (
        <div className={classes.error}>
          <ErrorMessage message={error} layout="row" fullWidth onRetry={onRetry} />
        </div>
      )}

      <div className={classes.body} ref={bodyRef}>
        {wire && (
          <svg className={classes.wires} aria-hidden>
            <path className={classes.wire} d={wire.d} />
            <circle className={classes.port} cx={wire.x1} cy={wire.y1} r={3} />
            <circle className={classes.port} cx={wire.x2} cy={wire.y2} r={3} />
          </svg>
        )}

        <div className={classes.column} data-column="sources">
          <div className={classes.columnHead}>
            <span id={`${id}-sources`}>{labels.sources}</span>
            {activeSource && (
              <StatusBadge status="running" label={labels.reading} size="xs" withIcon={false} />
            )}
          </div>
          {planning ? (
            <div className={classes.skeletons} aria-hidden>
              <Skeleton className={classes.sourceSkeleton} />
              <Skeleton className={classes.sourceSkeleton} />
              <Skeleton className={classes.sourceSkeleton} />
            </div>
          ) : (
            <ul
              ref={listRef}
              className={classes.sources}
              data-more={more || undefined}
              aria-labelledby={`${id}-sources`}
              onScroll={measureWire}
            >
              {sources.length === 0 && <li className={classes.empty}>{labels.noSources}</li>}
              {sources.map((source) => {
                const domain = getSourceDomain(source);
                const citing = getCitingSections(source.id, sections);
                const isOpen = opened === source.id;
                const link = source.url && isSafeHttpUrl(source.url) ? source.url : undefined;
                return (
                  <li
                    key={source.id}
                    className={classes.sourceItem}
                    data-new={!initialSources.has(source.id) || undefined}
                  >
                    <Popover
                      opened={isOpen}
                      onChange={(next) => setOpened(next ? source.id : null)}
                      onDismiss={() => setOpened(null)}
                      position="bottom-start"
                      offset={4}
                      width="target"
                      returnFocus
                      trapFocus={isOpen && trapId === source.id}
                      shadow="md"
                    >
                      <Popover.Target>
                        <UnstyledButton
                          ref={(node: HTMLButtonElement | null) => {
                            if (node) {
                              sourceRefs.current.set(source.id, node);
                            } else {
                              sourceRefs.current.delete(source.id);
                            }
                          }}
                          className={classes.source}
                          data-status={source.status}
                          data-active={source.id === active.source || undefined}
                          tabIndex={source.id === rovingId ? 0 : -1}
                          aria-label={[source.title, domain, labels.sourceState[source.status]]
                            .filter(Boolean)
                            .join(', ')}
                          aria-expanded={isOpen}
                          onFocus={() => setFocusId(source.id)}
                          onKeyDown={(event) => {
                            if (event.key === 'Escape' && isOpen) {
                              event.preventDefault();
                              setOpened(null);
                              return;
                            }
                            moveFocus(event);
                          }}
                          onClick={() => {
                            setTrapId(source.id);
                            setOpened(isOpen ? null : source.id);
                          }}
                        >
                          <SourceTile source={source} />
                          <span className={classes.sourceText}>
                            <span className={classes.sourceTitle} title={source.title}>
                              {source.title}
                            </span>
                            {domain && <span className={classes.sourceDomain}>{domain}</span>}
                          </span>
                          <span className={classes.sourceState}>
                            <SourceState source={source} labels={labels} running={running} />
                          </span>
                        </UnstyledButton>
                      </Popover.Target>
                      <Popover.Dropdown>
                        <div className={classes.cardBody}>
                          <div className={classes.cardHead}>
                            <SourceTile source={source} />
                            <span className={classes.sourceText}>
                              <span className={classes.cardTitle}>{source.title}</span>
                              {domain && <span className={classes.sourceDomain}>{domain}</span>}
                            </span>
                          </div>
                          {source.quote && (
                            <blockquote className={classes.quote}>
                              <Highlight
                                component="span"
                                highlight={source.highlight ?? []}
                                className={classes.quoteText}
                              >
                                {source.quote}
                              </Highlight>
                            </blockquote>
                          )}
                          {citing.length > 0 && (
                            <div className={classes.citedIn}>
                              <span className={classes.citedInLabel}>{labels.citedIn}</span>
                              {citing.map((section) => (
                                <Badge
                                  key={section.id}
                                  variant="light"
                                  color="gray"
                                  size="sm"
                                  className={classes.citedChip}
                                >
                                  {section.title}
                                </Badge>
                              ))}
                            </div>
                          )}
                          {link && (
                            <Anchor
                              href={link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={classes.openSource}
                            >
                              {labels.openSource}
                            </Anchor>
                          )}
                        </div>
                      </Popover.Dropdown>
                    </Popover>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className={classes.column} data-column="report">
          <div className={classes.columnHead}>
            <span className={classes.reportHead}>
              <IconFileText className={classes.reportIcon} aria-hidden />
              <span id={`${id}-report`}>{labels.report}</span>
            </span>
          </div>
          {planning ? (
            <div className={classes.skeletons}>
              <span className={classes.planning}>{labels.planning}</span>
              <Skeleton className={classes.sectionSkeleton} aria-hidden />
              <Skeleton className={classes.sectionSkeleton} aria-hidden />
            </div>
          ) : (
            <ol className={classes.sections} aria-labelledby={`${id}-report`}>
              {sections.length === 0 && <li className={classes.empty}>{labels.noSections}</li>}
              {sections.map((section, index) => {
                const cites = (section.cites ?? []).filter((cite) => sourceById.has(cite));
                const shown = cites.slice(0, MAX_CITE_TILES);
                const more = cites.length - shown.length;
                const writing = section.id === active.section;
                const line =
                  section.status === 'done'
                    ? section.summary
                    : section.status === 'failed'
                      ? labels.sectionFailed
                      : section.status === 'writing'
                        ? running
                          ? labels.writing
                          : labels.unfinished
                        : labels.waiting;
                const words = section.words ?? 0;
                const deeper = running && onDeeper && section.status !== 'done';
                return (
                  <li
                    key={section.id}
                    ref={(node) => {
                      if (node) {
                        sectionRefs.current.set(section.id, node);
                      } else {
                        sectionRefs.current.delete(section.id);
                      }
                    }}
                    className={classes.section}
                    data-status={section.status}
                    data-active={writing || undefined}
                  >
                    <span className={classes.sectionMark}>
                      {section.status === 'done' ? (
                        <span
                          className={classes.doneMark}
                          data-new={!initialDone.has(section.id) || undefined}
                          aria-hidden
                        >
                          <IconCheck className={classes.doneCheck} />
                        </span>
                      ) : (
                        <StatusMark
                          status={
                            section.status === 'failed'
                              ? 'error'
                              : section.status === 'writing'
                                ? running
                                  ? 'running'
                                  : 'cancelled'
                                : 'queued'
                          }
                          size={14}
                          still
                        />
                      )}
                    </span>
                    <span className={classes.sectionText}>
                      <span className={classes.sectionTitleRow}>
                        <span className={classes.sectionNumber} aria-hidden>
                          {index + 1}
                        </span>
                        <span className={classes.sectionTitle} title={section.title}>
                          {section.title}
                        </span>
                        <VisuallyHidden>, {labels.sectionState[section.status]}</VisuallyHidden>
                        {words > 0 && (
                          <span className={classes.words} key={`w${words}`}>
                            {labels.words(words)}
                          </span>
                        )}
                        {deeper && (
                          <ActionIcon
                            variant="subtle"
                            color="gray"
                            size="sm"
                            className={classes.deeper}
                            aria-label={labels.deeper(section.title)}
                            onClick={() => onDeeper?.(section.id)}
                          >
                            <IconZoomIn className={classes.deeperIcon} aria-hidden />
                          </ActionIcon>
                        )}
                      </span>
                      <span className={classes.sectionLine}>
                        <span className={classes.summary} title={line}>
                          {line}
                        </span>
                        {cites.length > 0 && (
                          <span
                            className={classes.cites}
                            role="img"
                            aria-label={labels.cites(cites.length)}
                          >
                            {shown.map((cite) => {
                              const source = sourceById.get(cite)!;
                              return (
                                <span
                                  key={cite}
                                  className={classes.cite}
                                  data-new={!initialCites.has(`${section.id}:${cite}`) || undefined}
                                >
                                  <SourceTile source={source} size={18} />
                                </span>
                              );
                            })}
                            {more > 0 && (
                              <span className={classes.more}>{labels.moreCites(more)}</span>
                            )}
                          </span>
                        )}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </div>

      <Divider className={classes.rule} />

      <footer className={classes.foot}>
        <span className={classes.stats}>
          <Stat
            icon={IconWorld}
            label={labels.sourcesStat}
            valueKey={`s${totals.read}/${totals.total}`}
            value={
              <>
                {fmt(totals.read)}
                <span className={classes.of}> / {fmt(totals.total)}</span>
              </>
            }
          />
          <Stat
            icon={IconQuote}
            label={labels.citationsStat}
            valueKey={`c${totals.citations}`}
            value={fmt(totals.citations)}
          />
          <Stat
            icon={IconAlignLeft}
            label={labels.wordsStat}
            valueKey={`w${totals.words}`}
            value={fmt(totals.words)}
          />
        </span>
        {status === 'done' && onOpen ? (
          <Button size="sm" className={classes.open} onClick={onOpen}>
            {labels.openReport}
          </Button>
        ) : (
          totals.sections > 0 && (
            <span
              className={classes.progress}
              role="img"
              aria-label={labels.sectionsProgress(totals.done, totals.sections)}
            >
              <RingProgress
                size={16}
                thickness={2}
                roundCaps
                className={classes.ring}
                rootColor="var(--ae-research-progress-ring-track, var(--ae-border))"
                sections={[
                  {
                    value: percent,
                    color: 'var(--ae-research-progress-ring-color, var(--ae-fg-muted))',
                  },
                ]}
              />
              <span className={classes.progressValue} key={`p${totals.done}`}>
                {fmt(totals.done)}/{fmt(totals.sections)}
              </span>
              <span className={classes.statLabel}>{labels.sectionsStat}</span>
            </span>
          )
        )}
      </footer>

      <VisuallyHidden role="status" aria-live="polite">
        {announcement}
      </VisuallyHidden>
    </Box>
  );
});

ResearchProgress.displayName = 'ResearchProgress';
