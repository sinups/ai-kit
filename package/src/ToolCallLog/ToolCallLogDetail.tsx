import React, { memo, useId } from 'react';
import { Box, CloseButton, ScrollArea, Tabs, ThemeIcon } from '@mantine/core';
import { IconSparkles, IconTool } from '@tabler/icons-react';
import { CodeBlock } from '../CodeBlock/CodeBlock';
import { SchemaValues } from '../primitives/SchemaView/SchemaValues';
import { StatusBadge } from '../primitives/StatusBadge/StatusBadge';
import type { AgentUiStatus } from '../primitives/StatusBadge/status-meta';
import type { SyntaxHighlighter } from '../utils/highlighter';
import {
  callDuration,
  formatBody,
  formatCallTime,
  formatSize,
  isJsonBody,
  type ToolCallLogCall,
  type ToolCallLogLabels,
  type ToolCallLogTab,
} from './tool-call-log';
import classes from './ToolCallLog.module.css';

const BADGE_STATUS: Record<ToolCallLogCall['status'], AgentUiStatus> = {
  queued: 'pending',
  running: 'running',
  success: 'success',
  error: 'error',
};

const COLLAPSED_LINES = 24;

export function CallIcon({ call, size }: { call: ToolCallLogCall; size?: number }) {
  if (call.icon) {
    return <>{call.icon}</>;
  }
  return call.kind === 'llm' ? <IconSparkles size={size} /> : <IconTool size={size} />;
}

function Body({
  value,
  empty,
  highlighter,
  tone,
}: {
  value: unknown;
  empty: string;
  highlighter?: SyntaxHighlighter;
  tone?: 'danger';
}) {
  const text = formatBody(value);
  if (text === null) {
    return <p className={classes.panelNote}>{empty}</p>;
  }
  return (
    <div className={classes.code} data-tone={tone}>
      <CodeBlock
        code={text}
        language={isJsonBody(value) ? 'json' : 'text'}
        highlighter={highlighter}
        wrapLines
        collapsedLines={COLLAPSED_LINES}
      />
    </div>
  );
}

export interface ToolCallLogDetailProps {
  call: ToolCallLogCall;
  agentName?: string;
  now: number;
  tab: ToolCallLogTab;
  onTabChange: (tab: ToolCallLogTab) => void;
  onClose: () => void;
  labels: ToolCallLogLabels;
  highlighter?: SyntaxHighlighter;
}

export const ToolCallLogDetail = memo(function ToolCallLogDetail({
  call,
  agentName,
  now,
  tab,
  onTabChange,
  onClose,
  labels,
  highlighter,
}: ToolCallLogDetailProps) {
  const titleId = useId();
  const duration = callDuration(call, now);
  const time = formatCallTime(duration, labels.units);
  const size = formatSize(call, labels.tokensUnit);
  const meta = [
    call.kind === 'llm' ? labels.llmCall : labels.toolCall,
    agentName,
    call.code === undefined ? undefined : String(call.code),
    time,
  ].filter(Boolean);
  const queued = Math.max(0, Math.min(call.phases?.queued ?? 0, duration));
  const waiting =
    call.kind === 'llm' ? Math.max(0, Math.min(call.phases?.waiting ?? 0, duration - queued)) : 0;
  const working = Math.max(0, duration - queued - waiting);
  const phases = [
    { key: 'queued', label: labels.queuedPhase, value: queued, show: queued > 0 },
    { key: 'waiting', label: labels.waitingPhase, value: waiting, show: waiting > 0 },
    {
      key: 'working',
      label: call.kind === 'llm' ? labels.streamingPhase : labels.executingPhase,
      value: working,
      show: true,
    },
  ].filter((phase) => phase.show);
  const statusLabel = {
    queued: labels.queued,
    running: labels.running,
    success: labels.success,
    error: labels.error,
  }[call.status];
  const canShowSchema =
    !!call.requestSchema && typeof call.request === 'object' && call.request !== null;

  return (
    <Box
      component="section"
      className={classes.detail}
      aria-labelledby={titleId}
      data-kind={call.kind}
      data-status={call.status}
    >
      <div className={classes.detailHead}>
        <ThemeIcon variant="tile" className={classes.detailIcon} aria-hidden>
          <CallIcon call={call} size={16} />
        </ThemeIcon>
        <div className={classes.detailHeadText}>
          <div
            id={titleId}
            className={classes.detailTitle}
            title={[call.name, call.detail].filter(Boolean).join(' ')}
          >
            <span className={classes.detailName}>{call.name}</span>
            {call.detail && <span className={classes.detailWhat}> {call.detail}</span>}
          </div>
          <p className={classes.detailMeta}>{meta.join(' · ')}</p>
        </div>
        <StatusBadge
          status={BADGE_STATUS[call.status]}
          label={statusLabel}
          size="sm"
          withIcon={call.status === 'running' || call.status === 'queued'}
          className={classes.detailStatus}
        />
        <CloseButton
          size="sm"
          aria-label={labels.close}
          onClick={onClose}
          className={classes.close}
        />
      </div>
      <Tabs
        value={tab}
        onChange={(value) => value && onTabChange(value as ToolCallLogTab)}
        keepMounted={false}
        className={classes.tabs}
      >
        <Tabs.List className={classes.tabList}>
          <Tabs.Tab value="request" className={classes.tab}>
            {labels.request}
          </Tabs.Tab>
          <Tabs.Tab value="response" className={classes.tab}>
            {labels.response}
          </Tabs.Tab>
          <Tabs.Tab value="timing" className={classes.tab}>
            {labels.timing}
          </Tabs.Tab>
          <Tabs.Tab value="retries" className={classes.tab}>
            {labels.retries}
          </Tabs.Tab>
        </Tabs.List>
        <ScrollArea className={classes.panelScroll} type="auto">
          <Tabs.Panel value="request" className={classes.panel}>
            {canShowSchema ? (
              <SchemaValues schema={call.requestSchema!} values={call.request} breakpoint={420} />
            ) : (
              <Body value={call.request} empty={labels.noRequest} highlighter={highlighter} />
            )}
          </Tabs.Panel>
          <Tabs.Panel value="response" className={classes.panel}>
            {call.error && <p className={classes.errorLine}>{call.error}</p>}
            {call.status === 'running' || call.status === 'queued' ? (
              <p className={classes.panelNote}>{labels.waitingResponse}</p>
            ) : (
              <Body
                value={call.response}
                empty={labels.noResponse}
                highlighter={highlighter}
                tone={call.status === 'error' ? 'danger' : undefined}
              />
            )}
          </Tabs.Panel>
          <Tabs.Panel value="timing" className={classes.panel}>
            <p className={classes.panelLead}>
              {labels.startedAt(formatCallTime(call.start, labels.units))}
            </p>
            <div className={classes.phases}>
              {phases.map((phase) => (
                <div key={phase.key} className={classes.phase} data-phase={phase.key}>
                  <span className={classes.phaseLabel}>{phase.label}</span>
                  <span className={classes.phaseTrack} aria-hidden>
                    <span
                      className={classes.phaseBar}
                      style={{ width: `${duration > 0 ? (phase.value / duration) * 100 : 0}%` }}
                    />
                  </span>
                  <span className={classes.phaseValue}>
                    {formatCallTime(phase.value, labels.units)}
                  </span>
                </div>
              ))}
              <div className={classes.phase} data-phase="total">
                <span className={classes.phaseLabel}>{labels.total}</span>
                <span className={classes.phaseSize}>
                  {size ? `${size.amount} ${size.unit}` : ''}
                </span>
                <span className={classes.phaseValue}>{time}</span>
              </div>
            </div>
          </Tabs.Panel>
          <Tabs.Panel value="retries" className={classes.panel}>
            {call.retries && call.retries.length > 0 ? (
              <ol className={classes.attempts}>
                {call.retries.map((attempt, index) => (
                  <li key={`${attempt.start}-${index}`} className={classes.attempt}>
                    <span className={classes.attemptName}>{labels.attempt(index + 1)}</span>
                    <span className={classes.attemptMeta}>
                      {[
                        `+${formatCallTime(attempt.start, labels.units)}`,
                        attempt.code === undefined ? undefined : String(attempt.code),
                        formatCallTime(attempt.duration, labels.units),
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </span>
                    {attempt.error && <span className={classes.attemptError}>{attempt.error}</span>}
                  </li>
                ))}
                <li className={classes.attempt} data-current>
                  <span className={classes.attemptName}>
                    {labels.attempt(call.retries.length + 1)}
                  </span>
                  <span className={classes.attemptMeta}>
                    {[
                      `+${formatCallTime(call.start, labels.units)}`,
                      call.code === undefined ? undefined : String(call.code),
                      time,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                  <span className={classes.attemptStatus}>{statusLabel}</span>
                </li>
              </ol>
            ) : (
              <p className={classes.panelNote} data-center>
                {labels.noRetries}
              </p>
            )}
          </Tabs.Panel>
        </ScrollArea>
      </Tabs>
    </Box>
  );
});
