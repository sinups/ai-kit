import React, { memo, useMemo } from 'react';
import { IconFileText, IconSearch } from '@tabler/icons-react';
import { useToolComplete } from '../hooks/use-tool-complete';
import type { SourceType } from '../icons/source-icons';
import { StatusMark } from '../primitives/StatusMark/StatusMark';
import { ToolRowBase } from '../ToolRowBase/ToolRowBase';
import type { ToolPart } from '../types';
import type { StepState, ToolCallStep } from '../types/timeline';
import { cx } from '../utils/cx';
import { formatCount } from '../utils/format-count';
import { getPartOutput, getToolStatus } from '../utils/format-tool';
import { useChatLabels } from '../labels/chat-labels';
import { resolveToolTitleLabels, toolRegistry } from './tool-registry';
import { formatToolDuration, getToolPartDuration } from './tool-timing';
import { noopComplete, useToolStep } from './use-tool-step';
import classes from './SearchTool.module.css';

export type SearchResult = { source: SourceType; title: string; date?: string };

export interface SearchToolLabels {
  /** Shimmer label while the search runs, `Searching...` by default */
  searching: string;
  /** Row label once the search has finished, `Found 3 results` by default */
  found: (count: number) => string;
  /** Caption before the full query at the top of the results panel, `Searched for` by default */
  searchedFor: string;
  /** Query shown when no step carries one, `searching...` by default */
  unknownQuery: string;
}

export const DEFAULT_SEARCH_TOOL_LABELS: SearchToolLabels = {
  searching: 'Searching...',
  found: (count) => `Found ${formatCount(count, 'result', 'results')}`,
  searchedFor: 'Searched for',
  unknownQuery: 'searching...',
};

export interface SearchGroupRichProps {
  /** Search steps rendered as one row, the first `searchQuery` is shown in the header */
  toolSteps: ToolCallStep[];
  /** Animation state of each step keyed by step id */
  stepStates: Record<string, StepState>;
  /** Called with the step id once its duration elapses */
  onStepComplete: (id: string) => void;
  /** Results shown in the expandable panel */
  results?: SearchResult[];
  /** Paths of matched files, listed after `results` in the expandable panel; repeated paths are shown once */
  files?: string[];
  /** Initial expanded state of the results panel */
  defaultOpen?: boolean;
  /** Row label once the search has finished, `labels.found` by default */
  completeLabel?: string;
  /** Icon before the row label in every look; without it a look with a leading icon column (Modern) draws a search icon and Default draws none */
  icon?: React.ReactNode;
  /** Muted text after the row label, such as the searched pattern; it may be shortened, so the panel header keeps the full `searchQuery` */
  detail?: string;
  /** Whether the search failed, the look status mark (Modern) then shows an error instead of a check */
  isError?: boolean;
  /** Time the finished search took in ms, see `getToolPartDuration`; a look that shows the status mark (Modern) prints it after the check, Default shows nothing for it */
  duration?: number;
  /** Overrides of the default English labels */
  labels?: Partial<SearchToolLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

function CompleteTracker({
  step,
  isAnimating,
  onComplete,
}: {
  step: ToolCallStep;
  isAnimating: boolean;
  onComplete: (id: string) => void;
}) {
  useToolComplete(isAnimating, step.duration, () => onComplete(step.id));
  return null;
}

/** "Searching..." row that expands into a list of search results */
export function SearchGroupRich({
  toolSteps,
  stepStates,
  onStepComplete,
  results = [],
  files: filesProp,
  defaultOpen,
  completeLabel,
  icon,
  detail,
  isError = false,
  duration,
  labels: labelsProp,
  className,
  style,
}: SearchGroupRichProps) {
  const contextLabels = useChatLabels('searchTool');
  const units = useChatLabels('durationUnits');
  const labels = { ...DEFAULT_SEARCH_TOOL_LABELS, ...contextLabels, ...labelsProp };
  const anyAnimating = toolSteps.some((s) => stepStates[s.id] === 'animating');
  const searchQuery = toolSteps.find((s) => s.searchQuery)?.searchQuery ?? labels.unknownQuery;
  const files = useMemo(() => [...new Set(filesProp ?? [])], [filesProp]);
  const totalResults = results.length;
  const hasExpandableContent = totalResults > 0 || files.length > 0;
  const markStatus = anyAnimating ? 'running' : isError ? 'error' : 'success';
  const finishedTime =
    markStatus === 'success' && duration !== undefined ? formatToolDuration(duration, units) : '';

  return (
    <>
      {toolSteps.map((step) => (
        <CompleteTracker
          key={step.id}
          step={step}
          isAnimating={stepStates[step.id] === 'animating'}
          onComplete={onStepComplete}
        />
      ))}
      <ToolRowBase
        shimmerLabel={labels.searching}
        completeLabel={completeLabel ?? labels.found(totalResults)}
        isAnimating={anyAnimating}
        icon={icon ?? <IconSearch className={classes.lookIcon} />}
        detail={detail}
        trailingContent={
          <span className={classes.trail}>
            <StatusMark status={markStatus} className={classes.statusMark} />
            {finishedTime && <span className={classes.duration}>{finishedTime}</span>}
          </span>
        }
        expandable={hasExpandableContent}
        defaultOpen={defaultOpen}
        className={cx(classes.card, className)}
        style={style}
      >
        <div className={classes.panel}>
          <div className={classes.header}>
            <span className={classes.headerLabel}>{labels.searchedFor}</span>{' '}
            <span className={classes.query} title={searchQuery}>
              &ldquo;{searchQuery}&rdquo;
            </span>
          </div>
          <div className={classes.list}>
            <div className={classes.items}>
              {results.map((result, i) => (
                <div key={i} className={classes.item}>
                  <span className={classes.itemIcon} aria-hidden>
                    <IconFileText size={16} />
                  </span>
                  <span className={classes.title}>{result.title}</span>
                  <span className={classes.meta}>{result.date || result.source}</span>
                </div>
              ))}
              {files.map((file) => (
                <div key={file} className={classes.item}>
                  <span className={classes.itemIcon} aria-hidden>
                    <IconFileText size={16} />
                  </span>
                  <span className={classes.title} title={file}>
                    {file}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </ToolRowBase>
    </>
  );
}

export interface SearchToolProps {
  /** Tool part in AI SDK v5 shape: `{ type, toolCallId, state, input, output }` */
  part: ToolPart;
  /** Results override, `part.output.results` is used when omitted */
  results?: SearchResult[];
  /** Matched file paths override, `part.output.filenames` of `tool-Grep` and `tool-Glob` is used when omitted */
  files?: string[];
  /** Initial expanded state of the results panel */
  defaultOpen?: boolean;
  /** Overrides of the default English labels */
  labels?: Partial<SearchToolLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

function normalizeResults(value: unknown): SearchResult[] | undefined {
  if (!Array.isArray(value)) {
    return undefined;
  }
  const parsed = value
    .map((item) => {
      if (!item || typeof item !== 'object') {
        return null;
      }
      const { source, title, date } = item as { source?: unknown; title?: unknown; date?: unknown };
      if (typeof source !== 'string' || typeof title !== 'string') {
        return null;
      }
      const result: SearchResult = { source: source as SourceType, title };
      if (typeof date === 'string') {
        result.date = date;
      }
      return result;
    })
    .filter((item): item is SearchResult => item !== null);
  return parsed.length > 0 ? parsed : undefined;
}

function normalizeFiles(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) {
    return undefined;
  }
  const files = [...new Set(value.filter((item): item is string => typeof item === 'string'))];
  return files.length > 0 ? files : undefined;
}

/** Renders `tool-WebSearch` / `tool-Grep` / `tool-Glob` parts */
export const SearchTool = memo(function SearchTool({
  part,
  results,
  files,
  defaultOpen,
  labels,
  className,
  style,
}: SearchToolProps) {
  const output = getPartOutput(part);
  const { step, stepState } = useToolStep(
    part,
    part.type?.replace('tool-', '') || 'WebSearch',
    'search'
  );
  const toolSteps = useMemo(() => [step], [step]);
  const stepStates = useMemo(() => ({ [step.id]: stepState }), [step.id, stepState]);
  const registryMeta =
    part.type === 'tool-Grep' || part.type === 'tool-Glob' ? toolRegistry[part.type] : undefined;
  const titleLabels = resolveToolTitleLabels(useChatLabels('toolTitles'));
  const RegistryIcon = registryMeta?.icon;
  const { isError, isSuccess } = getToolStatus(part);
  const duration = isSuccess ? getToolPartDuration(part) : undefined;

  return (
    <SearchGroupRich
      toolSteps={toolSteps}
      stepStates={stepStates}
      onStepComplete={noopComplete}
      results={results ?? normalizeResults(output?.results)}
      files={files ?? (registryMeta ? normalizeFiles(output?.filenames) : undefined)}
      completeLabel={registryMeta?.title(part, titleLabels)}
      icon={RegistryIcon ? <RegistryIcon className={classes.rowIcon} /> : undefined}
      detail={registryMeta?.subtitle?.(part, titleLabels) || undefined}
      isError={isError}
      duration={duration}
      labels={labels}
      defaultOpen={defaultOpen}
      className={className}
      style={style}
    />
  );
});

SearchTool.displayName = 'SearchTool';
