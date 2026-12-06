import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Badge,
  Box,
  Button,
  Group,
  ScrollArea,
  SegmentedControl,
  Stack,
  Text,
  Textarea,
} from '@mantine/core';
import {
  IconAlertCircle,
  IconArrowBackUp,
  IconBrain,
  IconPencil,
  IconPlayerPause,
  IconPlayerPlay,
  IconPlus,
  IconTrash,
} from '@tabler/icons-react';
import { usePendingActions } from '../hooks/use-pending-actions';
import { EntityList } from '../primitives/EntityList/EntityList';
import { EntityListItem, type EntityListItemAction } from '../primitives/EntityList/EntityListItem';
import { cx } from '../utils/cx';
import { fillTemplate } from '../utils/fill-template';
import {
  formatMemoryFactMeta,
  getMemoryFactCategories,
  matchesMemoryFactQuery,
} from './memory-files';
import type { MemoryFact } from './types';
import classes from './MemoryPanel.module.css';

export interface MemoryFactListLabels {
  list: string;
  search: string;
  noResults: string;
  emptyTitle: string;
  emptyDescription: string;
  retry: string;
  all: string;
  filter: string;
  otherCategory: string;
  add: string;
  editor: string;
  placeholder: string;
  save: string;
  cancel: string;
  actions: string;
  edit: string;
  pause: string;
  resume: string;
  forget: string;
  paused: string;
  forgot: string;
  undo: string;
  failed: string;
}

export interface MemoryFactListProps {
  facts: MemoryFact[];
  loading?: boolean;
  error?: React.ReactNode;
  onRetry?: () => void;
  onAdd?: (text: string) => void | Promise<void>;
  onEdit?: (fact: MemoryFact, text: string) => void | Promise<void>;
  onForget?: (fact: MemoryFact) => void | Promise<void>;
  onRestore?: (fact: MemoryFact, index: number) => void | Promise<void>;
  onPause?: (fact: MemoryFact, paused: boolean) => void | Promise<void>;
  now: number;
  locale: string;
  labels: MemoryFactListLabels;
  className?: string;
  style?: React.CSSProperties;
}

type Draft = { mode: 'add' } | { mode: 'edit'; fact: MemoryFact };

type Forgotten = { fact: MemoryFact; index: number };

const ALL = '\u0000all';

export function MemoryFactList({
  facts,
  loading,
  error,
  onRetry,
  onAdd,
  onEdit,
  onForget,
  onRestore,
  onPause,
  now,
  locale,
  labels,
  className,
  style,
}: MemoryFactListProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(ALL);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [text, setText] = useState('');
  const [forgotten, setForgotten] = useState<Forgotten | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const addRef = useRef<HTMLButtonElement>(null);
  const filtersRef = useRef<HTMLDivElement>(null);
  const [filterEdges, setFilterEdges] = useState({ start: false, end: false });
  const action = usePendingActions(labels.failed);
  const categories = getMemoryFactCategories(facts, labels.otherCategory);
  const categoryOf = (fact: MemoryFact) => fact.category || labels.otherCategory;
  const activeCategory = category === ALL || categories.includes(category) ? category : ALL;
  const saving = action.isPending('save');
  const shown =
    activeCategory === ALL ? facts : facts.filter((fact) => categoryOf(fact) === activeCategory);

  useEffect(() => {
    if (draft) {
      editorRef.current?.focus();
    }
  }, [draft]);

  const measureFilters = useCallback(() => {
    const viewport = filtersRef.current;
    if (!viewport) {
      return;
    }
    const start = viewport.scrollLeft > 1;
    const end = viewport.scrollLeft + viewport.clientWidth < viewport.scrollWidth - 1;
    setFilterEdges((current) =>
      current.start === start && current.end === end ? current : { start, end }
    );
  }, []);

  const withFilters = categories.length > 1;
  useEffect(() => {
    const viewport = filtersRef.current;
    if (!withFilters || !viewport || typeof ResizeObserver === 'undefined') {
      return;
    }
    const observer = new ResizeObserver(measureFilters);
    observer.observe(viewport);
    if (viewport.firstElementChild) {
      observer.observe(viewport.firstElementChild);
    }
    measureFilters();
    return () => observer.disconnect();
  }, [withFilters, measureFilters]);

  if (draft?.mode === 'edit' && !facts.some((fact) => fact.id === draft.fact.id)) {
    setDraft(null);
  }

  const openEditor = (next: Draft) => {
    setDraft(next);
    setText(next.mode === 'edit' ? next.fact.text : '');
    setForgotten(null);
    action.clearError();
  };

  const rowOf = (id: string) =>
    rootRef.current
      ?.querySelector(`[data-fact-id="${CSS.escape(id)}"]`)
      ?.closest<HTMLElement>('[role="option"]') ?? null;

  const closeEditor = () => {
    const editedId = draft?.mode === 'edit' ? draft.fact.id : null;
    setDraft(null);
    setText('');
    action.clearError();
    requestAnimationFrame(() => {
      const target =
        (editedId ? rowOf(editedId) : null) ??
        addRef.current ??
        rootRef.current?.querySelector<HTMLElement>('[role="option"][tabindex="0"]');
      target?.focus();
    });
  };

  const submit = async () => {
    const value = text.trim();
    if (!draft || !value) {
      return;
    }
    if (draft.mode === 'edit' && value === draft.fact.text) {
      closeEditor();
      return;
    }
    const ok = await action.tryRun('save', () =>
      draft.mode === 'add' ? onAdd?.(value) : onEdit?.(draft.fact, value)
    );
    if (ok) {
      closeEditor();
    }
  };

  const forget = async (fact: MemoryFact) => {
    if (!onForget) {
      return;
    }
    if (draft?.mode === 'edit' && draft.fact.id === fact.id) {
      setDraft(null);
    }
    const index = facts.findIndex((item) => item.id === fact.id);
    const ok = await action.tryRun(`forget:${fact.id}`, () => onForget(fact));
    if (ok) {
      setForgotten(onRestore ? { fact, index: Math.max(index, 0) } : null);
    }
  };

  const restore = async () => {
    if (!forgotten || !onRestore) {
      return;
    }
    const { fact, index } = forgotten;
    const ok = await action.tryRun('restore', () => onRestore(fact, index));
    if (ok) {
      setForgotten(null);
    }
  };

  const actionsFor = (fact: MemoryFact): EntityListItemAction[] => [
    ...(onEdit
      ? [
          {
            label: labels.edit,
            icon: <IconPencil size={14} />,
            onClick: () => openEditor({ mode: 'edit', fact }),
          },
        ]
      : []),
    ...(onPause
      ? [
          {
            label: fact.paused ? labels.resume : labels.pause,
            icon: fact.paused ? <IconPlayerPlay size={14} /> : <IconPlayerPause size={14} />,
            onClick: () => {
              void action.run(`pause:${fact.id}`, () => onPause(fact, !fact.paused));
            },
          },
        ]
      : []),
    ...(onForget
      ? [
          {
            label: labels.forget,
            icon: <IconTrash size={14} />,
            color: 'red',
            onClick: () => {
              void forget(fact);
            },
          },
        ]
      : []),
  ];

  const editor = draft && (
    <Box
      component="form"
      className={classes.factEditor}
      onSubmit={(event: React.FormEvent) => {
        event.preventDefault();
        void submit();
      }}
    >
      <Stack gap="xs">
        <Textarea
          ref={editorRef}
          aria-label={labels.editor}
          placeholder={labels.placeholder}
          autosize
          minRows={2}
          maxRows={6}
          value={text}
          disabled={saving}
          onChange={(event) => setText(event.currentTarget.value)}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              event.stopPropagation();
              closeEditor();
            }
            if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
              event.preventDefault();
              void submit();
            }
          }}
        />
        <Group gap="xs" justify="flex-end">
          <Button size="xs" variant="subtle" color="gray" disabled={saving} onClick={closeEditor}>
            {labels.cancel}
          </Button>
          <Button size="xs" type="submit" loading={saving} disabled={!text.trim()}>
            {labels.save}
          </Button>
        </Group>
      </Stack>
    </Box>
  );

  return (
    <Stack ref={rootRef} gap={0} className={cx(classes.facts, className)} style={style}>
      {withFilters && (
        <ScrollArea
          type="never"
          scrollbars="x"
          className={classes.factFilters}
          classNames={{ viewport: classes.factFiltersViewport }}
          viewportRef={filtersRef}
          viewportProps={
            {
              'data-more-start': filterEdges.start || undefined,
              'data-more-end': filterEdges.end || undefined,
            } as React.ComponentProps<'div'>
          }
          onScrollPositionChange={measureFilters}
        >
          <SegmentedControl
            size="xs"
            aria-label={labels.filter}
            value={activeCategory}
            onChange={setCategory}
            data={[
              { value: ALL, label: labels.all, count: facts.length },
              ...categories.map((value) => ({
                value,
                label: value,
                count: facts.filter((fact) => categoryOf(fact) === value).length,
              })),
            ].map((option) => ({
              value: option.value,
              label: (
                <span className={classes.factFilterLabel}>
                  {option.label} <span className={classes.factFilterCount}>{option.count}</span>
                </span>
              ),
            }))}
          />
        </ScrollArea>
      )}
      <EntityList<MemoryFact>
        className={classes.factsList}
        classNames={{ toolbar: classes.factsToolbar, body: classes.factsBody }}
        scrollable
        items={shown}
        getId={(fact) => fact.id}
        loading={loading}
        error={error}
        onRetry={onRetry}
        labels={{ retry: labels.retry, noResults: labels.noResults, filter: labels.filter }}
        ariaLabel={labels.list}
        onSelect={onEdit ? (fact) => openEditor({ mode: 'edit', fact }) : undefined}
        selectedId={draft?.mode === 'edit' ? draft.fact.id : null}
        search={
          facts.length > 0
            ? {
                value: query,
                onChange: setQuery,
                placeholder: labels.search,
                filter: matchesMemoryFactQuery,
              }
            : undefined
        }
        groupBy={categories.length > 0 && activeCategory === ALL ? categoryOf : undefined}
        groupOrder={categories}
        empty={{
          title: labels.emptyTitle,
          description: labels.emptyDescription,
          icon: <IconBrain />,
        }}
        renderItem={(fact, { selected }) => (
          <EntityListItem
            className={classes.fact}
            rowProps={{ 'data-paused': fact.paused || undefined, 'data-fact-id': fact.id }}
            title={<span className={classes.factText}>{fact.text}</span>}
            titleLines={3}
            description={formatMemoryFactMeta(fact, now, locale) || undefined}
            descriptionLines={1}
            badges={
              fact.paused ? (
                <Badge size="xs" variant="light" color="yellow" className={classes.pausedBadge}>
                  {labels.paused}
                </Badge>
              ) : undefined
            }
            actions={actionsFor(fact)}
            labels={{ actions: `${labels.actions}: ${fact.text}` }}
            selected={selected}
          />
        )}
      />
      {action.error && (
        <Alert
          color="red"
          variant="light"
          icon={<IconAlertCircle size={16} />}
          withCloseButton
          onClose={() => action.clearError()}
          className={classes.factsAlert}
        >
          {action.error}
        </Alert>
      )}
      {editor ??
        (onAdd && (
          <Button
            ref={addRef}
            variant="subtle"
            color="gray"
            justify="flex-start"
            fullWidth
            leftSection={<IconPlus size={14} />}
            className={classes.factAdd}
            onClick={() => openEditor({ mode: 'add' })}
          >
            {labels.add}
          </Button>
        ))}
      <Box aria-live="polite" className={classes.factUndoRegion}>
        {forgotten && (
          <Group gap="xs" wrap="nowrap" className={classes.factUndo}>
            <Text size="xs" c="dimmed" truncate="end" className={classes.factUndoText}>
              {fillTemplate(labels.forgot, { text: forgotten.fact.text })}
            </Text>
            <Button
              size="xs"
              variant="default"
              leftSection={<IconArrowBackUp size={14} />}
              loading={action.isPending('restore')}
              onClick={() => void restore()}
            >
              {labels.undo}
            </Button>
          </Group>
        )}
      </Box>
    </Stack>
  );
}
