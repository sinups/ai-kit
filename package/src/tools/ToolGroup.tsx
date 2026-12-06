import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import { IconTool } from '@tabler/icons-react';
import { ToolRowBase } from '../ToolRowBase/ToolRowBase';
import type { ToolPart } from '../types';
import { formatCount } from '../utils/format-count';
import { getPartInput, getToolStatus } from '../utils/format-tool';
import { GenericTool } from './GenericTool';
import { COMMAND_TOOL_TYPES, FILE_TOOL_TYPES, SEARCH_TOOL_TYPES } from './tool-kinds';
import { useChatLabels } from '../labels/chat-labels';
import { parseMcpToolType, resolveToolTitleLabels, toolRegistry } from './tool-registry';
import { useElapsed } from './use-elapsed';
import { getToolPartDuration } from './tool-timing';
import { cx } from '../utils/cx';
import classes from './ToolGroup.module.css';

export interface ToolGroupLabels {
  /** Number of file tools in the group summary, `3 files` by default */
  files: (count: number) => string;
  /** Number of search tools in the group summary, `3 searches` by default */
  searches: (count: number) => string;
  /** Number of command tools in the group summary, `3 commands` by default */
  commands: (count: number) => string;
  /** Number of other tools (MCP, custom), `alone` is true when no other kind is counted: `2 tools` or `2 other tools` by default */
  others: (count: number, alone: boolean) => string;
  /** Joins the finished summary parts, `a`, `a and b`, `a, b, and c` by default */
  summary: (parts: string[]) => string;
  /** Joins the counts shown while the group streams, `a, b` by default */
  streamSummary: (parts: string[]) => string;
}

export const DEFAULT_TOOL_GROUP_LABELS: ToolGroupLabels = {
  files: (count) => formatCount(count, 'file', 'files'),
  searches: (count) => formatCount(count, 'search', 'searches'),
  commands: (count) => formatCount(count, 'command', 'commands'),
  others: (count, alone) =>
    alone ? formatCount(count, 'tool', 'tools') : formatCount(count, 'other tool', 'other tools'),
  summary: (parts) => {
    if (parts.length <= 1) {
      return parts[0] ?? '';
    }
    if (parts.length === 2) {
      return `${parts[0]} and ${parts[1]}`;
    }
    return `${parts.slice(0, -1).join(', ')}, and ${parts[parts.length - 1]}`;
  },
  streamSummary: (parts) => parts.join(', '),
};

export interface ToolGroupProps {
  /** Tool part in AI SDK v5 shape: `{ type, toolCallId, state, input, output }` */
  part: ToolPart;
  /** Tool parts executed inside this group, rendered as nested rows */
  nestedTools?: ToolPart[];
  /** Chat status from `useChat()`, used to tell a pending tool from an interrupted one */
  chatStatus?: string;
  /** Row label once the group has finished */
  completeLabel: string;
  /** Shimmer label while the group is running */
  shimmerLabel?: string;
  /** Row label when the chat stopped before the group finished */
  interruptedLabel: string;
  /** Rows visible in the streaming viewport, `5` by default */
  maxVisibleTools?: number;
  /** Auto-expand the group when it starts running, `false` disables it */
  defaultOpen?: boolean;
  /** Show elapsed time at the end of the row, `true` by default */
  showElapsed?: boolean;
  /** Overrides of the default English labels */
  labels?: Partial<ToolGroupLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

function getNestedCounts(nestedTools: ToolPart[]) {
  let fileCount = 0;
  let searchCount = 0;
  let commandCount = 0;
  let otherCount = 0;
  for (const tool of nestedTools) {
    if (FILE_TOOL_TYPES.has(tool.type)) {
      fileCount += 1;
    } else if (SEARCH_TOOL_TYPES.has(tool.type)) {
      searchCount += 1;
    } else if (COMMAND_TOOL_TYPES.has(tool.type)) {
      commandCount += 1;
    } else {
      otherCount += 1;
    }
  }
  return { fileCount, searchCount, commandCount, otherCount };
}

function getCountParts(
  { fileCount, searchCount, commandCount, otherCount }: ReturnType<typeof getNestedCounts>,
  labels: ToolGroupLabels
): string[] {
  const parts: string[] = [];
  if (fileCount > 0) {
    parts.push(labels.files(fileCount));
  }
  if (searchCount > 0) {
    parts.push(labels.searches(searchCount));
  }
  if (commandCount > 0) {
    parts.push(labels.commands(commandCount));
  }
  if (otherCount > 0) {
    parts.push(labels.others(otherCount, parts.length === 0));
  }
  return parts;
}

function summarizeNestedTools(nestedTools: ToolPart[], labels: ToolGroupLabels): string {
  if (nestedTools.length === 0) {
    return '';
  }
  return labels.summary(getCountParts(getNestedCounts(nestedTools), labels));
}

function formatStreamCounts(
  counts: ReturnType<typeof getNestedCounts>,
  labels: ToolGroupLabels
): string {
  return labels.streamSummary(getCountParts(counts, labels));
}

export function fallbackToolTitle(type: string): string {
  return parseMcpToolType(type)?.displayName ?? type.replace(/^tool-/, '');
}

/** Expandable group of nested tool calls (Task/Agent) with streaming reveal animation */
export const ToolGroup = memo(function ToolGroup({
  part,
  nestedTools = [],
  chatStatus,
  completeLabel,
  shimmerLabel,
  interruptedLabel,
  maxVisibleTools = 5,
  defaultOpen,
  showElapsed = true,
  labels: labelsProp,
  className,
  style,
}: ToolGroupProps) {
  const contextLabels = useChatLabels('toolGroup');
  const labels = { ...DEFAULT_TOOL_GROUP_LABELS, ...contextLabels, ...labelsProp };
  const titleLabels = resolveToolTitleLabels(useChatLabels('toolTitles'));
  const { isPending, isInterrupted } = getToolStatus(part, chatStatus);
  const input = getPartInput(part);
  const description: string = input.description || '';
  const [expanded, setExpanded] = useState(defaultOpen ?? false);
  const [visibleCount, setVisibleCount] = useState(0);
  const visibleCountRef = useRef(0);
  const hasNestedTools = nestedTools.length > 0;
  const streamKey = part.toolCallId ?? (part.id as string) ?? '';
  const streamKeyRef = useRef(streamKey);
  const elapsedTimeDisplay = useElapsed(part, isPending);
  const maskThreshold = 4;
  const streamRows = Math.max(1, maxVisibleTools);
  const visibleToolCount = isPending ? Math.max(visibleCount, 0) : nestedTools.length;
  const wasPendingRef = useRef(isPending);
  const userToggledRef = useRef(false);
  const openTimerRef = useRef<number | null>(null);
  const nestedCounts = useMemo(() => {
    const visibleTools = isPending ? nestedTools.slice(0, Math.max(visibleCount, 0)) : nestedTools;
    return getNestedCounts(visibleTools);
  }, [isPending, nestedTools, visibleCount]);
  const streamCounts = formatStreamCounts(nestedCounts, labels);
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const wasPending = wasPendingRef.current;
    if (openTimerRef.current) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (isPending && !wasPending) {
      if (!userToggledRef.current && defaultOpen !== false) {
        setExpanded(false);
        openTimerRef.current = window.setTimeout(() => {
          setExpanded(true);
        }, 60);
      }
    }
    if (!isPending && wasPending) {
      setExpanded(false);
      userToggledRef.current = false;
    }
    wasPendingRef.current = isPending;
    return () => {
      if (openTimerRef.current) {
        window.clearTimeout(openTimerRef.current);
        openTimerRef.current = null;
      }
    };
  }, [defaultOpen, isPending]);

  useEffect(() => {
    const total = nestedTools.length;
    const updateVisibleCount = (value: number) => {
      visibleCountRef.current = value;
      setVisibleCount(value);
    };
    const keyChanged = streamKeyRef.current !== streamKey;
    streamKeyRef.current = streamKey;

    if (!isPending || total === 0) {
      updateVisibleCount(total);
      return;
    }
    let index = keyChanged ? 1 : Math.min(Math.max(visibleCountRef.current, 1), total);
    updateVisibleCount(index);
    if (index >= total) {
      return;
    }
    const interval = setInterval(() => {
      index += 1;
      updateVisibleCount(Math.min(index, total));
      if (index >= total) {
        clearInterval(interval);
      }
    }, 450);
    return () => clearInterval(interval);
  }, [isPending, nestedTools.length, streamKey]);

  useEffect(() => {
    if (!isPending || !listRef.current) {
      return;
    }
    listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [isPending, visibleCount]);

  const subtitle = (() => {
    if (isPending && hasNestedTools) {
      return streamCounts;
    }
    if (!isPending && hasNestedTools) {
      const summary = summarizeNestedTools(nestedTools, labels);
      if (summary) {
        return summary;
      }
    }
    if (!description) {
      return '';
    }
    return description.length > 60 ? `${description.slice(0, 57)}...` : description;
  })();

  if (isInterrupted && !part.output) {
    return (
      <ToolRowBase
        completeLabel={interruptedLabel}
        isAnimating={false}
        className={className}
        style={style}
      />
    );
  }

  const isStreamingList = isPending && expanded && visibleToolCount > maskThreshold;
  const visibleTools = isPending ? nestedTools.slice(0, Math.max(visibleCount, 0)) : nestedTools;

  return (
    <ToolRowBase
      completeLabel={completeLabel}
      shimmerLabel={shimmerLabel}
      isAnimating={isPending}
      detail={subtitle}
      expandable={hasNestedTools}
      expanded={expanded}
      onToggleExpand={() => {
        userToggledRef.current = true;
        setExpanded((prev) => !prev);
      }}
      trailingContent={
        showElapsed && elapsedTimeDisplay ? (
          <span className={classes.elapsed}>{elapsedTimeDisplay}</span>
        ) : undefined
      }
      className={cx(classes.root, className)}
      style={style}
    >
      <div className={classes.body}>
        {isStreamingList && <div className={classes.mask} />}
        <div
          ref={listRef}
          className={classes.list}
          data-multi={nestedTools.length > 1 || undefined}
          data-stream={isStreamingList || undefined}
          style={
            isStreamingList
              ? ({ '--ae-stream-rows': streamRows } as React.CSSProperties)
              : undefined
          }
        >
          {visibleTools.map((nestedPart, idx) => {
            const derivedPart: ToolPart = isPending
              ? {
                  ...nestedPart,
                  state: idx === visibleCount - 1 ? 'input-streaming' : 'output-available',
                }
              : nestedPart;
            const nestedMeta = toolRegistry[derivedPart.type];
            const { isPending: nestedIsPending, isError: nestedIsError } = getToolStatus(
              derivedPart,
              chatStatus
            );
            return (
              <GenericTool
                key={nestedPart.toolCallId ?? idx}
                icon={nestedMeta ? nestedMeta.icon : IconTool}
                title={
                  nestedMeta
                    ? nestedMeta.title(derivedPart, titleLabels)
                    : fallbackToolTitle(derivedPart.type)
                }
                subtitle={nestedMeta?.subtitle?.(derivedPart, titleLabels)}
                isPending={nestedIsPending && !isPending}
                isError={nestedIsError}
                lookStatusMark={!isPending}
                duration={getToolPartDuration(nestedPart)}
              />
            );
          })}
        </div>
      </div>
    </ToolRowBase>
  );
});

ToolGroup.displayName = 'ToolGroup';
