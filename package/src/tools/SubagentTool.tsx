import React, { memo, useEffect, useRef } from 'react';
import { Box } from '@mantine/core';
import { ToolRowBase } from '../ToolRowBase/ToolRowBase';
import type { ToolPart } from '../types';
import { cx } from '../utils/cx';
import { getPartInput, getToolStatus } from '../utils/format-tool';
import { IconTool } from '@tabler/icons-react';
import { GenericTool } from './GenericTool';
import { fallbackToolTitle } from './ToolGroup';
import { useChatLabels } from '../labels/chat-labels';
import { resolveToolTitleLabels, toolRegistry } from './tool-registry';
import { useElapsed } from './use-elapsed';
import { getToolPartDuration } from './tool-timing';
import classes from './SubagentTool.module.css';

export interface SubagentToolLabels {
  /** Row label while the sub-agent runs, `Running Subagent` by default */
  running: string;
  /** Row label once the sub-agent has finished, `Completed Subagent` by default */
  completed: string;
  /** Row label when the chat stopped before the sub-agent finished, `Subagent interrupted` by default */
  interrupted: string;
}

export const DEFAULT_SUBAGENT_TOOL_LABELS: SubagentToolLabels = {
  running: 'Running Subagent',
  completed: 'Completed Subagent',
  interrupted: 'Subagent interrupted',
};

export interface SubagentToolProps {
  /** Tool part in AI SDK v5 shape: `{ type, toolCallId, state, input, output }` */
  part: ToolPart;
  /** Tool parts executed by the subagent, rendered as nested rows */
  nestedTools?: ToolPart[];
  /** Chat status from `useChat()`, used to tell a pending tool from an interrupted one */
  chatStatus?: string;
  /** Opens the list of nested tools on first render, `false` by default */
  defaultOpen?: boolean;
  /** Overrides of the default English labels */
  labels?: Partial<SubagentToolLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

const MAX_VISIBLE_TOOLS = 5;
const FOLLOW_THRESHOLD = 8;

/** "Running Subagent" row that expands into the list of nested tool calls */
export const SubagentTool = memo(function SubagentTool({
  part,
  nestedTools = [],
  chatStatus,
  defaultOpen,
  labels: labelsProp,
  className,
  style,
}: SubagentToolProps) {
  const contextLabels = useChatLabels('subagentTool');
  const labels = { ...DEFAULT_SUBAGENT_TOOL_LABELS, ...contextLabels, ...labelsProp };
  const listRef = useRef<HTMLDivElement | null>(null);
  const followingRef = useRef(true);
  const { isPending, isInterrupted } = getToolStatus(part, chatStatus);
  const input = getPartInput(part);
  const description: string = input.description || '';
  const hasNestedTools = nestedTools.length > 0;
  const elapsedTimeDisplay = useElapsed(part, isPending);
  const titleLabels = resolveToolTitleLabels(useChatLabels('toolTitles'));

  const subtitle = (() => {
    if (isPending && hasNestedTools) {
      const lastTool = nestedTools[nestedTools.length - 1];
      const meta = lastTool ? toolRegistry[lastTool.type] : null;
      if (meta && lastTool) {
        const title = meta.title(lastTool, titleLabels);
        const nestedSubtitle = meta.subtitle?.(lastTool, titleLabels);
        return nestedSubtitle ? `${title} ${nestedSubtitle}` : title;
      }
      if (lastTool) {
        return fallbackToolTitle(lastTool.type);
      }
    }
    if (!description) {
      return '';
    }
    return description.length > 60 ? `${description.slice(0, 57)}...` : description;
  })();

  const isStreamingList = isPending && nestedTools.length > MAX_VISIBLE_TOOLS;

  useEffect(() => {
    if (!isStreamingList) {
      followingRef.current = true;
    }
  }, [isStreamingList]);

  useEffect(() => {
    if (isStreamingList && listRef.current && followingRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [isStreamingList, nestedTools.length]);

  const handleListScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const list = event.currentTarget;
    followingRef.current =
      list.scrollHeight - list.clientHeight - list.scrollTop <= FOLLOW_THRESHOLD;
  };

  if (isInterrupted && !part.output) {
    return (
      <ToolRowBase
        completeLabel={labels.interrupted}
        isAnimating={false}
        className={className}
        style={style}
      />
    );
  }

  return (
    <Box className={cx(classes.root, className)} style={style}>
      <ToolRowBase
        completeLabel={labels.completed}
        shimmerLabel={labels.running}
        isAnimating={isPending}
        detail={subtitle}
        expandable={hasNestedTools}
        defaultOpen={defaultOpen}
        trailingContent={
          elapsedTimeDisplay ? (
            <span className={classes.elapsed}>{elapsedTimeDisplay}</span>
          ) : undefined
        }
      >
        <div className={classes.body}>
          {isStreamingList && <div className={classes.mask} />}
          <div
            ref={listRef}
            onScroll={isStreamingList ? handleListScroll : undefined}
            className={classes.list}
            data-multi={nestedTools.length > 1 || undefined}
            data-stream={isStreamingList || undefined}
          >
            {nestedTools.map((nestedPart, idx) => {
              const nestedMeta = toolRegistry[nestedPart.type];
              const { isPending: nestedIsPending, isError: nestedIsError } = getToolStatus(
                nestedPart,
                chatStatus
              );
              return (
                <GenericTool
                  key={nestedPart.toolCallId ?? idx}
                  icon={nestedMeta ? nestedMeta.icon : IconTool}
                  title={
                    nestedMeta
                      ? nestedMeta.title(nestedPart, titleLabels)
                      : fallbackToolTitle(nestedPart.type)
                  }
                  subtitle={nestedMeta?.subtitle?.(nestedPart, titleLabels)}
                  isPending={nestedIsPending}
                  isError={nestedIsError}
                  lookStatusMark
                  duration={getToolPartDuration(nestedPart)}
                />
              );
            })}
          </div>
        </div>
      </ToolRowBase>
    </Box>
  );
});

SubagentTool.displayName = 'SubagentTool';
