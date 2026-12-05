'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { Switch } from '@mantine/core';
import {
  ToolActivityChart,
  type ToolActivityChartCell,
  type ToolActivityChartDay,
  type ToolActivityChartTool,
} from '@sinups/ai-kit';
import { PreviewControls } from '@/app/components/previews/frames';

const TOOLS: ToolActivityChartTool[] = [
  { id: 'search', name: 'Web search' },
  { id: 'code', name: 'Code runner' },
  { id: 'read', name: 'Read file' },
  { id: 'browser', name: 'Browser' },
  { id: 'email', name: 'Send email' },
];

const CALLS = [
  [9, 22, 14, 15, 18, 12, 14, 19, 8, 21, 13, 30, 17, 12],
  [30, 28, 31, 29, 0, 27, 30, 18, 20, 19, 22, 14, 19, 0],
  [3, 9, 0, 0, 0, 0, 0, 7, 8, 0, 6, 0, 0, 0],
  [4, 0, 0, 0, 2, 0, 0, 0, 0, 5, 0, 0, 6, 0],
  [0, 0, 6, 5, 4, 6, 5, 4, 0, 0, 0, 0, 7, 0],
];

const DAYS: ToolActivityChartDay[] = CALLS[0].map((_, day) => ({
  label: String(13 + day),
  title: `Nov ${13 + day}`,
  counts: Object.fromEntries(TOOLS.map((tool, row) => [tool.id, CALLS[row][day]])),
}));

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const TRIGGERS: ToolActivityChartTool[] = [
  { id: 'schedule', name: 'Schedule' },
  { id: 'webhook', name: 'Webhook' },
  { id: 'manual', name: 'Manual' },
];

const TRIGGER_DAYS: ToolActivityChartDay[] = Array.from({ length: 21 }, (_, day) => ({
  id: `day-${day}`,
  label: WEEKDAYS[day % 7],
  title: `${WEEKDAYS[day % 7]}, Nov ${day + 6}`,
  counts: {
    schedule: 24,
    webhook: day % 7 > 4 ? 3 : 40 + ((day * 13) % 35),
    manual: day % 3 === 0 ? 2 + (day % 5) : 0,
  },
}));

const Tile = ({ children }: { children: ReactNode }) => (
  <div className="mx-auto w-full max-w-[500px] px-4 max-sm:px-3">{children}</div>
);

function LivePreview() {
  const [live, setLive] = useState(true);
  const [days, setDays] = useState(DAYS);
  useEffect(() => {
    if (!live) return undefined;
    const timer = window.setInterval(() => {
      setDays((current) =>
        current.map((day, index) => {
          if (index !== current.length - 1) return day;
          const tool = TOOLS[Math.floor(Math.random() * TOOLS.length)].id;
          return { ...day, counts: { ...day.counts, [tool]: (day.counts[tool] ?? 0) + 1 } };
        })
      );
    }, 1600);
    return () => window.clearInterval(timer);
  }, [live]);
  return (
    <>
      <PreviewControls>
        <Switch
          size="xs"
          label="Calls coming in"
          checked={live}
          onChange={(event) => setLive(event.currentTarget.checked)}
        />
      </PreviewControls>
      <Tile>
        <ToolActivityChart
          tools={TOOLS}
          days={days}
          title="Research agent activity"
          onOpen={() => {}}
        />
      </Tile>
    </>
  );
}

function LinkedPreview() {
  const [cell, setCell] = useState<ToolActivityChartCell | null>({ toolId: 'code', day: '23' });
  const tool = TOOLS.find((item) => item.id === cell?.toolId);
  return (
    <>
      <PreviewControls>
        <span className="text-xs text-muted-foreground">
          {cell && tool ? `Showing calls: ${tool.name}, Nov ${cell.day}` : 'Pick a dot to filter'}
        </span>
      </PreviewControls>
      <Tile>
        <ToolActivityChart
          tools={TOOLS}
          days={DAYS}
          title="Research agent activity"
          activeCell={cell}
          onActiveCellChange={setCell}
        />
      </Tile>
    </>
  );
}

export function renderNewToolActivityPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case 'ToolActivityChart':
      return (
        <Tile>
          <ToolActivityChart
            tools={TOOLS}
            days={DAYS}
            title="Research agent activity"
            onOpen={() => {}}
          />
        </Tile>
      );
    case 'ToolActivityChart/live':
      return <LivePreview />;
    case 'ToolActivityChart/linked':
      return <LinkedPreview />;
    case 'ToolActivityChart/runs':
      return (
        <Tile>
          <ToolActivityChart
            tools={TRIGGERS}
            days={TRIGGER_DAYS}
            title="Runs by trigger, three weeks"
            labels={{
              unit: (count) => (count === 1 ? 'run' : 'runs'),
              summary: (days, triggers) => `${days}\u00a0days · ${triggers}\u00a0triggers`,
            }}
          />
        </Tile>
      );
    case 'ToolActivityChart/narrow':
      return (
        <div className="mx-auto w-[280px] max-w-full">
          <ToolActivityChart
            tools={TOOLS}
            days={DAYS}
            title="Research agent activity"
            onOpen={() => {}}
          />
        </div>
      );
    case 'ToolActivityChart/states':
      return (
        <Tile>
          <div className="flex flex-col gap-4">
            <ToolActivityChart tools={[]} days={[]} loading title="Research agent activity" />
            <ToolActivityChart tools={TOOLS} days={[]} title="New agent" />
            <ToolActivityChart
              tools={[]}
              days={[]}
              title="Research agent activity"
              error="Could not load the tool activity."
              onRetry={() => {}}
            />
          </div>
        </Tile>
      );
    default:
      return undefined;
  }
}
