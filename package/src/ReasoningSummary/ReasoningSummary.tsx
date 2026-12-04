import React, { useId, useMemo, useRef, useState } from 'react';
import {
  ActionIcon,
  Divider,
  Paper,
  Skeleton,
  ThemeIcon,
  Tooltip,
  UnstyledButton,
  VisuallyHidden,
} from '@mantine/core';
import { useElementSize, useUncontrolled } from '@mantine/hooks';
import {
  IconBrain,
  IconChartBar,
  IconCode,
  IconFileText,
  IconFlask,
  IconList,
  IconRoute,
  IconSearch,
  IconSparkles,
} from '@tabler/icons-react';
import { ErrorMessage } from '../ErrorMessage/ErrorMessage';
import { Unfold } from '../primitives/Unfold/Unfold';
import { useAnimationTime } from '../hooks/use-animation-clock';
import { useChatLabels } from '../labels/chat-labels';
import { Spinner } from '../Spinner/Spinner';
import { cx } from '../utils/cx';
import {
  DEFAULT_REASONING_SUMMARY_LABELS,
  effortBars,
  formatModelTokens,
  formatReasoningTime,
  formatTotalTime,
  initialOf,
  isBuiltInKind,
  safeNumber,
  stepTime,
  totalsByKind,
  totalsByModel,
  type BuiltInKind,
  type ReasoningEffort,
  type ReasoningKind,
  type ReasoningModel,
  type ReasoningPanel,
  type ReasoningSource,
  type ReasoningStep,
  type ReasoningSummaryLabels,
  type ReasoningSummaryLabelsInput,
} from './reasoning-summary';
import classes from './ReasoningSummary.module.css';

export interface ReasoningSummaryProps {
  /** Every step in order: one bar segment each, as wide as its share of the time */
  steps: ReasoningStep[];
  /** Models that took part: one row each, a click opens its details */
  models?: ReasoningModel[];
  /** Sources it searched: logos in the footer and the Sources list */
  sources?: ReasoningSource[];
  /** How many sources were searched when more than `sources`, `sources.length` by default */
  sourceCount?: number;
  /** Still reasoning: the header says "Reasoning", a spinner turns and the bar keeps room to grow */
  running?: boolean;
  /** How long it will likely take in ms: a grey track at the end of the bar shows what is left */
  estimateMs?: number;
  /** Names, colours and icons of your own kinds, or overrides of the built-in ones */
  kinds?: Record<string, ReasoningKind>;
  /** Open list under the footer (controlled) */
  panel?: ReasoningPanel | null;
  /** Open list under the footer at first (uncontrolled), none by default */
  defaultPanel?: ReasoningPanel | null;
  /** Called when the Sources or the Steps list opens or closes */
  onPanelChange?: (panel: ReasoningPanel | null) => void;
  /** Id of the model whose details are open (controlled) */
  openModelId?: string | null;
  /** Id of the model whose details are open at first (uncontrolled) */
  defaultOpenModelId?: string | null;
  /** Called when the details of a model open or close */
  onOpenModelChange?: (modelId: string | null) => void;
  /** Shows a skeleton while the summary is on its way */
  loading?: boolean;
  /** The summary could not be built: one row under the header with `onRetry` */
  error?: string;
  /** Retry button of `error` */
  onRetry?: () => void;
  /** Overrides of the default English labels */
  labels?: ReasoningSummaryLabelsInput;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

type Highlight = { type: 'kind' | 'model'; id: string } | null;

const KIND_ICONS: Record<BuiltInKind, React.ComponentType<{ className?: string }>> = {
  search: IconSearch,
  read: IconFileText,
  analyze: IconChartBar,
  plan: IconRoute,
  code: IconCode,
  test: IconFlask,
};

const EMPTY_LIST: never[] = [];
const VISIBLE_STACK = 4;

function kindStyle(kind: string, kinds?: Record<string, ReasoningKind>) {
  const color = kinds?.[kind]?.color;
  return color ? ({ '--reasoning-summary-kind': color } as React.CSSProperties) : undefined;
}

function KindGlyph({ kind, kinds }: { kind: string; kinds?: Record<string, ReasoningKind> }) {
  const custom = kinds?.[kind]?.icon;
  if (custom) {
    return <>{custom}</>;
  }
  const Icon = isBuiltInKind(kind) ? KIND_ICONS[kind] : IconSparkles;
  return <Icon className={classes.glyph} />;
}

function KindMark({ kind, kinds }: { kind: string; kinds?: Record<string, ReasoningKind> }) {
  return (
    <>
      <span className={classes.swatch} aria-hidden />
      <span className={classes.kindIcon} aria-hidden>
        <KindGlyph kind={kind} kinds={kinds} />
      </span>
    </>
  );
}

function Logo({
  name,
  icon,
  className,
}: {
  name: string;
  icon?: React.ReactNode;
  className?: string;
}) {
  return (
    <ThemeIcon variant="tile" className={cx(classes.logo, className)} aria-hidden>
      {icon ?? <span className={classes.initial}>{initialOf(name)}</span>}
    </ThemeIcon>
  );
}

function EffortMeter({ effort }: { effort: number }) {
  return (
    <span className={classes.effort} aria-hidden>
      {[1, 2, 3, 4].map((bar) => (
        <i key={bar} className={classes.effortBar} data-on={bar <= effort || undefined} />
      ))}
    </span>
  );
}

function gridColumns(list: Element | null, fallback: number): number {
  const template = list ? getComputedStyle(list).gridTemplateColumns : '';
  const count = template.split(' ').filter((part) => part.endsWith('px')).length;
  return count > 0 ? count : fallback;
}

function keyboardFocus(node: Element): boolean {
  try {
    return node.matches(':focus-visible');
  } catch {
    return true;
  }
}

function moveIndex(key: string, index: number, count: number, columns: number): number | null {
  switch (key) {
    case 'ArrowRight':
      return Math.min(count - 1, index + 1);
    case 'ArrowLeft':
      return Math.max(0, index - 1);
    case 'ArrowDown':
      return Math.min(count - 1, index + columns);
    case 'ArrowUp':
      return Math.max(0, index - columns);
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    default:
      return null;
  }
}

/** Card summary of one turn: time per kind of step, the models that took part, sources and steps */
export function ReasoningSummary({
  steps: stepsProp,
  models = [],
  sources = [],
  sourceCount,
  running = false,
  estimateMs,
  kinds,
  panel: panelProp,
  defaultPanel = null,
  onPanelChange,
  openModelId: openModelProp,
  defaultOpenModelId = null,
  onOpenModelChange,
  loading = false,
  error,
  onRetry,
  labels: labelsProp,
  className,
  style,
}: ReasoningSummaryProps) {
  const steps = stepsProp ?? EMPTY_LIST;
  const units = useChatLabels('durationUnits');
  const labels = useMemo<ReasoningSummaryLabels>(
    () => ({
      ...DEFAULT_REASONING_SUMMARY_LABELS,
      ...labelsProp,
      kindNames: { ...DEFAULT_REASONING_SUMMARY_LABELS.kindNames, ...labelsProp?.kindNames },
      effort: { ...DEFAULT_REASONING_SUMMARY_LABELS.effort, ...labelsProp?.effort },
    }),
    [labelsProp]
  );
  const time = labels.time ?? ((ms: number) => formatReasoningTime(ms, units));
  const kindName = (kind: string) =>
    kinds?.[kind]?.label ?? (isBuiltInKind(kind) ? labels.kindNames[kind] : kind || '—');

  const [panel, setPanel] = useUncontrolled<ReasoningPanel | null>({
    value: panelProp,
    defaultValue: defaultPanel,
    finalValue: null,
    onChange: onPanelChange,
  });
  const [openModel, setOpenModel] = useUncontrolled<string | null>({
    value: openModelProp,
    defaultValue: defaultOpenModelId,
    finalValue: null,
    onChange: onOpenModelChange,
  });

  const counting = steps.some((step) => step.running && step.durationMs === undefined);
  const now = useAnimationTime({ intervalMs: 100, active: counting, respectReducedMotion: false });
  const firstSeen = useRef(new Map<string, number>());
  steps.forEach((step) => {
    if (step.running && step.startedAt === undefined && !firstSeen.current.has(step.id)) {
      firstSeen.current.set(step.id, Date.now());
    }
  });
  const initialIds = useRef<Set<string> | null>(null);
  if (initialIds.current === null) {
    initialIds.current = new Set(steps.map((step) => step.id));
  }

  const times = steps.map((step) => stepTime(step, now, firstSeen.current.get(step.id)));
  const total = times.reduce((sum, ms) => sum + ms, 0);
  const kindTotals = totalsByKind(steps, times);
  const modelTotals = totalsByModel(steps, times);
  const rest = running ? Math.max(0, safeNumber(estimateMs) - total) : 0;

  const [hover, setHover] = useState<Highlight>(null);
  const [pinned, setPinned] = useState<string | null>(null);
  const active: Highlight =
    hover ??
    (pinned
      ? { type: 'kind', id: pinned }
      : openModel && models.some((model) => model.id === openModel)
        ? { type: 'model', id: openModel }
        : null);
  const stepRelated = (step: ReasoningStep) =>
    !active || (active.type === 'kind' ? step.kind === active.id : step.modelId === active.id);
  const kindRelated = (kind: string) =>
    !active ||
    (active.type === 'kind'
      ? kind === active.id
      : steps.some((step) => step.modelId === active.id && step.kind === kind));
  const modelRelated = (modelId: string) =>
    !active ||
    (active.type === 'model'
      ? modelId === active.id
      : steps.some((step) => step.modelId === modelId && step.kind === active.id));

  const [kindFocus, setKindFocus] = useState(0);
  const [modelFocus, setModelFocus] = useState(0);
  const kindRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const modelRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const sourcesRef = useRef<HTMLButtonElement>(null);
  const stepsRef = useRef<HTMLButtonElement>(null);
  const { ref: growRef, height: growHeight } = useElementSize();

  const id = useId();
  const sourcesId = `${id}-sources`;
  const stepsId = `${id}-steps`;
  const totalSources = Math.max(sources.length, Math.floor(safeNumber(sourceCount)));

  const onFocusHighlight = (next: Highlight) => (event: React.FocusEvent<HTMLElement>) => {
    if (keyboardFocus(event.currentTarget)) {
      setHover(next);
    }
  };

  const onPointer = (next: Highlight) => (event: React.PointerEvent) => {
    if (event.pointerType !== 'touch') {
      setHover(next);
    }
  };

  const togglePanel = (next: ReasoningPanel) => setPanel(panel === next ? null : next);

  const onRootKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key !== 'Escape') {
      return;
    }
    if (openModel) {
      event.stopPropagation();
      setOpenModel(null);
    } else if (panel) {
      event.stopPropagation();
      const trigger = panel === 'sources' ? sourcesRef.current : stepsRef.current;
      setPanel(null);
      trigger?.focus();
    } else if (pinned) {
      event.stopPropagation();
      setPinned(null);
    }
  };

  const onKindsKeyDown = (event: React.KeyboardEvent) => {
    const next = moveIndex(
      event.key,
      kindFocus,
      kindTotals.length,
      gridColumns(event.currentTarget.closest('ul'), 2)
    );
    if (next === null) {
      return;
    }
    event.preventDefault();
    setKindFocus(next);
    kindRefs.current[next]?.focus();
  };

  const onModelsKeyDown = (event: React.KeyboardEvent) => {
    const next = moveIndex(event.key, modelFocus, models.length, 1);
    if (next === null) {
      return;
    }
    event.preventDefault();
    setModelFocus(next);
    modelRefs.current[next]?.focus();
  };

  const rootProps = {
    component: 'section' as const,
    variant: 'card',
    className: cx(classes.root, className),
    style,
    'aria-label': labels.region,
    'data-reasoning-summary': true,
  };

  if (loading) {
    return (
      <Paper {...rootProps} aria-busy data-loading>
        <div className={classes.block}>
          <div className={classes.head}>
            <Skeleton height={12} width="40%" radius="sm" />
            <Skeleton height={12} width={32} radius="sm" />
          </div>
          <Skeleton className={classes.barSkeleton} radius="sm" />
          <div className={classes.grow}>
            <div className={classes.kinds}>
              <Skeleton height={12} width="70%" radius="sm" className={classes.kindSkeleton} />
              <Skeleton height={12} width="60%" radius="sm" className={classes.kindSkeleton} />
            </div>
          </div>
        </div>
      </Paper>
    );
  }

  const header = (
    <div className={classes.head}>
      <p className={classes.title}>
        {running ? (
          <Spinner size={14} className={classes.spinner} />
        ) : (
          <IconBrain className={classes.mark} aria-hidden />
        )}
        <span className={classes.label}>{running ? labels.running : labels.done}</span>
      </p>
      {(steps.length > 0 || running) && (
        <p className={classes.total} data-total>
          {formatTotalTime(total, units)}
        </p>
      )}
    </div>
  );

  const barLabel = kindTotals
    .map((entry) => `${kindName(entry.kind)} ${time(entry.ms)}`)
    .join(', ');

  return (
    <Paper {...rootProps} data-running={running || undefined} onKeyDown={onRootKeyDown}>
      <div className={classes.block}>
        {header}
        {error && <ErrorMessage layout="row" fullWidth message={error} onRetry={onRetry} />}
        {steps.length === 0 && !running && !error && (
          <p className={classes.empty}>{labels.empty}</p>
        )}
        {(steps.length > 0 || rest > 0) && (
          <div className={classes.bar} role="img" aria-label={barLabel || labels.running}>
            {steps.map((step, index) => (
              <Tooltip
                key={step.id}
                label={`${step.label || kindName(step.kind)} · ${step.error ? labels.failed : time(times[index])}`}
                events={{ hover: true, focus: false, touch: false }}
                openDelay={120}
              >
                <span
                  className={cx(classes.segment, classes.kinded)}
                  data-kind={step.kind}
                  data-error={step.error || undefined}
                  data-dim={!stepRelated(step) || undefined}
                  data-new={!initialIds.current?.has(step.id) || undefined}
                  style={{ ...kindStyle(step.kind, kinds), flexGrow: Math.max(times[index], 1) }}
                />
              </Tooltip>
            ))}
            {rest > 0 && <span className={classes.rest} style={{ flexGrow: rest }} aria-hidden />}
          </div>
        )}
        {kindTotals.length > 0 && (
          <div className={classes.grow} style={growHeight > 0 ? { height: growHeight } : undefined}>
            <ul ref={growRef} className={classes.kinds} aria-label={labels.kinds}>
              {kindTotals.map((entry, index) => {
                const isPinned = pinned === entry.kind;
                return (
                  <li key={entry.kind} className={classes.kindItem}>
                    <UnstyledButton
                      ref={(node: HTMLButtonElement | null) => {
                        kindRefs.current[index] = node;
                      }}
                      className={cx(classes.kind, classes.kinded)}
                      data-kind={entry.kind}
                      data-dim={!kindRelated(entry.kind) || undefined}
                      data-active={
                        (active?.type === 'kind' && active.id === entry.kind) || undefined
                      }
                      style={kindStyle(entry.kind, kinds)}
                      tabIndex={index === Math.min(kindFocus, kindTotals.length - 1) ? 0 : -1}
                      aria-pressed={isPinned}
                      onKeyDown={onKindsKeyDown}
                      onClick={() => setPinned(isPinned ? null : entry.kind)}
                      onFocus={(event) => {
                        setKindFocus(index);
                        onFocusHighlight({ type: 'kind', id: entry.kind })(event);
                      }}
                      onBlur={() => setHover(null)}
                      onPointerEnter={onPointer({ type: 'kind', id: entry.kind })}
                      onPointerLeave={onPointer(null)}
                    >
                      <KindMark kind={entry.kind} kinds={kinds} />
                      <span className={classes.kindName} title={kindName(entry.kind)}>
                        {kindName(entry.kind)}
                      </span>
                      <span className={classes.kindTime}>{time(entry.ms)}</span>
                    </UnstyledButton>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>

      {models.length > 0 && (
        <>
          <Divider className={classes.divider} />
          <ul className={cx(classes.block, classes.models)} aria-label={labels.models}>
            {models.map((model, index) => {
              const totals = modelTotals.get(model.id);
              const ms = totals?.ms ?? 0;
              const bars = effortBars(model.effort);
              const effortWord = bars ? labels.effort[model.effort as ReasoningEffort] : undefined;
              const open = openModel === model.id;
              const detailsId = `${id}-model-${index}`;
              const modelSteps = steps
                .map((step, stepIndex) => ({ step, ms: times[stepIndex] }))
                .filter((entry) => entry.step.modelId === model.id);
              const tokens = formatModelTokens(model.tokens);
              const facts = [
                model.provider,
                totals ? labels.modelSteps(totals.steps) : undefined,
                tokens ? labels.tokens(tokens) : undefined,
                typeof model.cost === 'number' && Number.isFinite(model.cost) && model.cost >= 0
                  ? labels.cost(model.cost)
                  : undefined,
              ].filter((fact): fact is string => Boolean(fact));
              return (
                <li
                  key={model.id}
                  className={cx(classes.model, classes.kinded)}
                  data-kind={totals?.mainKind}
                  data-dim={!modelRelated(model.id) || undefined}
                  style={totals?.mainKind ? kindStyle(totals.mainKind, kinds) : undefined}
                >
                  <UnstyledButton
                    ref={(node: HTMLButtonElement | null) => {
                      modelRefs.current[index] = node;
                    }}
                    className={classes.modelButton}
                    tabIndex={index === Math.min(modelFocus, models.length - 1) ? 0 : -1}
                    aria-expanded={open}
                    aria-controls={detailsId}
                    onKeyDown={onModelsKeyDown}
                    aria-label={labels.model({
                      name: model.name,
                      role: model.role,
                      time: time(ms),
                      effort: effortWord,
                    })}
                    onClick={() => setOpenModel(open ? null : model.id)}
                    onFocus={(event) => {
                      setModelFocus(index);
                      onFocusHighlight({ type: 'model', id: model.id })(event);
                    }}
                    onBlur={() => setHover(null)}
                    onPointerEnter={onPointer({ type: 'model', id: model.id })}
                    onPointerLeave={onPointer(null)}
                  >
                    <Logo name={model.name} icon={model.icon} />
                    <span className={classes.modelName} title={model.name} dir="auto">
                      {model.name}
                    </span>
                    {bars > 0 && <EffortMeter effort={bars} />}
                    <span className={classes.spacer} />
                    {model.role && (
                      <span className={classes.role} title={model.role} dir="auto">
                        {model.role}
                      </span>
                    )}
                    <span className={classes.modelTime}>{time(ms)}</span>
                  </UnstyledButton>
                  <Unfold open={open} id={detailsId}>
                    <div className={classes.details}>
                      {modelSteps.length > 0 && (
                        <div className={classes.detailsBar} aria-hidden>
                          {modelSteps.map((entry) => (
                            <span
                              key={entry.step.id}
                              className={cx(classes.detailsSegment, classes.kinded)}
                              data-kind={entry.step.kind}
                              data-error={entry.step.error || undefined}
                              style={{
                                ...kindStyle(entry.step.kind, kinds),
                                flexGrow: Math.max(entry.ms, 1),
                              }}
                            />
                          ))}
                        </div>
                      )}
                      {facts.length > 0 && (
                        <p className={classes.facts}>
                          {facts.map((fact) => (
                            <span key={fact} className={classes.fact}>
                              {fact}
                            </span>
                          ))}
                        </p>
                      )}
                      {model.note && (
                        <p className={classes.note} dir="auto">
                          {model.note}
                        </p>
                      )}
                    </div>
                  </Unfold>
                </li>
              );
            })}
          </ul>
        </>
      )}

      {steps.length > 0 && (
        <>
          <Divider className={classes.divider} />
          <div className={classes.footer}>
            {sources.length > 0 || totalSources > 0 ? (
              <UnstyledButton
                ref={sourcesRef}
                className={classes.sourcesButton}
                aria-expanded={panel === 'sources'}
                aria-controls={sourcesId}
                onClick={() => togglePanel('sources')}
              >
                {sources.length > 0 && (
                  <span className={classes.stack} aria-hidden>
                    {sources.slice(0, VISIBLE_STACK).map((source) => (
                      <Logo
                        key={source.id}
                        name={source.name}
                        icon={source.icon}
                        className={classes.stackLogo}
                      />
                    ))}
                  </span>
                )}
                <span className={classes.sourcesText}>{labels.sources(totalSources)}</span>
              </UnstyledButton>
            ) : (
              <span className={classes.footerText}>{labels.stepCount(steps.length)}</span>
            )}
            <ActionIcon
              ref={stepsRef}
              variant="subtle"
              color="gray"
              className={classes.stepsToggle}
              aria-label={labels.steps}
              title={labels.steps}
              aria-expanded={panel === 'steps'}
              aria-controls={stepsId}
              data-open={panel === 'steps' || undefined}
              onClick={() => togglePanel('steps')}
            >
              <IconList className={classes.toggleIcon} />
            </ActionIcon>
          </div>

          <Unfold open={panel === 'sources'} id={sourcesId}>
            <Divider className={classes.divider} />
            <ul className={classes.list} aria-label={labels.sourcesList}>
              {sources.map((source) => {
                const content = (
                  <>
                    <Logo name={source.name} icon={source.icon} />
                    <span className={classes.listLabel} title={source.name} dir="auto">
                      {source.name}
                    </span>
                    {source.detail && (
                      <span className={classes.listMeta} title={source.detail} dir="auto">
                        {source.detail}
                      </span>
                    )}
                  </>
                );
                return (
                  <li key={source.id} className={classes.listItem}>
                    {source.href ? (
                      <UnstyledButton
                        component="a"
                        href={source.href}
                        target="_blank"
                        rel="noreferrer"
                        className={cx(classes.row, classes.rowLink)}
                      >
                        {content}
                      </UnstyledButton>
                    ) : (
                      <div className={classes.row}>{content}</div>
                    )}
                  </li>
                );
              })}
              {totalSources > sources.length && (
                <li className={classes.listItem}>
                  <div className={cx(classes.row, classes.more)}>
                    {labels.moreSources(totalSources - sources.length)}
                  </div>
                </li>
              )}
            </ul>
          </Unfold>

          <Unfold open={panel === 'steps'} id={stepsId}>
            <Divider className={classes.divider} />
            <ol className={classes.list} aria-label={labels.steps}>
              {steps.map((step, index) => {
                const model = step.modelId
                  ? models.find((entry) => entry.id === step.modelId)
                  : undefined;
                return (
                  <li
                    key={step.id}
                    className={cx(classes.listItem, classes.row, classes.kinded)}
                    data-kind={step.kind}
                    data-error={step.error || undefined}
                    style={kindStyle(step.kind, kinds)}
                  >
                    <KindMark kind={step.kind} kinds={kinds} />
                    <span
                      className={classes.listLabel}
                      title={step.label || kindName(step.kind)}
                      dir="auto"
                    >
                      {step.label || kindName(step.kind)}
                    </span>
                    {model && (
                      <span className={classes.stepModel} title={model.name}>
                        {model.icon ?? (
                          <span className={classes.initial}>{initialOf(model.name)}</span>
                        )}
                      </span>
                    )}
                    <span className={classes.stepTime} data-error={step.error || undefined}>
                      {step.error ? labels.failed : time(times[index])}
                    </span>
                  </li>
                );
              })}
            </ol>
          </Unfold>
        </>
      )}

      <VisuallyHidden aria-live="polite">
        {!running && steps.length > 0
          ? labels.announce(formatTotalTime(total, units), steps.length)
          : ''}
      </VisuallyHidden>
    </Paper>
  );
}

ReasoningSummary.displayName = 'ReasoningSummary';
