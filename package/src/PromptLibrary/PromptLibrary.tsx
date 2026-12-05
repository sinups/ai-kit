import React, { memo, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Badge,
  Box,
  Button,
  Divider,
  EmptyState,
  FloatingIndicator,
  Input,
  Paper,
  ScrollArea,
  Skeleton,
  TextInput,
  UnstyledButton,
  VisuallyHidden,
} from '@mantine/core';
import { useClipboard, useReducedMotion, useUncontrolled } from '@mantine/hooks';
import { IconArrowRight, IconCheck, IconCopy, IconSearch, IconTemplate } from '@tabler/icons-react';
import { ErrorMessage } from '../ErrorMessage/ErrorMessage';
import { cx } from '../utils/cx';
import {
  categoryTones,
  countFilled,
  DEFAULT_PROMPT_LIBRARY_LABELS,
  estimateTokens,
  fillPrompt,
  isFilled,
  matchesQuery,
  parsePrompt,
  templateValues,
  type PromptLibraryLabels,
  type PromptTemplate,
  type PromptValues,
} from './prompt-library';
import classes from './PromptLibrary.module.css';

export interface PromptLibraryProps {
  /** Saved templates, listed in this order */
  templates: PromptTemplate[];
  /** Controlled id of the chosen template */
  value?: string | null;
  /** Id of the template chosen at first when uncontrolled, the first template by default */
  defaultValue?: string | null;
  /** Called with the id of the template that was chosen */
  onChange?: (id: string) => void;
  /** Controlled typed values, keyed by template id and then by variable name */
  values?: PromptValues;
  /** Typed values to start with when uncontrolled */
  defaultValues?: PromptValues;
  /** Called with all typed values after every change */
  onValuesChange?: (values: PromptValues) => void;
  /** Called with the finished prompt when Use is pressed; Use works only once every variable is filled */
  onUse?: (prompt: string, template: PromptTemplate, values: Record<string, string>) => void;
  /** Called with the prompt after it was copied to the clipboard */
  onCopy?: (prompt: string) => void;
  /** Shows the search field over the list, `true` by default */
  searchable?: boolean;
  /** Counts the tokens of the prompt for the footer; about four characters per token by default */
  countTokens?: (prompt: string) => number;
  /** Heading of the list; `labels.title` by default */
  title?: React.ReactNode;
  /** Shows placeholder rows while the templates load */
  loading?: boolean;
  /** Message shown instead of the templates when they could not be loaded */
  error?: string;
  /** Adds Retry to `error` */
  onRetry?: () => void;
  /** Overrides of the default English labels */
  labels?: Partial<PromptLibraryLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

const SKELETON_ROWS = 4;
const OUTGOING_MS = 200;
const EMPTY_VALUES: PromptValues = {};

type Flash = 'a' | 'b';

const nextFlash = (flash: Flash | undefined): Flash => (flash === 'a' ? 'b' : 'a');

function useChangedSinceMount(value: unknown): boolean {
  const [initial] = useState(value);
  const [changed, setChanged] = useState(false);
  if (!changed && value !== initial) {
    setChanged(true);
  }
  return changed;
}

function Rolling({ value }: { value: React.ReactNode }) {
  const changed = useChangedSinceMount(value);
  return (
    <span className={classes.rollBox}>
      <span key={String(value)} className={classes.roll} data-changed={changed || undefined}>
        {value}
      </span>
    </span>
  );
}

function toneStyle(tone: string | undefined): React.CSSProperties | undefined {
  return tone
    ? ({
        '--prompt-library-tone': `var(--mantine-color-${tone}-6)`,
        '--prompt-library-tone-ink': `var(--mantine-color-${tone}-9)`,
        '--prompt-library-tone-ink-dark': `var(--mantine-color-${tone}-3)`,
      } as React.CSSProperties)
    : undefined;
}

interface TagProps {
  template: PromptTemplate;
  tones: Map<string, string>;
}

function CategoryTag({ template, tones }: TagProps) {
  if (!template.category) {
    return null;
  }
  return (
    <Badge
      size="xs"
      variant="light"
      color="gray"
      className={classes.tag}
      data-explicit={template.tone ? true : undefined}
      style={toneStyle(template.tone ?? tones.get(template.category))}
      title={template.category}
    >
      {template.category}
    </Badge>
  );
}

interface PanelProps {
  template: PromptTemplate;
  values: Record<string, string>;
  tones: Map<string, string>;
  labels: PromptLibraryLabels;
  live: boolean;
  entering?: boolean;
  flashes?: Record<string, Flash>;
  fieldRef?: (name: string) => (node: HTMLInputElement | null) => void;
  onValue?: (name: string, value: string) => void;
  onFieldKeyDown?: (name: string, event: React.KeyboardEvent<HTMLInputElement>) => void;
  onFieldFocus?: (name: string | null) => void;
}

function NoMatchesText({ text, query }: { text: string; query: string }) {
  const at = query ? text.lastIndexOf(query) : -1;
  if (at < 0) {
    return <span className={classes.noMatchesText}>{text}</span>;
  }
  return (
    <span className={classes.noMatchesText}>
      {text.slice(0, at)}
      <strong className={classes.noMatchesQuery}>{query}</strong>
      {text.slice(at + query.length)}
    </span>
  );
}

const Panel = memo(function Panel({
  template,
  values,
  tones,
  labels,
  live,
  entering,
  flashes,
  fieldRef,
  onValue,
  onFieldKeyDown,
  onFieldFocus,
}: PanelProps) {
  const titleId = useId();
  const previewId = useId();
  const segments = useMemo(() => parsePrompt(template.body), [template.body]);
  const { filled, total } = countFilled(values);

  const renderField = (name: string, index: number) => {
    const variable = template.variables?.[name];
    const value = values[name] ?? '';
    const placeholder = variable?.placeholder || name;
    const filledNow = isFilled(value);
    if (!live) {
      return (
        <span key={index} className={classes.field} data-filled={filledNow || undefined}>
          <span className={classes.fieldText}>{filledNow ? value : placeholder}</span>
        </span>
      );
    }
    return (
      <span
        key={index}
        className={classes.field}
        data-filled={filledNow || undefined}
        role="presentation"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) {
            event.preventDefault();
            event.currentTarget.querySelector('input')?.focus();
          }
        }}
      >
        <span className={classes.sizer} aria-hidden>
          {value || placeholder}
        </span>
        <Input
          unstyled
          ref={fieldRef?.(name)}
          classNames={{ wrapper: classes.fieldWrapper, input: classes.fieldInput }}
          value={value}
          placeholder={placeholder}
          aria-label={labels.variable(name, variable?.description)}
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="next"
          onChange={(event) => onValue?.(name, event.currentTarget.value)}
          onFocus={() => onFieldFocus?.(name)}
          onBlur={() => onFieldFocus?.(null)}
          onKeyDown={(event) => onFieldKeyDown?.(name, event)}
        />
      </span>
    );
  };

  return (
    <div
      className={classes.panel}
      data-out={live ? undefined : true}
      data-entering={entering || undefined}
      aria-hidden={live ? undefined : true}
      inert={live ? undefined : true}
      role={live ? 'group' : undefined}
      aria-labelledby={live ? titleId : undefined}
    >
      <div className={classes.panelHead}>
        <span id={titleId} className={classes.panelTitle} dir="auto" title={template.title}>
          {template.title}
        </span>
        <span className={classes.headMeta}>
          <CategoryTag template={template} tones={tones} />
          {total > 0 && (
            <span className={classes.count}>
              <span className={classes.meter} aria-hidden>
                {Object.keys(values).map((name) => (
                  <span
                    key={name}
                    className={classes.bar}
                    data-filled={isFilled(values[name]) || undefined}
                  />
                ))}
              </span>
              {labels.filled(filled, total)}
            </span>
          )}
        </span>
      </div>
      <div className={classes.sentence} dir="auto">
        {segments.map((segment, index) => {
          if (segment.type === 'text') {
            return <React.Fragment key={index}>{segment.text}</React.Fragment>;
          }
          if (segment.first) {
            return renderField(segment.name, index);
          }
          const value = values[segment.name];
          return isFilled(value) ? (
            <span key={index} className={classes.repeat}>
              {value}
            </span>
          ) : (
            <span key={index} className={classes.repeatHole}>
              {template.variables?.[segment.name]?.placeholder || segment.name}
            </span>
          );
        })}
      </div>
      <div id={previewId} className={classes.eyebrow}>
        {labels.preview}
      </div>
      <div className={classes.preview} role="group" aria-labelledby={previewId} dir="auto">
        {segments.map((segment, index) => {
          if (segment.type === 'text') {
            return <React.Fragment key={index}>{segment.text}</React.Fragment>;
          }
          const value = values[segment.name];
          return isFilled(value) ? (
            <span key={index} className={classes.fill} data-flash={flashes?.[segment.name]}>
              {value.trim()}
            </span>
          ) : (
            <span key={index} className={classes.hole}>{`{${segment.name}}`}</span>
          );
        })}
      </div>
    </div>
  );
});

export const PromptLibrary = memo(function PromptLibrary({
  templates,
  value,
  defaultValue,
  onChange,
  values,
  defaultValues,
  onValuesChange,
  onUse,
  onCopy,
  searchable = true,
  countTokens = estimateTokens,
  title,
  loading = false,
  error,
  onRetry,
  labels: labelOverrides,
  className,
  style,
}: PromptLibraryProps) {
  const labels = useMemo(
    () => ({ ...DEFAULT_PROMPT_LIBRARY_LABELS, ...labelOverrides }),
    [labelOverrides]
  );
  const titleId = useId();
  const missingId = useId();
  const reduceMotion = useReducedMotion();

  const [chosen, setChosen] = useUncontrolled<string | null>({
    value,
    defaultValue,
    finalValue: null,
    onChange: (id) => {
      if (id !== null) {
        onChange?.(id);
      }
    },
  });
  const [typed, setTyped] = useUncontrolled<PromptValues>({
    value: values,
    defaultValue: defaultValues,
    finalValue: EMPTY_VALUES,
    onChange: onValuesChange,
  });

  const [query, setQuery] = useState('');
  const [focusedVariable, setFocusedVariable] = useState<string | null>(null);
  const [flashes, setFlashes] = useState<Record<string, Flash>>({});
  const [pulse, setPulse] = useState<Flash | undefined>();
  const [announcement, setAnnouncement] = useState('');
  const [outgoing, setOutgoing] = useState<string | null>(null);
  const clipboard = useClipboard({ timeout: 1600 });

  const template = templates.find((item) => item.id === chosen) ?? templates[0];
  const templateId = template?.id;
  const tones = useMemo(() => categoryTones(templates), [templates]);
  const visible = useMemo(
    () => templates.filter((item) => matchesQuery(item, query)),
    [templates, query]
  );
  const current = useMemo(
    () => (template ? templateValues(template, typed[template.id]) : {}),
    [template, typed]
  );
  const { filled, total } = countFilled(current);
  const ready = filled === total;
  const prompt = template ? fillPrompt(template.body, current) : '';
  const tokens = countTokens(prompt);
  const switched = useChangedSinceMount(templateId);
  const captionKind = clipboard.copied
    ? 'copied'
    : focusedVariable
      ? `variable:${focusedVariable}`
      : 'tokens';
  const captionChanged = useChangedSinceMount(captionKind);

  const listRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const optionRefs = useRef(new Map<string, HTMLButtonElement>());
  const fieldRefs = useRef(new Map<string, HTMLInputElement>());
  const searchRef = useRef<HTMLInputElement>(null);
  const previousId = useRef(templateId);
  const [indicatorTarget, setIndicatorTarget] = useState<HTMLElement | null>(null);

  useEffect(() => {
    const previous = previousId.current;
    previousId.current = templateId;
    if (previous === undefined || previous === templateId || reduceMotion) {
      return undefined;
    }
    setOutgoing(previous);
    const timer = window.setTimeout(() => setOutgoing(null), OUTGOING_MS);
    return () => window.clearTimeout(timer);
  }, [templateId, reduceMotion]);

  useEffect(() => {
    const node = (templateId && optionRefs.current.get(templateId)) || null;
    setIndicatorTarget(node);
    const viewport = viewportRef.current;
    if (!node || !viewport) {
      return;
    }
    const bottom = node.offsetTop + node.offsetHeight;
    if (node.offsetTop < viewport.scrollTop) {
      viewport.scrollTop = node.offsetTop;
    } else if (bottom > viewport.scrollTop + viewport.clientHeight) {
      const least = bottom - viewport.clientHeight;
      const rowTop = visible
        .map((item) => optionRefs.current.get(item.id)?.offsetTop)
        .find((offset) => offset !== undefined && offset >= least);
      viewport.scrollTop = rowTop ?? least;
    }
  }, [templateId, visible]);

  const optionRef = (id: string) => (node: HTMLButtonElement | null) => {
    if (node) {
      optionRefs.current.set(id, node);
    } else {
      optionRefs.current.delete(id);
    }
  };

  const fieldRef = (name: string) => (node: HTMLInputElement | null) => {
    if (node) {
      fieldRefs.current.set(name, node);
    } else {
      fieldRefs.current.delete(name);
    }
  };

  const choose = (id: string) => {
    if (id !== templateId) {
      setChosen(id);
      setFocusedVariable(null);
      setFlashes({});
    }
  };

  const focusOption = (id: string) => {
    choose(id);
    optionRefs.current.get(id)?.focus();
  };

  const tabbable = visible.some((item) => item.id === templateId) ? templateId : visible[0]?.id;

  const onListKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (visible.length === 0) {
      return;
    }
    const index = visible.findIndex((item) => item.id === templateId);
    const last = visible.length - 1;
    const target = {
      ArrowDown: index < 0 ? 0 : Math.min(index + 1, last),
      ArrowUp: index < 0 ? last : Math.max(index - 1, 0),
      Home: 0,
      End: last,
    }[event.key];
    if (target === undefined) {
      return;
    }
    event.preventDefault();
    focusOption(visible[target].id);
  };

  const onSearchKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' && tabbable) {
      event.preventDefault();
      focusOption(tabbable);
    } else if (event.key === 'Escape' && query) {
      event.preventDefault();
      event.stopPropagation();
      setQuery('');
    }
  };

  const setVariable = (name: string, next: string) => {
    if (!template) {
      return;
    }
    const nextValues = { ...current, [name]: next };
    setTyped({ ...typed, [template.id]: nextValues });
    setFlashes((flash) => ({ ...flash, [name]: nextFlash(flash[name]) }));
    const nowReady = countFilled(nextValues);
    if (!ready && nowReady.filled === nowReady.total) {
      setPulse(nextFlash);
      setAnnouncement(labels.allFilled);
    }
  };

  const use = () => {
    if (!template) {
      return;
    }
    if (!ready) {
      const empty = Object.keys(current).find((name) => !isFilled(current[name]));
      if (empty) {
        fieldRefs.current.get(empty)?.focus();
      }
      return;
    }
    onUse?.(prompt, template, current);
    setAnnouncement(labels.used(template.title));
  };

  const onFieldKeyDown = (name: string, event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter' || event.nativeEvent.isComposing) {
      return;
    }
    event.preventDefault();
    const names = Object.keys(current);
    const start = names.indexOf(name);
    const order = [...names.slice(start + 1), ...names.slice(0, start)];
    const empty = order.find((other) => !isFilled(current[other]));
    if (empty) {
      fieldRefs.current.get(empty)?.focus();
    } else if (ready) {
      use();
    }
  };

  const copy = () => {
    clipboard.copy(prompt);
    onCopy?.(prompt);
    setAnnouncement(labels.copied);
  };

  const focused = focusedVariable && template ? template.variables?.[focusedVariable] : undefined;

  const renderCaption = () => {
    if (clipboard.copied) {
      return <span className={classes.copied}>{labels.copied}</span>;
    }
    if (focusedVariable) {
      return (
        <>
          <span className={classes.captionName}>{focusedVariable}</span>
          {focused?.description && (
            <>
              <span className={classes.dot} aria-hidden>
                {' · '}
              </span>
              {focused.description}
            </>
          )}
        </>
      );
    }
    return <Rolling value={labels.tokens(tokens)} />;
  };

  const renderList = () => (
    <>
      <div className={classes.listHead}>
        <span id={titleId} className={classes.title}>
          {title ?? labels.title}
        </span>
        {!loading && <span className={classes.total}>{templates.length}</span>}
      </div>
      {searchable && (
        <TextInput
          ref={searchRef}
          className={classes.search}
          classNames={{ input: classes.searchInput }}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.currentTarget.value)}
          onKeyDown={onSearchKeyDown}
          placeholder={labels.search}
          aria-label={labels.search}
          leftSection={<IconSearch size={16} className={classes.searchIcon} aria-hidden />}
          disabled={loading}
        />
      )}
      {loading ? (
        <div className={classes.list} aria-label={labels.loading} aria-busy role="list">
          {Array.from({ length: SKELETON_ROWS }, (_, index) => (
            <div key={index} className={classes.option} data-skeleton role="listitem">
              <Skeleton className={classes.skeletonLine} />
            </div>
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className={classes.noMatches}>
          <NoMatchesText text={labels.noMatches(query.trim())} query={query.trim()} />
          <Button
            size="compact-xs"
            variant="subtle"
            className={classes.clearSearch}
            onClick={() => {
              setQuery('');
              searchRef.current?.focus();
            }}
          >
            {labels.clearSearch}
          </Button>
        </div>
      ) : (
        <ScrollArea.Autosize
          mah="var(--prompt-library-list-max-height)"
          type="auto"
          scrollbars="y"
          viewportRef={viewportRef}
          className={classes.scroll}
          classNames={{ content: classes.scrollContent }}
        >
          <div
            ref={listRef}
            className={classes.list}
            role="listbox"
            aria-label={labels.templates}
            onKeyDown={onListKeyDown}
          >
            {visible.map((item) => {
              const selected = item.id === templateId;
              return (
                <UnstyledButton
                  key={item.id}
                  ref={optionRef(item.id)}
                  className={classes.option}
                  role="option"
                  aria-selected={selected}
                  tabIndex={item.id === tabbable ? 0 : -1}
                  onClick={() => choose(item.id)}
                >
                  <span className={classes.optionTitle} dir="auto" title={item.title}>
                    {item.title}
                  </span>
                  <CategoryTag template={item} tones={tones} />
                </UnstyledButton>
              );
            })}
            <FloatingIndicator
              target={indicatorTarget}
              parent={listRef.current}
              className={classes.indicator}
              transitionDuration={120}
            />
          </div>
        </ScrollArea.Autosize>
      )}
    </>
  );

  const renderMain = () => {
    if (loading) {
      return (
        <div className={classes.panel} aria-hidden>
          <Skeleton className={classes.skeletonTitle} />
          <Skeleton className={classes.skeletonLine} />
          <Skeleton className={classes.skeletonLine} data-short />
          <Skeleton className={classes.skeletonPreview} />
        </div>
      );
    }
    if (!template) {
      return null;
    }
    const leaving = outgoing ? templates.find((item) => item.id === outgoing) : undefined;
    return (
      <>
        {leaving && leaving.id !== template.id && (
          <Panel
            key={`out-${leaving.id}`}
            template={leaving}
            values={templateValues(leaving, typed[leaving.id])}
            tones={tones}
            labels={labels}
            live={false}
          />
        )}
        <Panel
          key={template.id}
          template={template}
          values={current}
          tones={tones}
          labels={labels}
          live
          entering={switched}
          flashes={flashes}
          fieldRef={fieldRef}
          onValue={setVariable}
          onFieldKeyDown={onFieldKeyDown}
          onFieldFocus={setFocusedVariable}
        />
      </>
    );
  };

  const renderBody = () => {
    if (error) {
      return (
        <div className={classes.body}>
          <ErrorMessage
            layout="row"
            fullWidth
            message={error}
            onRetry={onRetry}
            labels={{ retry: labels.retry }}
            className={classes.error}
          />
        </div>
      );
    }
    if (!loading && templates.length === 0) {
      return (
        <div className={classes.body}>
          <EmptyState
            className={classes.empty}
            icon={<IconTemplate />}
            title={labels.empty}
            description={labels.emptyDescription}
          />
        </div>
      );
    }
    return (
      <>
        <div className={classes.columns}>
          <div className={classes.side}>{renderList()}</div>
          <Divider orientation="vertical" className={classes.columnRule} />
          <Divider className={classes.stackRule} />
          <div className={classes.main}>{renderMain()}</div>
        </div>
        <Divider />
        <div className={classes.footer}>
          <span className={classes.caption}>
            <span
              key={captionKind}
              className={classes.captionItem}
              data-changed={captionChanged || undefined}
            >
              {!loading && renderCaption()}
            </span>
          </span>
          <Button
            variant="default"
            size="sm"
            className={classes.copy}
            leftSection={
              clipboard.copied ? (
                <IconCheck size={16} className={classes.copyIcon} data-copied aria-hidden />
              ) : (
                <IconCopy size={16} className={classes.copyIcon} aria-hidden />
              )
            }
            onClick={copy}
            disabled={loading || !template}
          >
            <span className={classes.copyLabel}>{labels.copy}</span>
          </Button>
          <Button
            size="sm"
            className={classes.use}
            rightSection={<IconArrowRight size={16} className={classes.useIcon} aria-hidden />}
            data-disabled={!ready || loading || !template || undefined}
            aria-disabled={!ready || loading || !template}
            aria-describedby={!ready && template ? missingId : undefined}
            data-pulse={pulse}
            onClick={use}
          >
            {labels.use}
          </Button>
          <VisuallyHidden component="span" id={missingId}>
            {!ready ? labels.missing(total - filled) : ''}
          </VisuallyHidden>
        </div>
      </>
    );
  };

  return (
    <Box
      component="section"
      className={cx(classes.root, className)}
      style={style}
      aria-labelledby={titleId}
    >
      <Paper variant="card" className={classes.card}>
        {error || (!loading && templates.length === 0) ? (
          <>
            <div className={classes.listHead} data-alone>
              <span id={titleId} className={classes.title}>
                {title ?? labels.title}
              </span>
            </div>
            <Divider />
            {renderBody()}
          </>
        ) : (
          renderBody()
        )}
      </Paper>
      <VisuallyHidden component="span" role="status" aria-live="polite">
        {announcement}
      </VisuallyHidden>
    </Box>
  );
});

PromptLibrary.displayName = 'PromptLibrary';
