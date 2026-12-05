'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { Switch } from '@mantine/core';
import { TimeSplit, type TimeSplitPart } from '@sinups/ai-kit';
import { PreviewControls } from '@/app/components/previews/frames';

const HOUR = 3_600_000;
const MINUTE = 60_000;

const WEEK: TimeSplitPart[] = [
  { id: 'working', kind: 'working', ms: 24 * HOUR + 35 * MINUTE },
  { id: 'tools', kind: 'tools', ms: 6 * HOUR + 15 * MINUTE },
  { id: 'waiting', kind: 'waiting', ms: 10 * HOUR + 41 * MINUTE },
  { id: 'idle', kind: 'idle', ms: 3 * HOUR + 39 * MINUTE },
];

const RESEARCH: TimeSplitPart[] = [
  { id: 'reading', label: 'Reading sources', ms: 5 * HOUR + 20 * MINUTE },
  { id: 'search', label: 'Web search', ms: 2 * HOUR + 5 * MINUTE },
  { id: 'writing', label: 'Writing the report', ms: 3 * HOUR + 40 * MINUTE },
  { id: 'review', label: 'Waiting for review', ms: 1 * HOUR + 10 * MINUTE },
  { id: 'compaction', label: 'Compaction', ms: 25 * MINUTE },
  { id: 'retries', label: 'Retries', ms: 12 * MINUTE },
];

const Tile = ({ children }: { children: ReactNode }) => (
  <div className="mx-auto w-full max-w-[500px] px-4 py-6 max-sm:px-3">{children}</div>
);

function LivePreview() {
  const [live, setLive] = useState(true);
  const [parts, setParts] = useState(WEEK);
  useEffect(() => {
    if (!live) return undefined;
    const timer = window.setInterval(() => {
      setParts((current) =>
        current.map((part) => (part.id === 'working' ? { ...part, ms: part.ms + MINUTE } : part))
      );
    }, 1500);
    return () => window.clearInterval(timer);
  }, [live]);
  return (
    <>
      <PreviewControls>
        <Switch
          size="xs"
          label="Agent at work"
          checked={live}
          onChange={(event) => setLive(event.currentTarget.checked)}
        />
      </PreviewControls>
      <Tile>
        <TimeSplit parts={parts} title="Support agent today" live={live} onOpen={() => {}} />
      </Tile>
    </>
  );
}

function LinkedPreview() {
  const [active, setActive] = useState<string | null>('waiting');
  const part = WEEK.find((item) => item.id === active);
  return (
    <>
      <PreviewControls>
        <span className="text-xs text-muted-foreground">
          {part ? `Showing sessions: ${part.id}` : 'Click a part to filter'}
        </span>
      </PreviewControls>
      <Tile>
        <TimeSplit
          parts={WEEK}
          title="Support agent this week"
          activePart={active}
          onActivePartChange={setActive}
        />
      </Tile>
    </>
  );
}

export function renderNewTimeSplitPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case 'TimeSplit':
      return (
        <Tile>
          <TimeSplit parts={WEEK} title="Support agent this week" onOpen={() => {}} />
        </Tile>
      );
    case 'TimeSplit/live':
      return <LivePreview />;
    case 'TimeSplit/many-parts':
      return (
        <Tile>
          <TimeSplit parts={RESEARCH} title="Research agent, last run" />
        </Tile>
      );
    case 'TimeSplit/linked':
      return <LinkedPreview />;
    case 'TimeSplit/narrow':
      return (
        <div className="mx-auto w-[280px] max-w-full py-6">
          <TimeSplit parts={WEEK} title="Support agent this week" onOpen={() => {}} />
        </div>
      );
    case 'TimeSplit/states':
      return (
        <Tile>
          <div className="flex flex-col gap-4">
            <TimeSplit parts={[]} loading title="Support agent this week" />
            <TimeSplit parts={[]} title="New agent" />
            <TimeSplit
              parts={[]}
              title="Support agent this week"
              error="Could not load the time of this agent."
              onRetry={() => {}}
            />
          </div>
        </Tile>
      );
    default:
      return undefined;
  }
}
