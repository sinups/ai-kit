import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Badge,
  EmptyState,
  Paper,
  ScrollArea,
  Skeleton,
  ThemeIcon,
  UnstyledButton,
} from '@mantine/core';
import { useIsomorphicEffect, useReducedMotion, useUncontrolled } from '@mantine/hooks';
import { IconFileText, IconListDetails } from '@tabler/icons-react';
import { ErrorMessage } from '../ErrorMessage/ErrorMessage';
import { StatusBadge } from '../primitives/StatusBadge/StatusBadge';
import { VisuallyHiddenStatus } from '../primitives/VisuallyHiddenStatus/VisuallyHiddenStatus';
import { cx } from '../utils/cx';
import {
  countFound,
  DEFAULT_EXTRACTION_SOURCE_MAP_LABELS,
  formatExtractionValue,
  resolveFields,
  segmentText,
  spreadWireStarts,
  wirePath,
  type ExtractionField,
  type ExtractionSourceDocument,
  type ExtractionSourceIdentity,
  type ExtractionSourceMapLabels,
  type ExtractionSourceMapStatus,
  type ResolvedExtractionField,
} from './extraction-source-map';
import classes from './ExtractionSourceMap.module.css';

export interface ExtractionSourceMapProps {
  /** Text the fields were extracted from: `{ title?, meta?, text }` */
  input: ExtractionSourceDocument;
  /** Extracted fields in reading order: `{ id, key, type?, value?, quote?, occurrence?, span?, from?, correctedValue?, pending? }` */
  fields: ExtractionField[];
  /** Header of the input card: where the text came from, `{ name, description?, icon? }`; `labels.input` and a file icon by default */
  source?: ExtractionSourceIdentity;
  /** Header of the output card: what read the text, `{ name, description?, icon? }`; `labels.output` by default */
  extractor?: ExtractionSourceIdentity;
  /** `reading` while the fields fill in (shows Reading…), `done` when finished (shows the count found in the input), `done` by default */
  status?: ExtractionSourceMapStatus;
  /** Id of the pinned field when controlled, `null` for none; pair it with `onSelectedFieldChange` */
  selectedFieldId?: string | null;
  /** Id of the pinned field when uncontrolled */
  defaultSelectedFieldId?: string | null;
  /** Called when a field is pinned with a click, Enter or Space, and with `null` when it is unpinned or Esc is pressed */
  onSelectedFieldChange?: (id: string | null, field: ExtractionField | null) => void;
  /** Called when the field lit by a mouse pointer or keyboard focus changes, with `null` when none is; for syncing a viewer beside the map */
  onHighlightedFieldChange?: (id: string | null, field: ExtractionField | null) => void;
  /** Draws lines from the words to the fields while the cards sit side by side, `true` by default */
  withConnectors?: boolean;
  /** Shows placeholders while the input and the fields load */
  loading?: boolean;
  /** Message shown instead of the fields when the extraction failed; the text stays */
  error?: string;
  /** Adds Retry to `error` */
  onRetry?: () => void;
  /** Overrides of the default English labels */
  labels?: Partial<ExtractionSourceMapLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

interface Wire {
  id: string;
  tone: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  band: number;
}

const SKELETON_LINES = [100, 92, 96, 60];
const SKELETON_ROWS = 4;
const PORT_STEP = 8;

function hasKeyboardFocus(node: HTMLElement): boolean {
  try {
    return node.matches(':focus-visible');
  } catch {
    return true;
  }
}

function WireLine({
  wire,
  lit,
  pinned,
  seen,
}: {
  wire: Wire;
  lit: boolean;
  pinned: boolean;
  seen: Set<string>;
}) {
  const [fresh] = useState(() => !seen.has(wire.id));
  useEffect(() => {
    seen.add(wire.id);
  }, [seen, wire.id]);
  return (
    <g
      className={classes.wire}
      data-tone={wire.tone}
      data-lit={lit || undefined}
      data-pinned={pinned || undefined}
      data-fresh={fresh || undefined}
    >
      <path
        className={classes.wirePath}
        d={wirePath(wire.x1, wire.y1, wire.x2, wire.y2)}
        pathLength={1}
      />
      <circle className={classes.port} cx={wire.x1} cy={wire.y1} r={3.25} />
      <circle className={classes.port} cx={wire.x2} cy={wire.y2} r={3.25} />
    </g>
  );
}

function sameWires(a: Wire[], b: Wire[]): boolean {
  return (
    a.length === b.length &&
    a.every(
      (wire, i) =>
        wire.id === b[i].id &&
        wire.tone === b[i].tone &&
        Math.abs(wire.x1 - b[i].x1) < 0.5 &&
        Math.abs(wire.y1 - b[i].y1) < 0.5 &&
        Math.abs(wire.x2 - b[i].x2) < 0.5 &&
        Math.abs(wire.y2 - b[i].y2) < 0.5
    )
  );
}

function CardHead({
  identity,
  fallbackName,
  fallbackDescription,
  fallbackIcon,
  nameId,
  aside,
}: {
  identity?: ExtractionSourceIdentity;
  fallbackName: string;
  fallbackDescription?: string;
  fallbackIcon: React.ReactNode;
  nameId: string;
  aside?: React.ReactNode;
}) {
  const description = identity?.description ?? fallbackDescription;
  return (
    <div className={classes.head}>
      <ThemeIcon variant="tile" className={classes.tile} aria-hidden>
        {identity?.icon ?? fallbackIcon}
      </ThemeIcon>
      <div className={classes.who}>
        <span id={nameId} className={classes.name}>
          {identity?.name ?? fallbackName}
        </span>
        {description && <span className={classes.description}>{description}</span>}
      </div>
      {aside && <div className={classes.aside}>{aside}</div>}
    </div>
  );
}

/** Input text beside the typed fields extracted from it, each field tied to the words it came from */
export function ExtractionSourceMap({
  input: doc,
  fields,
  source,
  extractor,
  status = 'done',
  selectedFieldId,
  defaultSelectedFieldId,
  onSelectedFieldChange,
  onHighlightedFieldChange,
  withConnectors = true,
  loading = false,
  error,
  onRetry,
  labels: labelsProp,
  className,
  style,
}: ExtractionSourceMapProps) {
  const labels = { ...DEFAULT_EXTRACTION_SOURCE_MAP_LABELS, ...labelsProp };
  const baseId = useId();
  const reduceMotion = useReducedMotion();

  const resolved = useMemo(() => resolveFields(doc.text, fields), [doc.text, fields]);
  const byId = useMemo(() => new Map(resolved.map((entry) => [entry.field.id, entry])), [resolved]);
  const segments = useMemo(
    () =>
      segmentText(
        doc.text,
        resolved
          .filter(
            (
              entry
            ): entry is ResolvedExtractionField & {
              span: NonNullable<ResolvedExtractionField['span']>;
            } => !!entry.span
          )
          .map((entry) => ({ id: entry.field.id, span: entry.span }))
      ),
    [doc.text, resolved]
  );
  const { found, total } = countFound(resolved);

  const [selected, setSelected] = useUncontrolled<string | null>({
    value: selectedFieldId,
    defaultValue: defaultSelectedFieldId,
    finalValue: null,
    onChange: (id: string | null) =>
      onSelectedFieldChange?.(id, id ? (byId.get(id)?.field ?? null) : null),
  });
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [focusId, setFocusId] = useState<string | null>(null);
  const [activeRow, setActiveRow] = useState<string | null>(null);
  const pinned = selected && byId.has(selected) ? selected : null;
  const highlighted = hoverId ?? focusId;
  const hot = highlighted ?? pinned;
  const touch = useRef(false);
  const seenWires = useRef(new Set<string>());

  const highlightCallback = useRef(onHighlightedFieldChange);
  highlightCallback.current = onHighlightedFieldChange;
  const lastHighlighted = useRef<string | null>(null);
  useEffect(() => {
    if (lastHighlighted.current === highlighted) {
      return;
    }
    lastHighlighted.current = highlighted;
    highlightCallback.current?.(
      highlighted,
      highlighted ? (byId.get(highlighted)?.field ?? null) : null
    );
  }, [highlighted, byId]);

  useEffect(() => {
    for (const entry of resolved) {
      if (entry.tone === null) {
        seenWires.current.delete(entry.field.id);
      }
    }
  }, [resolved]);

  const hoverFrom = (id: string | null) => {
    if (!touch.current) {
      setHoverId(id);
    }
  };

  const stageRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLDivElement>(null);
  const outputRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const markRefs = useRef(new Map<string, HTMLElement>());
  const rowRefs = useRef(new Map<string, HTMLButtonElement>());
  const frame = useRef(0);
  const [wires, setWires] = useState<Wire[]>([]);
  const [fade, setFade] = useState({ top: false, bottom: false });

  const measure = useCallback(() => {
    const stage = stageRef.current;
    const input = inputRef.current;
    const output = outputRef.current;
    const viewport = viewportRef.current;
    if (viewport) {
      const top = viewport.scrollTop > 1;
      const bottom = viewport.scrollTop + viewport.clientHeight < viewport.scrollHeight - 1;
      setFade((prev) => (prev.top === top && prev.bottom === bottom ? prev : { top, bottom }));
    }
    if (!withConnectors || loading || !stage || !input || !output || !viewport) {
      setWires((prev) => (prev.length ? [] : prev));
      return;
    }
    const s = stage.getBoundingClientRect();
    const a = input.getBoundingClientRect();
    const b = output.getBoundingClientRect();
    const v = viewport.getBoundingClientRect();
    if (b.left < a.right + 8) {
      setWires((prev) => (prev.length ? [] : prev));
      return;
    }
    const next: Wire[] = [];
    for (const entry of resolved) {
      const mark = markRefs.current.get(entry.field.id);
      const row = rowRefs.current.get(entry.field.id);
      if (entry.tone === null || !mark || !row) {
        continue;
      }
      const m = mark.getClientRects()[0] ?? mark.getBoundingClientRect();
      const y1 = m.top + m.height / 2;
      if (m.height === 0 || y1 < v.top || y1 > v.bottom) {
        continue;
      }
      const r = row.getBoundingClientRect();
      next.push({
        id: entry.field.id,
        tone: entry.tone,
        x1: a.right - s.left,
        y1: y1 - s.top,
        x2: b.left - s.left,
        y2: r.top + r.height / 2 - s.top,
        band: m.height,
      });
    }
    const spread = spreadWireStarts(next, PORT_STEP);
    setWires((prev) => (sameWires(prev, spread) ? prev : spread));
  }, [withConnectors, loading, resolved]);

  const schedule = useCallback(() => {
    if (typeof window === 'undefined') {
      return;
    }
    window.cancelAnimationFrame(frame.current);
    frame.current = window.requestAnimationFrame(measure);
  }, [measure]);

  useIsomorphicEffect(() => {
    measure();
  }, [measure, segments]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || typeof ResizeObserver === 'undefined') {
      return undefined;
    }
    const observer = new ResizeObserver(schedule);
    observer.observe(stage);
    if (viewportRef.current?.firstElementChild) {
      observer.observe(viewportRef.current.firstElementChild);
    }
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame.current);
    };
  }, [schedule]);

  const lastStatus = useRef(status);
  const [announcement, setAnnouncement] = useState('');
  useEffect(() => {
    if (lastStatus.current === 'reading' && status === 'done') {
      setAnnouncement(labels.announce(found, total, doc.title));
    }
    lastStatus.current = status;
  }, [status, found, total, doc.title, labels]);

  const revealMark = (id: string) => {
    const mark = markRefs.current.get(id);
    const viewport = viewportRef.current;
    if (!mark || !viewport) {
      return;
    }
    const m = mark.getBoundingClientRect();
    const v = viewport.getBoundingClientRect();
    if (m.top >= v.top && m.bottom <= v.bottom) {
      return;
    }
    viewport.scrollTo?.({
      top: viewport.scrollTop + (m.top - v.top) - (v.height - m.height) / 2,
      behavior: reduceMotion ? 'auto' : 'smooth',
    });
  };

  useEffect(() => {
    if (selected) {
      revealMark(selected);
    }
  }, [selected]);

  const order = resolved.map((entry) => entry.field.id);
  const moveFocus = (from: string, key: string) => {
    const at = order.indexOf(from);
    const to =
      key === 'ArrowDown'
        ? Math.min(order.length - 1, at + 1)
        : key === 'ArrowUp'
          ? Math.max(0, at - 1)
          : key === 'Home'
            ? 0
            : order.length - 1;
    rowRefs.current.get(order[to])?.focus();
  };

  const onRowKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, id: string) => {
    if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
      event.preventDefault();
      moveFocus(id, event.key);
    } else if (event.key === 'Escape' && selected !== null) {
      event.preventDefault();
      setSelected(null);
    }
  };

  markRefs.current.clear();
  const registerMark = (ids: string[]) => (node: HTMLElement | null) => {
    if (!node) {
      return;
    }
    for (const id of ids) {
      if (!markRefs.current.has(id)) {
        markRefs.current.set(id, node);
      }
    }
  };

  const inputNameId = `${baseId}-input`;
  const outputNameId = `${baseId}-output`;
  const fallbackSourceIcon = <IconFileText />;
  const sourceIcon = source?.icon ?? fallbackSourceIcon;

  const renderText = () => {
    if (loading) {
      return (
        <div className={classes.skeletonText} aria-hidden>
          {SKELETON_LINES.map((width, i) => (
            <Skeleton key={i} animate={false} className={classes.skeletonLine} w={`${width}%`} />
          ))}
        </div>
      );
    }
    if (!doc.text) {
      return <p className={cx(classes.text, classes.emptyText)}>{labels.emptyText}</p>;
    }
    return (
      <p className={classes.text}>
        {segments.map((segment) => {
          const chunk = doc.text.slice(segment.start, segment.end);
          if (segment.ids.length === 0) {
            return <React.Fragment key={segment.start}>{chunk}</React.Fragment>;
          }
          const lead = segment.ids[0];
          const lit = hot !== null && segment.ids.includes(hot);
          const isPinned = pinned !== null && segment.ids.includes(pinned);
          return (
            <mark
              key={segment.start}
              ref={registerMark(segment.ids)}
              className={classes.mark}
              data-tone={byId.get(lead)?.tone ?? undefined}
              data-lit={lit || undefined}
              data-pinned={isPinned || undefined}
              data-lead={lead}
            >
              {chunk}
            </mark>
          );
        })}
      </p>
    );
  };

  const renderOrigin = (entry: ResolvedExtractionField) => {
    if (entry.evidence === 'input') {
      return (
        <span className={classes.chip} data-kind="input" aria-hidden>
          <span className={classes.chipIcon}>{sourceIcon}</span>
          <span className={classes.chipName}>{labels.fromInput}</span>
        </span>
      );
    }
    if (entry.evidence === 'lookup' && entry.field.from) {
      const { from } = entry.field;
      return (
        <span
          className={classes.chip}
          data-kind="lookup"
          title={from.detail ? `${from.name}: ${from.detail}` : from.name}
          aria-hidden
        >
          {from.icon && <span className={classes.chipIcon}>{from.icon}</span>}
          <span className={classes.chipName}>{from.name}</span>
        </span>
      );
    }
    if (entry.evidence === 'missing') {
      return (
        <span className={classes.chip} data-kind="missing" aria-hidden>
          {labels.notInInput}
        </span>
      );
    }
    return null;
  };

  const renderValue = (entry: ResolvedExtractionField) => {
    if (entry.evidence === 'pending') {
      return <Skeleton animate={false} className={classes.skeletonValue} aria-hidden />;
    }
    const corrected =
      entry.field.correctedValue !== undefined
        ? formatExtractionValue(entry.field.correctedValue)
        : null;
    if (corrected !== null) {
      return (
        <span className={classes.valueCell} data-corrected aria-hidden>
          {entry.value && (
            <s className={classes.struck} title={entry.value}>
              {entry.value}
            </s>
          )}
          <span className={classes.value} title={corrected}>
            {corrected}
          </span>
        </span>
      );
    }
    if (!entry.value) {
      return <span className={classes.valueCell} aria-hidden />;
    }
    return (
      <span className={classes.valueCell} aria-hidden>
        <span
          className={classes.value}
          data-unsupported={entry.evidence === 'missing' || undefined}
          title={entry.value}
        >
          {entry.value}
        </span>
      </span>
    );
  };

  const renderFields = () => {
    if (loading) {
      return (
        <div className={classes.fields} aria-hidden>
          {Array.from({ length: SKELETON_ROWS }, (_, i) => (
            <div key={i} className={classes.skeletonRow}>
              <Skeleton animate={false} className={classes.skeletonKey} />
              <Skeleton animate={false} className={classes.skeletonValue} />
            </div>
          ))}
        </div>
      );
    }
    if (error) {
      return (
        <div className={classes.state}>
          <ErrorMessage layout="row" fullWidth message={error} onRetry={onRetry} />
        </div>
      );
    }
    if (resolved.length === 0) {
      return (
        <div className={classes.state}>
          <EmptyState
            icon={<IconListDetails />}
            title={labels.emptyTitle}
            description={labels.emptyDescription}
          />
        </div>
      );
    }
    const tabStop = activeRow && byId.has(activeRow) ? activeRow : (pinned ?? order[0]);
    return (
      <ul className={classes.fields} aria-label={labels.fields}>
        {resolved.map((entry) => {
          const { field } = entry;
          const valueText =
            field.correctedValue !== undefined
              ? `${entry.value ? `${entry.value}, ` : ''}${labels.corrected(formatExtractionValue(field.correctedValue))}`
              : entry.value;
          const isSelected = selected === field.id;
          return (
            <li key={field.id} className={classes.item}>
              <UnstyledButton
                ref={(node: HTMLButtonElement | null) => {
                  if (node) {
                    rowRefs.current.set(field.id, node);
                  } else {
                    rowRefs.current.delete(field.id);
                  }
                }}
                className={classes.field}
                data-tone={entry.tone ?? undefined}
                data-evidence={entry.evidence}
                data-lit={hot === field.id || undefined}
                data-selected={isSelected || undefined}
                tabIndex={field.id === tabStop ? 0 : -1}
                aria-pressed={isSelected}
                aria-label={labels.fieldLabel(field, entry.evidence, valueText)}
                onClick={() => setSelected(isSelected ? null : field.id)}
                onMouseEnter={() => hoverFrom(field.id)}
                onMouseLeave={() => setHoverId(null)}
                onFocus={(event: React.FocusEvent<HTMLButtonElement>) => {
                  setActiveRow(field.id);
                  if (hasKeyboardFocus(event.currentTarget)) {
                    setFocusId(field.id);
                    revealMark(field.id);
                  }
                }}
                onBlur={() => setFocusId(null)}
                onKeyDown={(event: React.KeyboardEvent<HTMLButtonElement>) =>
                  onRowKeyDown(event, field.id)
                }
              >
                <span className={classes.key} title={field.key} aria-hidden>
                  {field.key}
                </span>
                <span className={classes.type} aria-hidden>
                  {field.type}
                </span>
                {renderValue(entry)}
                <span className={classes.origin}>{renderOrigin(entry)}</span>
              </UnstyledButton>
            </li>
          );
        })}
      </ul>
    );
  };

  const summary =
    loading || error || total === 0 ? null : status === 'reading' ? (
      <StatusBadge status="running" label={labels.reading} size="xs" />
    ) : (
      <Badge size="xs" variant="light" className={classes.summary}>
        {labels.summary(found, total)}
      </Badge>
    );

  return (
    <section
      className={cx(classes.root, className)}
      style={style}
      aria-label={labels.title}
      aria-busy={loading || status === 'reading' || undefined}
      data-status={status}
      onPointerDown={(event) => {
        touch.current = event.pointerType === 'touch';
      }}
      onPointerMove={(event) => {
        if (event.pointerType === 'mouse') {
          touch.current = false;
        }
      }}
    >
      <div ref={stageRef} className={classes.stage} data-hot={highlighted !== null || undefined}>
        <Paper
          ref={inputRef}
          variant="card"
          component="section"
          className={classes.card}
          aria-labelledby={inputNameId}
        >
          <CardHead
            identity={source}
            fallbackName={labels.input}
            fallbackIcon={fallbackSourceIcon}
            nameId={inputNameId}
          />
          <div
            className={classes.well}
            data-fade-top={fade.top || undefined}
            data-fade-bottom={fade.bottom || undefined}
          >
            <ScrollArea.Autosize
              className={classes.scroll}
              classNames={{ viewport: classes.viewport }}
              viewportRef={viewportRef}
              scrollbars="y"
              type="hover"
              onScrollPositionChange={schedule}
              viewportProps={{
                tabIndex: 0,
                role: 'region',
                'aria-label': labels.text,
              }}
            >
              <div
                className={classes.doc}
                onMouseOver={(event) =>
                  hoverFrom(
                    (event.target as HTMLElement).closest<HTMLElement>('mark[data-lead]')?.dataset
                      .lead ?? null
                  )
                }
                onMouseLeave={() => setHoverId(null)}
                onClick={(event) => {
                  const lead = (event.target as HTMLElement).closest<HTMLElement>('mark[data-lead]')
                    ?.dataset.lead;
                  if (lead && (window.getSelection()?.isCollapsed ?? true)) {
                    setSelected(selected === lead ? null : lead);
                  }
                }}
              >
                {(doc.title || doc.meta) && !loading && (
                  <div className={classes.docHead}>
                    {doc.title && <div className={classes.docTitle}>{doc.title}</div>}
                    {doc.meta && <div className={classes.docMeta}>{doc.meta}</div>}
                  </div>
                )}
                {renderText()}
              </div>
            </ScrollArea.Autosize>
          </div>
        </Paper>
        <Paper
          ref={outputRef}
          variant="card"
          component="section"
          className={classes.card}
          aria-labelledby={outputNameId}
        >
          <CardHead
            identity={extractor}
            fallbackName={labels.output}
            fallbackDescription={labels.outputDescription}
            fallbackIcon={<IconListDetails />}
            nameId={outputNameId}
            aside={summary}
          />
          <div className={cx(classes.well, classes.fieldsWell)}>{renderFields()}</div>
        </Paper>
        {wires.length > 0 && (
          <svg className={classes.wires} aria-hidden>
            {wires.map((wire) => (
              <WireLine
                key={wire.id}
                wire={wire}
                lit={hot === wire.id}
                pinned={pinned === wire.id}
                seen={seenWires.current}
              />
            ))}
          </svg>
        )}
      </div>
      <VisuallyHiddenStatus>{loading ? labels.loading : announcement}</VisuallyHiddenStatus>
    </section>
  );
}

ExtractionSourceMap.displayName = 'ExtractionSourceMap';
