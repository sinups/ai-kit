import React, { memo, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Badge,
  Box,
  Button,
  EmptyState,
  Group,
  SegmentedControl,
  Select,
  Skeleton,
  Stack,
  Text,
  TextInput,
  VisuallyHidden,
} from '@mantine/core';
import { useElementSize, useMergedRef, useReducedMotion } from '@mantine/hooks';
import { IconAlertCircle, IconSearch } from '@tabler/icons-react';
import { cx } from '../../utils/cx';
import {
  filterEntities,
  findEdgeEnabledIndex,
  findNextEnabledIndex,
  groupEntities,
} from './entity-list';
import { EntityListCurrentRowContext, EntityListOptionContext } from './EntityListItem';
import classes from './EntityList.module.css';

export interface EntityListEmpty {
  /** Empty state title */
  title: React.ReactNode;
  /** Empty state description */
  description?: React.ReactNode;
  /** Call to action, for example a button that creates the first item */
  action?: React.ReactNode;
  /** Icon rendered above the title */
  icon?: React.ReactNode;
}

export interface EntityListSearch<T> {
  /** Current query */
  value: string;
  /** Called with the new query */
  onChange: (value: string) => void;
  /** Search input placeholder, `Search` by default */
  placeholder?: string;
  /** Filters items inside the list, when omitted the host filters `items` itself */
  filter?: (item: T, query: string) => boolean;
  /** Adds `data-autofocus` to the input so an enclosing Modal or Drawer focuses it on open */
  dataAutofocus?: boolean;
}

export interface EntityListFilterOption {
  /** Option value */
  value: string;
  /** Option label */
  label: string;
  /** Number of items matching the option */
  count?: number;
}

export interface EntityListFilters<T> {
  /** Selected option value */
  value: string;
  /** Called with the selected option value */
  onChange: (value: string) => void;
  /** Filter options, rendered as a segmented control when there are at most 4 and the list is wide */
  options: EntityListFilterOption[];
  /** Filters items inside the list, when omitted the host filters `items` itself */
  filter?: (item: T, value: string) => boolean;
  /** Accessible label of the filter control, `Filter` by default */
  label?: string;
}

export interface EntityListItemState {
  /** Whether the item is the selected one */
  selected: boolean;
}

export interface EntityListLabels {
  /** Retry button of the error alert, `Retry` by default */
  retry: string;
  /** Text shown when nothing is left to show and there is no `empty` state: after a search, a filter, or filtering by the host; `No results` by default */
  noResults: string;
  /** Search placeholder when `search.placeholder` is not set, `Search` by default */
  search: string;
  /** Filter control label when `filters.label` is not set, `Filter` by default */
  filter: string;
  /** Button under `noResults` that clears the search query, `Clear search` by default */
  clearSearch: string;
  /** Name of the skeleton rows for screen readers, `Loading` by default */
  loading: string;
}

export const DEFAULT_ENTITY_LIST_LABELS: EntityListLabels = {
  retry: 'Retry',
  noResults: 'No results',
  search: 'Search',
  filter: 'Filter',
  clearSearch: 'Clear search',
  loading: 'Loading',
};

export interface EntityListProps<T> {
  /** Items to render */
  items: T[];
  /** Returns a stable unique id of an item */
  getId: (item: T) => string;
  /** Renders an item, usually with `EntityListItem` */
  renderItem: (item: T, state: EntityListItemState) => React.ReactNode;
  /** Id of the selected item */
  selectedId?: string | null;
  /** Called when an item is clicked or chosen with Enter */
  onSelect?: (item: T) => void;
  /** Returns whether an item is disabled, disabled items are skipped by the keyboard and cannot be selected */
  isItemDisabled?: (item: T) => boolean;
  /** Shows skeleton rows instead of items */
  loading?: boolean;
  /** Number of skeleton rows, `4` by default */
  skeletonCount?: number;
  /** Error message, shown instead of items */
  error?: React.ReactNode;
  /** Called by the retry button of the error alert, the button is rendered only when set */
  onRetry?: () => void;
  /** Empty state shown when there are no items and no search query */
  empty?: EntityListEmpty;
  /** Search input above the list */
  search?: EntityListSearch<T>;
  /** Filter control above the list */
  filters?: EntityListFilters<T>;
  /** Hides the search field and the filter control while `items` is empty and the query is blank, so the empty state holds the only first step; `toolbar` stays; `false` by default */
  hideControlsWhenEmpty?: boolean;
  /** Returns the group of an item, groups get headers */
  groupBy?: (item: T) => string;
  /** Group keys rendered first in this order, other groups follow in order of appearance */
  groupOrder?: string[];
  /** Shows the number of items next to each group header, `false` by default */
  withGroupCount?: boolean;
  /** Arrow keys wrap from the last item to the first and back, `false` by default */
  loop?: boolean;
  /** Content rendered to the right of the search input, for example an add button */
  toolbar?: React.ReactNode;
  /** Accessible label of the list */
  ariaLabel?: string;
  /** Overrides of the default English labels */
  labels?: Partial<EntityListLabels>;
  /** The list fills the height of its flex parent and scrolls under a fixed toolbar, `false` by default */
  scrollable?: boolean;
  /** Class names added to inner parts: `toolbar` (search, toolbar and filter), `body` (the scroll region of a `scrollable` list) */
  classNames?: Partial<Record<'toolbar' | 'body', string>>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

const WIDE_FILTERS_WIDTH = 480;

function EntityListInner<T>({
  items,
  getId,
  renderItem,
  selectedId,
  onSelect,
  isItemDisabled,
  loading = false,
  skeletonCount = 4,
  error,
  onRetry,
  empty,
  search: searchProp,
  filters: filtersProp,
  hideControlsWhenEmpty = false,
  groupBy,
  groupOrder,
  withGroupCount = false,
  loop = false,
  toolbar,
  ariaLabel,
  labels: labelsProp,
  scrollable = false,
  classNames,
  className,
  style,
}: EntityListProps<T>) {
  const labels = { ...DEFAULT_ENTITY_LIST_LABELS, ...labelsProp };
  const controlsHidden =
    hideControlsWhenEmpty && !loading && !error && items.length === 0 && !searchProp?.value.trim();
  const search = controlsHidden ? undefined : searchProp;
  const filters = controlsHidden ? undefined : filtersProp;
  const baseId = useId();
  const { ref: sizeRef, width } = useElementSize<HTMLDivElement>();
  const rootRef = useRef<HTMLDivElement>(null);
  const mergedRootRef = useMergedRef(sizeRef, rootRef);
  const optionRefs = useRef(new Map<string, HTMLDivElement>());
  const searchRef = useRef<HTMLInputElement>(null);
  const focusedRef = useRef<{ id: string; index: number } | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const reduceMotion = useReducedMotion();

  const visibleItems = useMemo(() => {
    const byFilter =
      filters?.filter && filters.value
        ? items.filter((item) => filters.filter!(item, filters.value))
        : items;
    return filterEntities(byFilter, search?.value ?? '', search?.filter);
  }, [items, filters, search]);

  const groups = useMemo(
    () => groupEntities(visibleItems, groupBy, groupOrder),
    [visibleItems, groupBy, groupOrder]
  );

  const flat = useMemo(() => groups.flatMap((group) => group.items), [groups]);
  const flatIds = useMemo(() => flat.map(getId), [flat, getId]);
  const disabled = useMemo(
    () => flat.map((item) => isItemDisabled?.(item) ?? false),
    [flat, isItemDisabled]
  );

  const tabbableId = (() => {
    for (const candidate of [activeId, selectedId]) {
      const index = candidate ? flatIds.indexOf(candidate) : -1;
      if (index !== -1 && !disabled[index]) {
        return candidate;
      }
    }
    const first = findEdgeEnabledIndex(disabled, 'first');
    return first === -1 ? null : flatIds[first];
  })();

  const focusIndex = (index: number) => {
    if (index === -1) {
      return;
    }
    const id = flatIds[index];
    setActiveId(id);
    optionRefs.current.get(id)?.focus();
  };

  useEffect(() => {
    const focused = focusedRef.current;
    if (!focused) {
      return;
    }
    const active = document.activeElement;
    if (active && active !== document.body) {
      if (!rootRef.current?.contains(active)) {
        focusedRef.current = null;
      }
      return;
    }
    if (loading || error) {
      return;
    }
    if (flatIds.length === 0) {
      focusedRef.current = null;
      searchRef.current?.focus();
      return;
    }
    const kept = flatIds.indexOf(focused.id);
    const from = kept === -1 ? Math.min(focused.index, flatIds.length - 1) : kept;
    const forward = findNextEnabledIndex(disabled, from - 1, 1);
    const target = forward === -1 ? findNextEnabledIndex(disabled, from, -1) : forward;
    if (target === -1) {
      focusedRef.current = null;
      return;
    }
    optionRefs.current.get(flatIds[target])?.focus();
  });

  const step = (index: number, direction: 1 | -1) => {
    const next = findNextEnabledIndex(disabled, index, direction);
    if (!loop || next !== index) {
      return next;
    }
    return findEdgeEnabledIndex(disabled, direction === 1 ? 'first' : 'last');
  };

  const handleSearchKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' && tabbableId) {
      event.preventDefault();
      focusIndex(flatIds.indexOf(tabbableId));
    } else if (event.key === 'Escape' && search?.value) {
      event.preventDefault();
      search.onChange('');
    }
  };

  const clearSearch = () => {
    search?.onChange('');
    searchRef.current?.focus();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>, index: number, item: T) => {
    if (event.target !== event.currentTarget) {
      return;
    }
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        focusIndex(step(index, 1));
        break;
      case 'ArrowUp':
        event.preventDefault();
        focusIndex(step(index, -1));
        break;
      case 'Home':
        event.preventDefault();
        focusIndex(findEdgeEnabledIndex(disabled, 'first'));
        break;
      case 'End':
        event.preventDefault();
        focusIndex(findEdgeEnabledIndex(disabled, 'last'));
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (!disabled[index]) {
          onSelect?.(item);
        }
        break;
    }
  };

  const filterControl = filters && filters.options.length > 0 && (
    <FilterControl
      filters={filters}
      wide={width >= WIDE_FILTERS_WIDTH}
      measuring={width === 0}
      defaultLabel={labels.filter}
    />
  );

  const header =
    search || toolbar || filterControl ? (
      <Stack gap="xs" data-part="toolbar" className={classNames?.toolbar}>
        {(search || toolbar) && (
          <Group gap="xs" wrap="nowrap">
            {search && (
              <TextInput
                ref={searchRef}
                flex={1}
                miw={0}
                value={search.value}
                onChange={(event) => search.onChange(event.currentTarget.value)}
                onKeyDown={handleSearchKeyDown}
                placeholder={search.placeholder ?? labels.search}
                aria-label={search.placeholder ?? labels.search}
                data-autofocus={search.dataAutofocus || undefined}
                leftSection={<IconSearch size={16} />}
              />
            )}
            {toolbar && (
              <Group gap="xs" wrap="nowrap" ml={search ? undefined : 'auto'}>
                {toolbar}
              </Group>
            )}
          </Group>
        )}
        {filterControl}
      </Stack>
    ) : null;

  let body: React.ReactNode;
  let announcement = '';
  if (loading) {
    body = (
      <Stack gap={0} role="status" aria-busy="true" aria-label={labels.loading}>
        {Array.from({ length: skeletonCount }, (_, index) => (
          <Group key={index} gap="sm" wrap="nowrap" px="sm" py="xs">
            <Skeleton circle height={28} animate={!reduceMotion} />
            <Stack gap={6} flex={1}>
              <Skeleton height={10} width="55%" radius="sm" animate={!reduceMotion} />
              <Skeleton height={8} width="85%" radius="sm" animate={!reduceMotion} />
            </Stack>
          </Group>
        ))}
      </Stack>
    );
  } else if (error) {
    body = (
      <Box className={classes.state}>
        <Alert color="red" variant="light" icon={<IconAlertCircle size={18} />}>
          <Stack gap="xs" align="flex-start">
            <Text size="sm">{error}</Text>
            {onRetry && (
              <Button
                size="xs"
                variant="light"
                color="red"
                className={classes.retry}
                onClick={onRetry}
              >
                {labels.retry}
              </Button>
            )}
          </Stack>
        </Alert>
      </Box>
    );
  } else if (flat.length === 0) {
    const isSearching = !!search?.value.trim();
    const untouched = !isSearching && items.length === 0;
    if (!(untouched && empty)) {
      announcement = labels.noResults;
    }
    body = (
      <Box className={classes.state}>
        {untouched && empty ? (
          <EmptyState
            size="sm"
            py="lg"
            title={empty.title}
            description={empty.description}
            icon={empty.icon}
            classNames={{ root: classes.empty, title: classes.emptyTitle }}
          >
            {empty.action && <EmptyState.Actions>{empty.action}</EmptyState.Actions>}
          </EmptyState>
        ) : (
          <Stack gap="xs" align="center" py="lg">
            <Text size="sm" c="dimmed" ta="center">
              {labels.noResults}
            </Text>
            {search?.value && (
              <Button size="xs" variant="default" className={classes.clear} onClick={clearSearch}>
                {labels.clearSearch}
              </Button>
            )}
          </Stack>
        )}
      </Box>
    );
  } else {
    let flatIndex = 0;
    body = (
      <EntityListOptionContext.Provider value>
        <Stack gap={4} role="listbox" aria-label={ariaLabel} className={classes.list}>
          {groups.map((group, groupIndex) => {
            const options = group.items.map((item) => {
              const index = flatIndex++;
              const id = flatIds[index];
              const selected = id === selectedId;
              return (
                <Box
                  key={id}
                  ref={(node: HTMLDivElement | null) => {
                    if (node) {
                      optionRefs.current.set(id, node);
                    } else {
                      optionRefs.current.delete(id);
                    }
                  }}
                  role="option"
                  aria-selected={selected}
                  aria-disabled={disabled[index] || undefined}
                  tabIndex={id === tabbableId ? 0 : -1}
                  className={classes.option}
                  onFocus={() => {
                    focusedRef.current = { id, index };
                    setActiveId(id);
                  }}
                  onBlur={(event: React.FocusEvent<HTMLDivElement>) => {
                    if (event.relatedTarget || event.target.isConnected) {
                      focusedRef.current = null;
                    }
                  }}
                  onClick={() => {
                    setActiveId(id);
                    if (!disabled[index]) {
                      onSelect?.(item);
                    }
                  }}
                  onKeyDown={(event: React.KeyboardEvent<HTMLDivElement>) =>
                    handleKeyDown(event, index, item)
                  }
                >
                  <EntityListCurrentRowContext.Provider value={id === tabbableId}>
                    {renderItem(item, { selected })}
                  </EntityListCurrentRowContext.Provider>
                </Box>
              );
            });

            if (!groupBy) {
              return <React.Fragment key="__ungrouped">{options}</React.Fragment>;
            }
            const labelId = `${baseId}-group-${groupIndex}`;
            return (
              <Stack
                key={group.key}
                gap={2}
                role="group"
                aria-labelledby={labelId}
                className={classes.group}
              >
                <Group gap={6} wrap="nowrap" className={classes.groupLabel}>
                  <Text id={labelId} inherit span>
                    {group.key}
                  </Text>
                  {withGroupCount && (
                    <Badge size="xs" variant="light" color="gray" data-part="group-count">
                      {group.items.length}
                    </Badge>
                  )}
                </Group>
                {options}
              </Stack>
            );
          })}
        </Stack>
      </EntityListOptionContext.Provider>
    );
  }

  return (
    <Stack
      ref={mergedRootRef}
      gap="sm"
      className={cx(classes.root, className)}
      style={style}
      data-scrollable={scrollable || undefined}
    >
      {header}
      {scrollable ? (
        <Box data-part="body" className={cx(classes.body, classNames?.body)}>
          {body}
        </Box>
      ) : (
        body
      )}
      <VisuallyHidden role="status" data-part="announcer">
        {announcement}
      </VisuallyHidden>
    </Stack>
  );
}

function FilterControl<T>({
  filters,
  wide,
  measuring,
  defaultLabel,
}: {
  filters: EntityListFilters<T>;
  wide: boolean;
  measuring: boolean;
  defaultLabel: string;
}) {
  const label = filters.label ?? defaultLabel;
  const measuringProps = { className: classes.measured, 'data-measuring': measuring || undefined };

  if (wide && filters.options.length <= 4) {
    return (
      <SegmentedControl
        {...measuringProps}
        size="xs"
        aria-label={label}
        value={filters.value}
        onChange={filters.onChange}
        data={filters.options.map((option) => ({
          value: option.value,
          label:
            option.count === undefined ? (
              option.label
            ) : (
              <Group gap={6} wrap="nowrap" justify="center">
                <span>{option.label}</span>
                <Badge size="xs" variant="light" color="gray" circle={option.count < 10}>
                  {option.count}
                </Badge>
              </Group>
            ),
        }))}
      />
    );
  }

  return (
    <Select
      {...measuringProps}
      size="sm"
      aria-label={label}
      allowDeselect={false}
      value={filters.value}
      onChange={(value) => value !== null && filters.onChange(value)}
      data={filters.options.map((option) => ({
        value: option.value,
        label: option.count === undefined ? option.label : `${option.label} (${option.count})`,
      }))}
    />
  );
}

const EntityListMemo = memo(EntityListInner);

EntityListMemo.displayName = 'EntityList';

export const EntityList = EntityListMemo as <T>(props: EntityListProps<T>) => React.ReactElement;
