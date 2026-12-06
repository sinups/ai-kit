import React, { memo, useId, useState } from 'react';
import { Box, Divider, Stack, Text, UnstyledButton } from '@mantine/core';
import { useUncontrolled } from '@mantine/hooks';
import { IconChevronRight } from '@tabler/icons-react';
import { Markdown } from '../Markdown/Markdown';
import { Unfold } from '../primitives/Unfold/Unfold';
import type { SyntaxHighlighter } from '../utils/highlighter';
import { cx } from '../utils/cx';
import { fillTemplate } from '../utils/fill-template';
import { formatTokens } from '../utils/format-tokens';
import classes from './CompactBoundary.module.css';

export interface CompactBoundaryLabels {
  /** Divider text without `direction`, `History summarized` by default */
  summarized: string;
  /** Divider text with `direction="from"`, `Summarized from here` by default */
  summarizedFrom: string;
  /** Divider text with `direction="up-to"`, `Summarized up to here` by default */
  summarizedUpTo: string;
  /** Token size text, `{tokens}` is replaced with `182k → 12.3k` or `12.3k`, `{tokens} tokens` by default */
  tokens: string;
  /** Prefix of `userContext`, `Kept` by default */
  userContext: string;
}

export const DEFAULT_COMPACT_BOUNDARY_LABELS: CompactBoundaryLabels = {
  summarized: 'History summarized',
  summarizedFrom: 'Summarized from here',
  summarizedUpTo: 'Summarized up to here',
  tokens: '{tokens} tokens',
  userContext: 'Kept',
};

export interface CompactBoundaryProps {
  /** Summary that replaced the compacted history, rendered as markdown when expanded */
  summary?: string;
  /** Context size before compaction, in tokens; shown only together with `tokensAfter`, left out when not a finite number */
  tokensBefore?: number;
  /** Context size after compaction, in tokens; the token change is left out when it is not a finite number */
  tokensAfter?: number;
  /** Which side of the boundary was summarized, picks the default label */
  direction?: 'from' | 'up-to';
  /** What the user asked the summary to keep, shown with the summary */
  userContext?: string;
  /** Divider text that replaces the one picked from `labels` by `direction` */
  label?: string;
  /** Show the summary on mount, `false` by default */
  defaultExpanded?: boolean;
  /** Controlled state of the summary; pair it with `onExpandedChange` */
  expanded?: boolean;
  /** Called when the person shows or hides the summary */
  onExpandedChange?: (expanded: boolean) => void;
  /** Syntax highlighter for code blocks in the summary */
  highlighter?: SyntaxHighlighter;
  /** Overrides of the default English labels */
  labels?: Partial<CompactBoundaryLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

function formatTokenChange(before?: number, after?: number): string {
  if (after === undefined || !Number.isFinite(after)) {
    return '';
  }
  return before === undefined || !Number.isFinite(before)
    ? formatTokens(after)
    : `${formatTokens(before)} → ${formatTokens(after)}`;
}

/** Divider marking where earlier conversation history was replaced with a summary */
export const CompactBoundary = memo(function CompactBoundary({
  summary,
  tokensBefore,
  tokensAfter,
  direction,
  userContext,
  label: labelProp,
  defaultExpanded = false,
  expanded: expandedProp,
  onExpandedChange,
  highlighter,
  labels: labelsProp,
  className,
  style,
}: CompactBoundaryProps) {
  const labels = { ...DEFAULT_COMPACT_BOUNDARY_LABELS, ...labelsProp };
  const directionLabel =
    direction === 'from'
      ? labels.summarizedFrom
      : direction === 'up-to'
        ? labels.summarizedUpTo
        : labels.summarized;
  const label = labelProp ?? directionLabel;
  const [expanded, setExpanded] = useUncontrolled({
    value: expandedProp,
    defaultValue: defaultExpanded,
    finalValue: false,
    onChange: onExpandedChange,
  });
  const summaryId = useId();
  const [mounted, setMounted] = useState(expanded);
  if (expanded && !mounted) {
    setMounted(true);
  }
  const tokenChange = formatTokenChange(tokensBefore, tokensAfter);
  const context = userContext?.trim();
  const summaryText = summary?.trim();
  const hasSummary = Boolean(summaryText) || Boolean(context);

  const text = (
    <Box component="span" className={classes.text}>
      <Text span size="xs" c="inherit" truncate="end" miw={0} className={classes.labelText}>
        {label}
      </Text>
      {tokenChange && (
        <Text span size="xs" className={cx(classes.labelText, classes.tokens)}>
          {`\u00a0· ${fillTemplate(labels.tokens, { tokens: tokenChange })}`}
        </Text>
      )}
    </Box>
  );

  return (
    <Box
      className={cx(classes.root, className)}
      style={style}
      data-compact-boundary
      data-direction={direction}
    >
      <Divider
        labelPosition="center"
        classNames={{ label: classes.label }}
        label={
          hasSummary ? (
            <UnstyledButton
              className={classes.toggle}
              onClick={() => setExpanded(!expanded)}
              aria-expanded={expanded}
              aria-controls={summaryId}
            >
              <Box component="span" className={classes.row}>
                {text}
                <IconChevronRight
                  size={12}
                  aria-hidden
                  className={classes.chevron}
                  data-open={expanded || undefined}
                />
              </Box>
            </UnstyledButton>
          ) : (
            text
          )
        }
      />
      {hasSummary && (
        <Unfold id={summaryId} open={expanded}>
          {mounted && (
            <Stack gap="xs" className={cx(classes.body, classes.summary)}>
              {context && (
                <Text size="xs" c="dimmed">
                  {labels.userContext}: {context}
                </Text>
              )}
              {summaryText && <Markdown content={summaryText} highlighter={highlighter} />}
            </Stack>
          )}
        </Unfold>
      )}
    </Box>
  );
});

CompactBoundary.displayName = 'CompactBoundary';
