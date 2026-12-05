import React, { memo, useId, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  EmptyState,
  Group,
  Progress,
  SegmentedControl,
  SimpleGrid,
  Skeleton,
  Stack,
  Table,
  Text,
  Title,
  Tooltip,
  UnstyledButton,
} from '@mantine/core';
import { useElementSize } from '@mantine/hooks';
import { IconAlertCircle, IconChartBar } from '@tabler/icons-react';
import { formatTokens } from '../../utils/format-tokens';
import type { DailyUsage, ModelUsage, UsageLimit, UsagePeriod, UsageSummary } from '../types';
import {
  formatCost,
  formatLimitValue,
  formatResetIn,
  formatUsageDay,
  getDailyAverage,
  getDisplayPercent,
  getRatio,
  getRelativePercents,
  getTightestLimit,
  getUsageLevel,
  getUsageShares,
  isUnlimited,
  sortDailyUsage,
  type UsageShare,
} from '../usage';
import classes from './UsagePanel.module.css';

export interface UsagePanelLabels {
  /** Heading, `Usage` by default */
  title: string;
  /** Names of the periods in the switch, `Day`, `Week` and `Month` by default; a partial object is merged */
  periods: Record<UsagePeriod, string>;
  /** Accessible name of the period switch, `Period` by default */
  periodLabel: string;
  /** Tokens stat and column, `Tokens` by default */
  tokens: string;
  /** Cost stat and column, `Cost` by default */
  cost: string;
  /** Requests stat, `Requests` by default */
  requests: string;
  /** Heading of the limits, `Plan limits` by default */
  limits: string;
  /** Heading of the split by model, `By model` by default */
  byModel: string;
  /** Heading and accessible name of the daily chart, `By day` by default */
  byDay: string;
  /** Model column, `Model` by default */
  model: string;
  /** Line under a limit with a reset time, `Resets in 3 h` by default */
  resetsIn: (duration: string) => string;
  /** Title of the empty state, `No usage yet` by default */
  empty: string;
  /** Text of the empty state */
  emptyDescription: string;
  /** Retry button of the error alert, `Retry` by default */
  retry: string;
  /** Accessible name of the loading skeleton, `Loading usage` by default */
  loading: string;
  /** Name of the mark of a limit past `warnAt`, `Approaching the limit` by default */
  levelWarning: string;
  /** Name of the mark of a limit past `dangerAt`, `Close to the limit` by default */
  levelDanger: string;
  /** Name of the mark of a used-up limit, `Limit reached` by default */
  levelReached: string;
  /** Read for a limit of `Infinity`, `No limit` by default */
  unlimited: string;
  /** Row that gathers the smallest models, `Other` by default */
  otherModels: string;
  /** Accessible name of a model share, `42% of tokens` by default */
  share: (percent: string) => string;
  /** Daily average under the chart, `Avg 12k / day` by default */
  average: (tokens: string) => string;
  /** Footer next to `action`, what is left of the tightest limit, `$4.20 left · Monthly spend` by default */
  remaining: (value: string, limit: string) => string;
}

export const DEFAULT_USAGE_PANEL_LABELS: UsagePanelLabels = {
  title: 'Usage',
  periods: { day: 'Day', week: 'Week', month: 'Month' },
  periodLabel: 'Period',
  tokens: 'Tokens',
  cost: 'Cost',
  requests: 'Requests',
  limits: 'Plan limits',
  byModel: 'By model',
  byDay: 'By day',
  model: 'Model',
  resetsIn: (duration) => `Resets in ${duration}`,
  empty: 'No usage yet',
  emptyDescription: 'Usage appears here after the first conversation in this period',
  retry: 'Retry',
  loading: 'Loading usage',
  levelWarning: 'Approaching the limit',
  levelDanger: 'Close to the limit',
  levelReached: 'Limit reached',
  unlimited: 'No limit',
  otherModels: 'Other',
  share: (percent) => `${percent} of tokens`,
  average: (tokens) => `Avg ${tokens} / day`,
  remaining: (value, limit) => `${value} left · ${limit}`,
};

export interface UsagePanelProps {
  /** Selected period */
  period: UsagePeriod;
  /** Called with the picked period; the period switch is hidden when omitted */
  onPeriodChange?: (period: UsagePeriod) => void;
  /** Periods offered by the switch, `day`, `week`, `month` by default */
  periods?: UsagePeriod[];
  /** Totals of the period */
  summary?: UsageSummary;
  /** Plan limits with their progress; a limit of `Infinity` has no end */
  limits?: UsageLimit[];
  /** Usage split by model */
  models?: ModelUsage[];
  /** Usage per day */
  daily?: DailyUsage[];
  /** Ratio of a limit at which it is marked as approaching its end, `0.75` by default */
  warnAt?: number;
  /** Ratio of a limit at which it is marked as close to its end, `0.9` by default */
  dangerAt?: number;
  /** Currency of all costs, `USD` by default */
  currency?: string;
  /** Shows skeletons instead of data */
  loading?: boolean;
  /** Error message shown instead of data */
  error?: React.ReactNode;
  /** Called by the retry button of the error alert */
  onRetry?: () => void;
  /** Time used to compute reset countdowns, the current time by default */
  now?: Date;
  /** Locale of numbers, costs, dates and durations, `en-US` by default */
  locale?: string;
  /** Shows the heading, `true` by default */
  withTitle?: boolean;
  /** One action under the data, for example an upgrade button; adds a footer with what is left of the tightest limit */
  action?: React.ReactNode;
  /** Draws the surface the look gives the panel, `true` by default; pass `false` inside another card */
  withSurface?: boolean;
  /** Overrides of the default English labels */
  labels?: Partial<UsagePanelLabels>;
  /** Class name added to the root element */
  className?: string;
  /** Inline styles added to the root element */
  style?: React.CSSProperties;
}

const TONES = 5;

function Stat({ label, value, primary }: { label: string; value: string; primary?: boolean }) {
  return (
    <Stack gap={2} className={classes.stat} data-primary={primary || undefined}>
      <Text size="xs" c="dimmed" className={classes.statLabel}>
        {label}
      </Text>
      <Text size="md" fw={500} className={classes.statValue}>
        {value}
      </Text>
    </Stack>
  );
}

function SectionTitle({ id, children }: { id?: string; children: React.ReactNode }) {
  return (
    <Title id={id} order={4} size="h6" className={classes.sectionTitle}>
      {children}
    </Title>
  );
}

function getLevelLabel(
  level: 'normal' | 'warning' | 'danger',
  ratio: number,
  labels: UsagePanelLabels
) {
  if (ratio >= 1) {
    return labels.levelReached;
  }
  if (level === 'danger') {
    return labels.levelDanger;
  }
  return level === 'warning' ? labels.levelWarning : null;
}

interface LimitRowProps {
  limit: UsageLimit;
  warnAt: number;
  dangerAt: number;
  currency: string;
  locale: string;
  now?: Date;
  labels: UsagePanelLabels;
}

function LimitRow({ limit, warnAt, dangerAt, currency, locale, now, labels }: LimitRowProps) {
  const unlimited = isUnlimited(limit.limit);
  const ratio = getRatio(limit.used, limit.limit);
  const level = getUsageLevel(limit.used, limit.limit, warnAt, dangerAt);
  const reached = !unlimited && ratio >= 1;
  const levelLabel = unlimited ? null : getLevelLabel(level, ratio, labels);
  const reset = formatResetIn(limit.resetsAt, now, locale);
  const used = formatLimitValue(limit.used, limit.unit, currency, locale);
  const total = unlimited ? '∞' : formatLimitValue(limit.limit, limit.unit, currency, locale);
  const tail = unlimited ? ` / ${total}` : ` / ${total} · ${getDisplayPercent(ratio)}%`;

  return (
    <Stack
      gap={4}
      className={classes.limit}
      data-level={level}
      data-reached={reached || undefined}
      data-unlimited={unlimited || undefined}
    >
      <Group justify="space-between" gap="xs" wrap="nowrap" className={classes.limitHead}>
        <Group gap={6} wrap="nowrap" miw={0} className={classes.limitName}>
          <Text size="sm" truncate="end" miw={0} className={classes.limitLabel}>
            {limit.label}
          </Text>
          {levelLabel && (
            <Box
              component="span"
              role="img"
              aria-label={levelLabel}
              className={classes.levelMark}
            />
          )}
        </Group>
        <Text size="xs" c="dimmed" className={classes.limitValue}>
          <Text span inherit className={classes.limitUsed}>
            {used}
          </Text>
          {tail}
        </Text>
      </Group>
      <Progress.Root className={classes.limitBar}>
        <Progress.Section
          value={ratio * 100}
          withAria={false}
          role="progressbar"
          aria-label={limit.label}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(ratio * 100)}
          aria-valuetext={unlimited ? `${used}, ${labels.unlimited}` : `${used}${tail}`}
          className={classes.limitFill}
        />
      </Progress.Root>
      {reset && (
        <Text size="xs" c="dimmed" className={classes.limitReset}>
          {labels.resetsIn(reset)}
        </Text>
      )}
    </Stack>
  );
}

interface BreakdownProps {
  shares: UsageShare[];
  withCost: boolean;
  currency: string;
  locale: string;
  labels: UsagePanelLabels;
}

function Breakdown({ shares, withCost, currency, locale, labels }: BreakdownProps) {
  const [active, setActive] = useState<string | null>(null);
  const hover = (id: string | null) => (event: React.PointerEvent) => {
    if (event.pointerType === 'mouse') {
      setActive(id);
    }
  };
  const tone = (share: UsageShare, index: number) =>
    share.rest ? 'rest' : String(Math.min(index, TONES - 1));
  const dimmed = (share: UsageShare) => (active !== null && active !== share.id) || undefined;

  return (
    <Stack gap={10} className={classes.breakdown}>
      <Progress.Root className={classes.breakdownBar} aria-hidden>
        {shares.map((share, index) => (
          <Tooltip
            key={share.id}
            label={`${share.label} · ${formatTokens(share.tokens)} · ${getDisplayPercent(share.ratio)}%`}
            openDelay={120}
          >
            <Progress.Section
              value={share.ratio * 100}
              withAria={false}
              className={classes.segment}
              data-tone={tone(share, index)}
              data-dimmed={dimmed(share)}
              onPointerEnter={hover(share.id)}
              onPointerLeave={hover(null)}
            />
          </Tooltip>
        ))}
      </Progress.Root>
      <Stack component="ul" gap={0} className={classes.legend}>
        {shares.map((share, index) => {
          const percent = `${getDisplayPercent(share.ratio)}%`;
          return (
            <Group
              key={share.id}
              component="li"
              gap={8}
              wrap="nowrap"
              className={classes.legendRow}
              data-dimmed={dimmed(share)}
              onPointerEnter={hover(share.id)}
              onPointerLeave={hover(null)}
            >
              <Box
                component="span"
                aria-hidden
                className={classes.swatch}
                data-tone={tone(share, index)}
              />
              <Text span truncate="end" className={classes.legendName}>
                {share.label}
              </Text>
              <Text span className={classes.legendValue}>
                {formatTokens(share.tokens)}
              </Text>
              {withCost && (
                <Text span className={classes.legendCost}>
                  {share.cost === undefined ? '—' : formatCost(share.cost, currency, locale)}
                </Text>
              )}
              <Text span className={classes.legendShare} aria-label={labels.share(percent)}>
                {percent}
              </Text>
            </Group>
          );
        })}
      </Stack>
    </Stack>
  );
}

interface SparklineProps {
  days: DailyUsage[];
  percents: number[];
  locale: string;
  label: string;
  active: number | null;
  onActiveChange: (index: number | null) => void;
}

function Sparkline({ days, percents, locale, label, active, onActiveChange }: SparklineProps) {
  const bars = useRef<(HTMLButtonElement | null)[]>([]);
  const [focusable, setFocusable] = useState(days.length - 1);
  const tabStop = Math.min(Math.max(focusable, 0), days.length - 1);

  const move = (event: React.KeyboardEvent, index: number) => {
    const targets: Record<string, number> = {
      ArrowLeft: index - 1,
      ArrowRight: index + 1,
      Home: 0,
      End: days.length - 1,
    };
    const target = targets[event.key];
    if (target === undefined) {
      return;
    }
    event.preventDefault();
    bars.current[Math.min(Math.max(target, 0), days.length - 1)]?.focus();
  };

  return (
    <Group
      gap={2}
      wrap="nowrap"
      align="flex-end"
      role="group"
      aria-label={label}
      className={classes.sparkline}
      onPointerLeave={() => onActiveChange(null)}
    >
      {days.map((day, index) => (
        <UnstyledButton
          key={index}
          ref={(node: HTMLButtonElement | null) => {
            bars.current[index] = node;
          }}
          className={classes.dayBar}
          tabIndex={index === tabStop ? 0 : -1}
          aria-label={`${formatUsageDay(day.date, locale)}: ${formatTokens(day.tokens)}`}
          data-active={active === index || undefined}
          style={{ '--usage-panel-day': percents[index] / 100 } as React.CSSProperties}
          onPointerEnter={(event: React.PointerEvent) => {
            if (event.pointerType === 'mouse') {
              onActiveChange(index);
            }
          }}
          onClick={() => onActiveChange(index)}
          onFocus={() => {
            setFocusable(index);
            onActiveChange(index);
          }}
          onBlur={() => onActiveChange(null)}
          onKeyDown={(event: React.KeyboardEvent) => move(event, index)}
        />
      ))}
    </Group>
  );
}

/** Token and cost usage for a period: totals, plan limits, split by model and by day */
export const UsagePanel = memo(function UsagePanel({
  period,
  onPeriodChange,
  periods = ['day', 'week', 'month'],
  summary,
  limits = [],
  models = [],
  daily = [],
  warnAt = 0.75,
  dangerAt = 0.9,
  currency = 'USD',
  loading = false,
  error,
  onRetry,
  now,
  locale = 'en-US',
  withTitle = true,
  action,
  withSurface = true,
  labels: labelsProp,
  className,
  style,
}: UsagePanelProps) {
  const labels = {
    ...DEFAULT_USAGE_PANEL_LABELS,
    ...labelsProp,
    periods: { ...DEFAULT_USAGE_PANEL_LABELS.periods, ...labelsProp?.periods },
  };
  const { ref, width } = useElementSize();
  const modelsTitleId = useId();
  const [activeDay, setActiveDay] = useState<number | null>(null);
  const firstView = useRef<string | null>(null);
  const switched = useRef(false);
  const isNarrow = width > 0 && width < 420;
  const summaryCurrency = summary?.currency ?? currency;
  const hasModelCost = models.some((item) => item.cost !== undefined);
  const isEmpty =
    (!summary || summary.tokens === 0) &&
    limits.length === 0 &&
    models.length === 0 &&
    daily.length === 0;

  let view = `data:${period}`;
  if (loading) {
    view = 'loading';
  } else if (error) {
    view = 'error';
  } else if (isEmpty) {
    view = 'empty';
  }
  if (firstView.current === null) {
    firstView.current = view;
  } else if (firstView.current !== view) {
    switched.current = true;
  }

  const header =
    withTitle || onPeriodChange ? (
      <Group
        justify="space-between"
        gap="sm"
        className={classes.header}
        data-narrow={isNarrow || undefined}
      >
        {withTitle && (
          <Title order={3} size="h5" className={classes.title}>
            {labels.title}
          </Title>
        )}
        {onPeriodChange && (
          <SegmentedControl
            size="xs"
            aria-label={labels.periodLabel}
            className={classes.period}
            value={period}
            onChange={(value) => onPeriodChange(value as UsagePeriod)}
            data={periods.map((value) => ({ value, label: labels.periods[value] }))}
          />
        )}
      </Group>
    ) : null;

  let body: React.ReactNode;
  if (loading) {
    body = (
      <Box key={view} role="status" aria-busy="true" aria-label={labels.loading}>
        <Box className={classes.detail}>
          <Stack gap="md">
            <SimpleGrid cols={2} spacing="sm">
              <Skeleton height={56} radius="md" />
              <Skeleton height={56} radius="md" />
            </SimpleGrid>
            <Skeleton height={8} radius="xl" />
            <Skeleton height={8} width="70%" radius="xl" />
            <Skeleton height={120} radius="md" />
          </Stack>
        </Box>
        <Box className={classes.chart}>
          <Stack gap={14}>
            <Skeleton height={32} width="40%" />
            <Skeleton height={8} />
            <Stack gap={12}>
              <Skeleton height={14} width="80%" />
              <Skeleton height={14} width="65%" />
              <Skeleton height={14} width="50%" />
            </Stack>
            <Skeleton height={32} />
          </Stack>
        </Box>
      </Box>
    );
  } else if (error) {
    body = (
      <Alert
        key={view}
        color="red"
        variant="light"
        icon={<IconAlertCircle size={16} />}
        classNames={{
          root: classes.errorRoot,
          body: classes.errorBody,
          message: classes.errorMessage,
        }}
      >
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
  } else if (isEmpty) {
    body = (
      <EmptyState
        key={view}
        size="sm"
        py="lg"
        icon={<IconChartBar size={24} />}
        title={labels.empty}
        description={labels.emptyDescription}
      />
    );
  } else {
    const modelPercents = getRelativePercents(models.map((item) => item.tokens));
    const shares = getUsageShares(models, labels.otherModels, TONES);
    const days = sortDailyUsage(daily);
    const dayPercents = getRelativePercents(days.map((day) => day.tokens));
    const shownDay = activeDay !== null ? days[activeDay] : undefined;
    const tightest = getTightestLimit(limits);
    const tightestReached = tightest ? getRatio(tightest.used, tightest.limit) >= 1 : false;

    body = (
      <Stack key={view} gap="lg" className={classes.body} data-swap={switched.current || undefined}>
        {summary && (
          <SimpleGrid
            type="container"
            cols={{ base: 2, '520px': 3 }}
            spacing="sm"
            className={classes.summary}
          >
            <Stat primary label={labels.tokens} value={formatTokens(summary.tokens)} />
            {summary.cost !== undefined && (
              <Stat label={labels.cost} value={formatCost(summary.cost, summaryCurrency, locale)} />
            )}
            {summary.requests !== undefined && (
              <Stat label={labels.requests} value={summary.requests.toLocaleString(locale)} />
            )}
          </SimpleGrid>
        )}

        {limits.length > 0 && (
          <Stack gap="sm" className={classes.limits}>
            <SectionTitle>{labels.limits}</SectionTitle>
            <Box className={classes.limitGrid}>
              {limits.map((limit) => (
                <LimitRow
                  key={limit.id}
                  limit={limit}
                  warnAt={warnAt}
                  dangerAt={dangerAt}
                  currency={currency}
                  locale={locale}
                  now={now}
                  labels={labels}
                />
              ))}
            </Box>
          </Stack>
        )}

        {models.length > 0 && (
          <Stack gap="xs" className={classes.models}>
            <SectionTitle id={modelsTitleId}>{labels.byModel}</SectionTitle>
            <Box className={classes.detail} data-view="table">
              <Table
                verticalSpacing={6}
                horizontalSpacing="xs"
                layout="fixed"
                withRowBorders={false}
                aria-labelledby={modelsTitleId}
              >
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th scope="col">{labels.model}</Table.Th>
                    <Table.Th scope="col" className={classes.numeric} w="25%">
                      {labels.tokens}
                    </Table.Th>
                    {hasModelCost && !isNarrow && (
                      <Table.Th scope="col" className={classes.numeric} w="20%">
                        {labels.cost}
                      </Table.Th>
                    )}
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {models.map((item, index) => (
                    <Table.Tr key={`${index}:${item.model}`}>
                      <Table.Td className={classes.modelCell}>
                        <Stack gap={4}>
                          <Text size="sm" truncate="end">
                            {item.model}
                          </Text>
                          <Progress value={modelPercents[index]} aria-hidden />
                        </Stack>
                      </Table.Td>
                      <Table.Td className={classes.numeric}>
                        <Text size="sm">{formatTokens(item.tokens)}</Text>
                        {hasModelCost && isNarrow && item.cost !== undefined && (
                          <Text size="xs" c="dimmed">
                            {formatCost(item.cost, currency, locale)}
                          </Text>
                        )}
                      </Table.Td>
                      {hasModelCost && !isNarrow && (
                        <Table.Td className={classes.numeric}>
                          <Text size="sm">
                            {item.cost === undefined
                              ? '—'
                              : formatCost(item.cost, currency, locale)}
                          </Text>
                        </Table.Td>
                      )}
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </Box>
            <Box className={classes.chart} data-view="breakdown">
              <Breakdown
                shares={shares}
                withCost={hasModelCost}
                currency={currency}
                locale={locale}
                labels={labels}
              />
            </Box>
          </Stack>
        )}

        {days.length > 0 && (
          <Stack gap={6} className={classes.daily}>
            <Group justify="space-between" gap="xs" wrap="nowrap">
              <SectionTitle>{labels.byDay}</SectionTitle>
              <Text size="xs" c="dimmed" className={`${classes.chart} ${classes.dayReadout}`}>
                {shownDay
                  ? `${formatUsageDay(shownDay.date, locale)} · ${formatTokens(shownDay.tokens)}`
                  : labels.average(formatTokens(getDailyAverage(days)))}
              </Text>
            </Group>
            <Box className={classes.detail} data-view="days">
              <Stack gap={6}>
                {days.map((day, index) => {
                  const dayLabel = formatUsageDay(day.date, locale);
                  return (
                    <Group key={`${index}:${String(day.date)}`} gap="xs" wrap="nowrap">
                      <Text size="xs" c="dimmed" className={classes.dayLabel}>
                        {dayLabel}
                      </Text>
                      <Progress
                        value={dayPercents[index]}
                        flex={1}
                        aria-label={`${dayLabel}: ${formatTokens(day.tokens)}`}
                      />
                      <Text size="xs" className={classes.dayValue}>
                        {formatTokens(day.tokens)}
                      </Text>
                    </Group>
                  );
                })}
              </Stack>
            </Box>
            <Box className={classes.chart} data-view="sparkline">
              <Sparkline
                days={days}
                percents={dayPercents}
                locale={locale}
                label={labels.byDay}
                active={activeDay}
                onActiveChange={setActiveDay}
              />
            </Box>
          </Stack>
        )}

        {action && (
          <Group justify="space-between" gap="sm" wrap="nowrap" className={classes.footer}>
            <Group gap={6} wrap="nowrap" miw={0} data-reached={tightestReached || undefined}>
              {tightest && tightestReached && (
                <Box component="span" aria-hidden className={classes.levelMark} />
              )}
              {tightest && (
                <Text size="xs" truncate="end" className={classes.footerText}>
                  {tightestReached
                    ? labels.levelReached
                    : labels.remaining(
                        formatLimitValue(
                          Math.max(0, tightest.limit - tightest.used),
                          tightest.unit,
                          currency,
                          locale
                        ),
                        tightest.label
                      )}
                </Text>
              )}
            </Group>
            {action}
          </Group>
        )}
      </Stack>
    );
  }

  return (
    <Stack
      ref={ref}
      gap="md"
      className={className ? `${classes.root} ${className}` : classes.root}
      data-surface={withSurface ? undefined : 'false'}
      style={style}
    >
      {header}
      {body}
    </Stack>
  );
});

UsagePanel.displayName = 'UsagePanel';
