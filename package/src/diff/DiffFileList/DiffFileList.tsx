import React, { memo, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ActionIcon,
  Alert,
  Badge,
  Button,
  EmptyState,
  Group,
  SegmentedControl,
  Select,
  Skeleton,
  Stack,
  Text,
  TextInput,
  Tooltip,
  Tree,
  useTree,
  VisuallyHidden,
  type RenderTreeNodePayload,
  type TreeNodeData,
} from '@mantine/core';
import {
  IconAlertCircle,
  IconBinaryTree2,
  IconCheck,
  IconChevronRight,
  IconCircleCheck,
  IconCircleX,
  IconFileDiff,
  IconFolder,
  IconFolderOpen,
  IconList,
  IconSearch,
} from '@tabler/icons-react';
import { useOverlayAutofocus } from '../../hooks/use-overlay-autofocus';
import { CompactSearch } from '../../primitives/CompactSearch/CompactSearch';
import { EntityList } from '../../primitives/EntityList/EntityList';
import { EntityListItem } from '../../primitives/EntityList/EntityListItem';
import { VisuallyHiddenStatus } from '../../primitives/VisuallyHiddenStatus/VisuallyHiddenStatus';
import { cx } from '../../utils/cx';
import { DiffStats, FileIcon, FileStatusBadge, getFileStatusLabel } from '../DiffMeta';
import {
  buildFileTree,
  computeFileStats,
  countChangesByStatus,
  filterChanges,
  splitPath,
  type FileTreeNode,
} from '../file-tree';
import { resolveDiffLabels } from '../labels';
import type { DiffLabels, FileChange, FileChangeStatus, FileDecision, FileStats } from '../types';
import classes from './DiffFileList.module.css';

export type DiffFileListView = 'list' | 'tree';

export interface DiffFileListProps {
  /** Changed files */
  changes: FileChange[];
  /** Path of the selected file */
  selectedPath?: string | null;
  /** Called when a file is clicked or chosen with Enter */
  onSelect?: (change: FileChange) => void;
  /** Paths marked as viewed, shown with a check */
  viewedPaths?: string[];
  /** Accept or reject decision per path */
  decisions?: Record<string, FileDecision>;
  /** Layout, controlled */
  view?: DiffFileListView;
  /** Initial layout when uncontrolled, `list` by default */
  defaultView?: DiffFileListView;
  /** Called when the user switches between list and tree */
  onViewChange?: (view: DiffFileListView) => void;
  /** One toolbar row: search behind an icon, ghost status filter and view toggles */
  compact?: boolean;
  /** Marks the search field, or the search button when compact, with `data-autofocus` for an enclosing Drawer or Modal */
  searchAutofocus?: boolean;
  /** Shows skeleton rows */
  loading?: boolean;
  /** Error message shown instead of the files */
  error?: React.ReactNode;
  /** Called by the retry button of the error alert */
  onRetry?: () => void;
  /** Overrides of the default English labels */
  labels?: Partial<DiffLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

const ROW_ENTRANCE_MS = 420;

const STATUS_ORDER: FileChangeStatus[] = ['modified', 'added', 'deleted', 'renamed'];

function toTreeData(nodes: FileTreeNode[]): TreeNodeData[] {
  return nodes.map((node) => ({
    value: node.type === 'folder' ? `folder:${node.path}` : node.path,
    label: node.name,
    children: node.type === 'folder' ? toTreeData(node.children) : undefined,
    nodeProps: { node },
  }));
}

function treeDepth(nodes: FileTreeNode[]): number {
  return nodes.reduce(
    (deepest, node) =>
      node.type === 'folder' ? Math.max(deepest, 1 + treeDepth(node.children)) : deepest,
    1
  );
}

function collectFolderValues(nodes: FileTreeNode[]): string[] {
  return nodes.flatMap((node) =>
    node.type === 'folder' ? [`folder:${node.path}`, ...collectFolderValues(node.children)] : []
  );
}

/** Changed files as a list or a folder tree with status, line counts, search and a status filter */
export const DiffFileList = memo(function DiffFileList({
  changes,
  selectedPath,
  onSelect,
  viewedPaths,
  decisions,
  view: viewProp,
  defaultView = 'list',
  onViewChange,
  compact = false,
  searchAutofocus = false,
  loading,
  error,
  onRetry,
  labels: labelsProp,
  className,
  style,
}: DiffFileListProps) {
  const labels = useMemo(() => resolveDiffLabels(labelsProp), [labelsProp]);
  const [innerView, setInnerView] = useState(defaultView);
  const view = viewProp ?? innerView;
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useOverlayAutofocus(rootRef, searchAutofocus);
  const [selectedStatus, setStatus] = useState<FileChangeStatus | 'all'>('all');

  const statsByPath = useMemo(
    () => new Map(changes.map((change) => [change.path, computeFileStats(change)])),
    [changes]
  );
  const largestChange = useMemo(() => {
    let largest = 0;
    for (const change of changes) {
      if (!change.binary) {
        const stats = statsByPath.get(change.path);
        largest = Math.max(largest, (stats?.additions ?? 0) + (stats?.deletions ?? 0));
      }
    }
    return largest;
  }, [changes, statsByPath]);
  const knownPathsRef = useRef<Set<string> | null>(null);
  const entranceTimersRef = useRef(new Set<number>());
  const [freshPaths, setFreshPaths] = useState<ReadonlySet<string>>(() => new Set());
  useLayoutEffect(() => {
    if (knownPathsRef.current === null) {
      knownPathsRef.current = new Set(changes.map((change) => change.path));
      return;
    }
    const known = knownPathsRef.current;
    const arrived = changes.map((change) => change.path).filter((path) => !known.has(path));
    if (arrived.length === 0) {
      return;
    }
    arrived.forEach((path) => known.add(path));
    setFreshPaths((fresh) => new Set([...fresh, ...arrived]));
    const timers = entranceTimersRef.current;
    const timer = window.setTimeout(() => {
      timers.delete(timer);
      setFreshPaths((fresh) => {
        const next = new Set(fresh);
        arrived.forEach((path) => next.delete(path));
        return next;
      });
    }, ROW_ENTRANCE_MS);
    timers.add(timer);
  }, [changes]);
  useEffect(() => {
    const timers = entranceTimersRef.current;
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, []);
  const summary = useMemo(() => {
    let additions = 0;
    let deletions = 0;
    for (const stats of statsByPath.values()) {
      additions += stats.additions;
      deletions += stats.deletions;
    }
    return { files: changes.length, additions, deletions };
  }, [statsByPath, changes.length]);
  const statusCounts = useMemo(() => countChangesByStatus(changes), [changes]);
  const statusOptions = STATUS_ORDER.filter((item) => statusCounts[item] > 0);
  const status =
    selectedStatus !== 'all' && statusOptions.length > 1 && statusOptions.includes(selectedStatus)
      ? selectedStatus
      : 'all';
  const visible = useMemo(() => filterChanges(changes, query, status), [changes, query, status]);
  const viewed = useMemo(() => new Set(viewedPaths), [viewedPaths]);

  const changeView = (next: string) => {
    setInnerView(next as DiffFileListView);
    onViewChange?.(next as DiffFileListView);
  };

  const renderBadges = (change: FileChange) => {
    const decision = decisions?.[change.path];
    return (
      <>
        {viewed.has(change.path) && (
          <IconCheck size={14} className={classes.viewed} role="img" aria-label={labels.viewed} />
        )}
        {decision && (
          <Badge
            size="xs"
            variant="light"
            color={decision === 'accepted' ? 'green' : 'red'}
            tt="none"
            className={classes.decision}
          >
            {decision === 'accepted' ? labels.accepted : labels.rejected}
          </Badge>
        )}
        {decision && (
          <span
            className={classes.decisionMark}
            data-decision={decision}
            role="img"
            aria-label={decision === 'accepted' ? labels.accepted : labels.rejected}
            title={decision === 'accepted' ? labels.accepted : labels.rejected}
          >
            {decision === 'accepted' ? (
              <IconCircleCheck size={14} aria-hidden />
            ) : (
              <IconCircleX size={14} aria-hidden />
            )}
          </span>
        )}
      </>
    );
  };

  let body: React.ReactNode;
  if (loading) {
    body = (
      <Stack gap="xs" aria-busy="true" px="xs">
        {Array.from({ length: 5 }, (_, index) => (
          <Group key={index} gap="sm" wrap="nowrap">
            <Skeleton height={16} width={16} radius="sm" />
            <Skeleton height={10} width={`${50 + ((index * 13) % 35)}%`} radius="sm" />
          </Group>
        ))}
      </Stack>
    );
  } else if (error) {
    body = (
      <Alert color="red" variant="light" icon={<IconAlertCircle size={16} />}>
        <Stack gap="xs" align="flex-start">
          <Text size="sm">{error}</Text>
          {onRetry && (
            <Button size="xs" variant="light" color="red" onClick={onRetry}>
              {labels.retry}
            </Button>
          )}
        </Stack>
      </Alert>
    );
  } else if (changes.length === 0) {
    body = <EmptyState size="sm" py="lg" icon={<IconFileDiff />} title={labels.noFiles} />;
  } else if (visible.length === 0) {
    body = (
      <Text size="sm" c="dimmed" ta="center" py="lg" aria-hidden>
        {labels.noMatchingFiles}
      </Text>
    );
  } else if (view === 'tree') {
    body = (
      <FileTree
        changes={visible}
        selectedPath={selectedPath}
        onSelect={onSelect}
        labels={labels}
        renderBadges={renderBadges}
        statsByPath={statsByPath}
        freshPaths={freshPaths}
        largestChange={largestChange}
      />
    );
  } else {
    body = (
      <EntityList<FileChange>
        items={visible}
        getId={(change) => change.path}
        selectedId={selectedPath}
        onSelect={onSelect}
        ariaLabel={labels.filesChanged(visible.length)}
        renderItem={(change, { selected }) => {
          const { directory, name } = splitPath(change.path);
          const stats = statsByPath.get(change.path) ?? computeFileStats(change);
          return (
            <EntityListItem
              selected={selected}
              icon={<FileIcon path={change.path} />}
              title={
                <Text
                  span
                  inherit
                  title={name}
                  td={change.status === 'deleted' ? 'line-through' : undefined}
                >
                  {name}
                </Text>
              }
              description={
                change.previousPath && change.previousPath !== change.path
                  ? `${change.previousPath} → ${directory || './'}`
                  : directory || undefined
              }
              descriptionLines={1}
              status={
                <FileStatusBadge
                  status={change.status}
                  untracked={change.untracked}
                  label={getFileStatusLabel(change.status, labels, change.untracked)}
                />
              }
              badges={renderBadges(change)}
              rowProps={{
                'data-new': freshPaths.has(change.path) || undefined,
              }}
              className={classes.row}
              meta={
                change.binary ? (
                  <Text span size="xs" c="dimmed">
                    {labels.binaryFile}
                  </Text>
                ) : (
                  <DiffStats
                    additions={stats.additions}
                    deletions={stats.deletions}
                    max={largestChange}
                  />
                )
              }
            />
          );
        }}
      />
    );
  }

  const statusSelectData = [
    { value: 'all', label: `${labels.allStatuses} (${changes.length})` },
    ...statusOptions.map((item) => ({
      value: item,
      label: `${getFileStatusLabel(item, labels)} (${statusCounts[item]})`,
    })),
  ];
  const hasData = changes.length > 0 && !loading && !error;
  const announcement = (
    <VisuallyHiddenStatus>
      {hasData && visible.length === 0 ? labels.noMatchingFiles : ''}
    </VisuallyHiddenStatus>
  );

  const closeSearch = () => {
    setQuery('');
    setSearchOpen(false);
  };

  if (compact) {
    return (
      <Stack
        ref={rootRef}
        gap={4}
        tabIndex={searchAutofocus ? -1 : undefined}
        data-autofocus={searchAutofocus || undefined}
        className={cx(classes.root, classes.focusTarget, className)}
        style={style}
      >
        <Group gap={4} wrap="nowrap" mih={30}>
          <CompactSearch
            opened={searchOpen}
            onOpen={() => setSearchOpen(true)}
            onClose={closeSearch}
            value={query}
            onChange={setQuery}
            labels={{ search: labels.searchFiles, close: labels.closeSearch }}
          />
          {!searchOpen && (
            <Group
              gap={6}
              wrap="wrap"
              justify="flex-end"
              miw={0}
              flex={1}
              className={classes.summary}
            >
              {hasData && (
                <>
                  <DiffStats additions={summary.additions} deletions={summary.deletions} />
                  <Text size="xs" c="dimmed">
                    {labels.filesChanged(summary.files)}
                  </Text>
                </>
              )}
            </Group>
          )}
          {hasData && statusOptions.length > 1 && (
            <Select
              size="xs"
              variant="unstyled"
              className={classes.ghostFilter}
              aria-label={labels.statusFilter}
              allowDeselect={false}
              value={status}
              onChange={(value) => value && setStatus(value as FileChangeStatus | 'all')}
              data={statusSelectData}
              classNames={{ input: classes.ghostSelect }}
            />
          )}
          <ActionIcon.Group>
            {(['list', 'tree'] as const).map((item) => (
              <Tooltip
                key={item}
                label={item === 'list' ? labels.viewList : labels.viewTree}
                withArrow
              >
                <ActionIcon
                  variant={view === item ? 'light' : 'subtle'}
                  color="gray"
                  size="sm"
                  aria-label={item === 'list' ? labels.viewList : labels.viewTree}
                  aria-pressed={view === item}
                  onClick={() => changeView(item)}
                >
                  {item === 'list' ? <IconList size={14} /> : <IconBinaryTree2 size={14} />}
                </ActionIcon>
              </Tooltip>
            ))}
          </ActionIcon.Group>
        </Group>
        {body}
        {announcement}
      </Stack>
    );
  }

  return (
    <Stack ref={rootRef} gap="xs" className={cx(classes.root, className)} style={style}>
      <Group gap="xs" wrap="nowrap">
        <TextInput
          flex={1}
          miw={0}
          size="xs"
          value={query}
          onChange={(event) => setQuery(event.currentTarget.value)}
          placeholder={labels.searchFiles}
          aria-label={labels.searchFiles}
          data-autofocus={searchAutofocus || undefined}
          leftSection={<IconSearch size={14} />}
        />
        <SegmentedControl
          size="xs"
          aria-label={`${labels.viewList} / ${labels.viewTree}`}
          value={view}
          onChange={changeView}
          data={[
            {
              value: 'list',
              label: (
                <Tooltip label={labels.viewList} withArrow>
                  <Group gap={0} wrap="nowrap" justify="center">
                    <IconList size={14} />
                    <VisuallyHidden>{labels.viewList}</VisuallyHidden>
                  </Group>
                </Tooltip>
              ),
            },
            {
              value: 'tree',
              label: (
                <Tooltip label={labels.viewTree} withArrow>
                  <Group gap={0} wrap="nowrap" justify="center">
                    <IconBinaryTree2 size={14} />
                    <VisuallyHidden>{labels.viewTree}</VisuallyHidden>
                  </Group>
                </Tooltip>
              ),
            },
          ]}
        />
      </Group>
      {hasData && (
        <Group gap="xs" wrap="nowrap" justify="space-between" className={classes.toolbar}>
          <Group
            gap={6}
            wrap="wrap"
            justify="flex-end"
            miw={0}
            flex={1}
            className={classes.toolbarSummary}
          >
            <DiffStats additions={summary.additions} deletions={summary.deletions} />
            <Text size="xs" c="dimmed">
              {labels.filesChanged(summary.files)}
            </Text>
          </Group>
          {statusOptions.length > 1 && (
            <Select
              size="xs"
              className={classes.filter}
              aria-label={labels.statusFilter}
              allowDeselect={false}
              value={status}
              onChange={(value) => value && setStatus(value as FileChangeStatus | 'all')}
              data={statusSelectData}
            />
          )}
        </Group>
      )}
      {body}
      {announcement}
    </Stack>
  );
});

DiffFileList.displayName = 'DiffFileList';

interface FileTreeProps {
  changes: FileChange[];
  selectedPath?: string | null;
  onSelect?: (change: FileChange) => void;
  labels: DiffLabels;
  renderBadges: (change: FileChange) => React.ReactNode;
  statsByPath: ReadonlyMap<string, FileStats>;
  freshPaths: ReadonlySet<string>;
  largestChange: number;
}

const TYPEAHEAD_RESET_MS = 500;

function collectVisible(
  nodes: FileTreeNode[],
  collapsed: ReadonlySet<string>,
  into: string[] = []
): string[] {
  for (const node of nodes) {
    if (node.type === 'folder') {
      const value = `folder:${node.path}`;
      into.push(value);
      if (!collapsed.has(value)) {
        collectVisible(node.children, collapsed, into);
      }
    } else {
      into.push(node.path);
    }
  }
  return into;
}

function collectNames(
  nodes: FileTreeNode[],
  into = new Map<string, string>()
): Map<string, string> {
  for (const node of nodes) {
    if (node.type === 'folder') {
      into.set(`folder:${node.path}`, node.name);
      collectNames(node.children, into);
    } else {
      into.set(node.path, node.name);
    }
  }
  return into;
}

function syncTreeItem(
  label: HTMLElement | null,
  level: number,
  expanded: boolean | undefined,
  tabStop: boolean
) {
  const item = label?.parentElement;
  if (!item) {
    return;
  }
  item.setAttribute('aria-level', String(level));
  if (expanded === undefined) {
    item.removeAttribute('aria-expanded');
  } else {
    item.setAttribute('aria-expanded', String(expanded));
  }
  item.tabIndex = tabStop ? 0 : -1;
}

function focusTreeItem(item: Element | undefined) {
  if (item instanceof HTMLElement) {
    item.setAttribute('data-focus-ring', 'true');
    item.focus();
  }
}

function FileTree({
  changes,
  selectedPath,
  onSelect,
  labels,
  renderBadges,
  statsByPath,
  freshPaths,
  largestChange,
}: FileTreeProps) {
  const nodes = useMemo(() => buildFileTree(changes), [changes]);
  const data = useMemo(() => toTreeData(nodes), [nodes]);
  const names = useMemo(() => collectNames(nodes), [nodes]);
  const depth = useMemo(() => treeDepth(nodes), [nodes]);
  const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set());
  const typeahead = useRef({ query: '', time: 0 });

  const expandedState = useMemo(() => {
    const state: Record<string, boolean> = {};
    for (const value of collectFolderValues(nodes)) {
      state[value] = !collapsed.has(value);
    }
    return state;
  }, [nodes, collapsed]);

  const tabStop = useMemo(() => {
    const visibleValues = collectVisible(nodes, collapsed);
    return selectedPath && visibleValues.includes(selectedPath) ? selectedPath : visibleValues[0];
  }, [nodes, collapsed, selectedPath]);

  const tree = useTree({
    expandedState,
    onExpandedStateChange: (state) =>
      setCollapsed(
        new Set(
          Object.entries(state)
            .filter(([, expanded]) => !expanded)
            .map(([value]) => value)
        )
      ),
    selectedState: selectedPath ? [selectedPath] : [],
  });

  const byPath = useMemo(() => new Map(changes.map((change) => [change.path, change])), [changes]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLUListElement>) => {
    const target = event.target as HTMLElement;
    if (target.getAttribute('role') !== 'treeitem') {
      return;
    }
    const value = target.dataset.value ?? '';
    const change = byPath.get(value);
    const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[role=treeitem]'));

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (change) {
        onSelect?.(change);
      } else if (value) {
        tree.toggleExpanded(value);
      }
      return;
    }
    if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      focusTreeItem(items[event.key === 'Home' ? 0 : items.length - 1]);
      return;
    }
    if (
      event.key.length === 1 &&
      event.key !== ' ' &&
      !event.altKey &&
      !event.ctrlKey &&
      !event.metaKey
    ) {
      const now = event.timeStamp;
      const previous = typeahead.current;
      const query = (
        now - previous.time > TYPEAHEAD_RESET_MS ? event.key : previous.query + event.key
      ).toLowerCase();
      typeahead.current = { query, time: now };
      const start = items.indexOf(target);
      const ordered = [
        ...items.slice(start + (query.length === 1 ? 1 : 0)),
        ...items.slice(0, start + (query.length === 1 ? 1 : 0)),
      ];
      const match = ordered.find((item) =>
        (names.get(item.dataset.value ?? '') ?? '').toLowerCase().startsWith(query)
      );
      if (match) {
        event.preventDefault();
        focusTreeItem(match);
      }
    }
  };

  const renderNode = ({ node, level, expanded, selected, elementProps }: RenderTreeNodePayload) => {
    const item = node.nodeProps?.node as FileTreeNode;
    if (item.type === 'folder') {
      return (
        <Group
          {...elementProps}
          ref={(label: HTMLDivElement | null) =>
            syncTreeItem(label, level, expanded, node.value === tabStop)
          }
          gap={6}
          wrap="nowrap"
          className={cx(elementProps.className, classes.node)}
          data-expanded={expanded || undefined}
          onClick={(event: React.MouseEvent) => {
            elementProps.onClick(event);
            tree.toggleExpanded(node.value);
          }}
        >
          <ActionIcon
            component="span"
            variant="transparent"
            color="gray"
            size="xs"
            className={classes.chevron}
            data-expanded={expanded || undefined}
            aria-hidden
          >
            <IconChevronRight size={12} />
          </ActionIcon>
          <IconFolder
            size={16}
            className={cx(classes.folderIcon, classes.folderClosed)}
            aria-hidden
          />
          {expanded && (
            <IconFolderOpen
              size={16}
              className={cx(classes.folderIcon, classes.folderOpen)}
              aria-hidden
            />
          )}
          <Text
            size="sm"
            truncate="end"
            miw={0}
            title={item.name}
            className={cx(classes.name, classes.folderName)}
          >
            {item.name}
          </Text>
        </Group>
      );
    }

    const stats = statsByPath.get(item.path) ?? computeFileStats(item.change);
    return (
      <Group
        {...elementProps}
        ref={(label: HTMLDivElement | null) =>
          syncTreeItem(label, level, undefined, node.value === tabStop)
        }
        gap={6}
        wrap="nowrap"
        className={cx(elementProps.className, classes.node)}
        data-selected={selected || undefined}
        data-new={freshPaths.has(item.path) || undefined}
        onClick={(event: React.MouseEvent) => {
          elementProps.onClick(event);
          onSelect?.(item.change);
        }}
      >
        <span className={classes.chevronSpace} aria-hidden />
        <FileIcon path={item.path} />
        <Text
          size="sm"
          truncate="end"
          miw={0}
          flex={1}
          title={item.name}
          className={classes.name}
          td={item.change.status === 'deleted' ? 'line-through' : undefined}
        >
          {item.name}
        </Text>
        <Group gap={6} wrap="nowrap" className={classes.meta}>
          {renderBadges(item.change)}
          <FileStatusBadge
            status={item.change.status}
            untracked={item.change.untracked}
            label={getFileStatusLabel(item.change.status, labels, item.change.untracked)}
          />
          {!item.change.binary && (
            <DiffStats
              additions={stats.additions}
              deletions={stats.deletions}
              max={largestChange}
            />
          )}
        </Group>
      </Group>
    );
  };

  return (
    <Tree
      data={data}
      tree={tree}
      expandOnClick={false}
      expandOnSpace={false}
      levelOffset="var(--dfl-level)"
      style={{ '--dfl-depth': Math.max(depth - 1, 1) } as React.CSSProperties}
      renderNode={renderNode}
      onKeyDown={handleKeyDown}
      aria-label={labels.filesChanged(changes.length)}
      classNames={{
        root: classes.tree,
        node: classes.item,
        subtree: classes.subtree,
      }}
    />
  );
}
