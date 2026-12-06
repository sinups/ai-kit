"use client";

import { useState, type ReactNode } from "react";
import { Button, ScrollArea } from "@mantine/core";
import {
  UsagePanel,
  type DailyUsage,
  type ModelUsage,
  type UsageLimit,
  type UsagePeriod,
  type UsageSummary,
} from "@sinups/ai-kit";
import { NarrowFrame, WideFrame, noop } from "../frames";

const hoursFromNow = (hours: number) => new Date(Date.now() + hours * 3_600_000);

const MODEL_USAGE: ModelUsage[] = [
  { model: "Qwen 2.5 Coder 32B", tokens: 4_120_000, cost: 61.8 },
  { model: "Llama 3.3 70B", tokens: 1_830_000, cost: 5.49 },
  { model: "Mistral Small 24B", tokens: 250_000, cost: 0.25 },
];

const MODELS_BY_PERIOD: Record<UsagePeriod, ModelUsage[]> = {
  day: [
    { model: "Qwen 2.5 Coder 32B", tokens: 710_000, cost: 9.8 },
    { model: "Llama 3.3 70B", tokens: 300_000, cost: 0.84 },
    { model: "Mistral Small 24B", tokens: 60_000, cost: 0.06 },
  ],
  week: MODEL_USAGE,
  month: [
    { model: "Qwen 2.5 Coder 32B", tokens: 16_400_000, cost: 248.3 },
    { model: "Llama 3.3 70B", tokens: 7_300_000, cost: 21.9 },
    { model: "Mistral Small 24B", tokens: 1_100_000, cost: 1.1 },
  ],
};

const MANY_MODELS: ModelUsage[] = [
  { model: "qwen-2.5-coder-32b-instruct-q8_0-long-context-preview", tokens: 4_120_000, cost: 61.8 },
  { model: "Llama 3.3 70B", tokens: 1_830_000, cost: 5.49 },
  { model: "Mistral Small 24B", tokens: 640_000, cost: 0.64 },
  { model: "Gemma 3 27B", tokens: 410_000 },
  { model: "Phi 4 14B", tokens: 180_000, cost: 0.09 },
  { model: "DeepSeek Coder 6.7B", tokens: 95_000, cost: 0.04 },
  { model: "Nomic Embed Text", tokens: 40_000 },
];

const SUMMARY: Record<UsagePeriod, UsageSummary> = {
  day: { tokens: 1_070_000, cost: 10.7, requests: 212 },
  week: { tokens: 6_200_000, cost: 67.54, requests: 1_284 },
  month: { tokens: 24_800_000, cost: 271.3, requests: 5_120 },
};

const DAY_COUNT: Record<UsagePeriod, number> = { day: 1, week: 7, month: 30 };

const WEEK_TOKENS = [420_000, 910_000, 180_000, 1_320_000, 760_000, 1_540_000, 1_070_000];

function createDaily(count: number): DailyUsage[] {
  return Array.from({ length: count }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (count - 1 - index));
    if (count <= 7) {
      const tokens = WEEK_TOKENS[7 - count + index];
      return { date, tokens, cost: tokens / 100_000 };
    }
    const tokens = Math.round(WEEK_TOKENS[index % 7] * (1 - ((index * 7) % 5) / 12));
    return { date, tokens: index % 11 === 6 ? 0 : tokens };
  });
}

function createLimits(): UsageLimit[] {
  return [
    { id: "session", label: "5-hour limit", used: 184, limit: 200, unit: "requests", resetsAt: hoursFromNow(1.4) },
    { id: "weekly", label: "Weekly limit", used: 6_200_000, limit: 10_000_000, resetsAt: hoursFromNow(80) },
    { id: "spend", label: "Pay-as-you-go", used: 12.4, limit: 50, unit: "cost", resetsAt: hoursFromNow(300) },
  ];
}

function createLevelLimits(): UsageLimit[] {
  return [
    { id: "seats", label: "Seats", used: 10, limit: 10, unit: "requests" },
    { id: "session", label: "5-hour limit", used: 184, limit: 200, unit: "requests", resetsAt: hoursFromNow(1.4) },
    { id: "weekly", label: "Weekly limit", used: 7_800_000, limit: 10_000_000, resetsAt: hoursFromNow(80) },
    { id: "spend", label: "Pay-as-you-go", used: 12.4, limit: 50, unit: "cost" },
    { id: "projects", label: "Projects", used: 12, limit: Infinity, unit: "requests" },
  ];
}

const MODERN_STAGE = "[.ae-look-modern_&]:border-transparent [.ae-look-modern_&]:bg-transparent";

function Column({ narrow = false, children }: { narrow?: boolean; children: ReactNode }) {
  const panel = <div className="p-4">{children}</div>;
  return narrow ? (
    <NarrowFrame className={MODERN_STAGE}>{panel}</NarrowFrame>
  ) : (
    <WideFrame className={MODERN_STAGE}>{panel}</WideFrame>
  );
}

function RestPreview({ narrow = false }: { narrow?: boolean }) {
  const [period, setPeriod] = useState<UsagePeriod>("week");
  const [limits] = useState(createLimits);
  const [daily] = useState(() => ({ day: createDaily(1), week: createDaily(7), month: createDaily(30) }));
  return (
    <Column narrow={narrow}>
      <UsagePanel
        period={period}
        onPeriodChange={setPeriod}
        summary={SUMMARY[period]}
        limits={limits}
        models={MODELS_BY_PERIOD[period]}
        daily={daily[period].slice(-DAY_COUNT[period])}
      />
    </Column>
  );
}

function StatesPreview() {
  return (
    <div className="grid w-full gap-4 sm:grid-cols-3">
      <div className={`rounded-lg border border-border p-4 ${MODERN_STAGE}`}>
        <UsagePanel period="week" loading />
      </div>
      <div className={`rounded-lg border border-border p-4 ${MODERN_STAGE}`}>
        <UsagePanel period="week" error="Could not load usage for this period" onRetry={noop} />
      </div>
      <div className={`rounded-lg border border-border p-4 ${MODERN_STAGE}`}>
        <UsagePanel period="week" summary={{ tokens: 0 }} />
      </div>
    </div>
  );
}

function LevelsPreview() {
  const [limits] = useState(createLevelLimits);
  return (
    <Column>
      <UsagePanel
        period="month"
        summary={SUMMARY.month}
        limits={limits}
        action={
          <Button size="xs" onClick={noop}>
            Add seats
          </Button>
        }
      />
    </Column>
  );
}

function LongPreview() {
  const [period, setPeriod] = useState<UsagePeriod>("month");
  const [daily] = useState(() => createDaily(30));
  const [limits] = useState<UsageLimit[]>(() => [
    {
      id: "org",
      label: "Organization-wide monthly budget for self-hosted inference",
      used: 1_284.4,
      limit: 2_500,
      unit: "cost",
      resetsAt: hoursFromNow(300),
    },
    { id: "weekly", label: "Wochenlimit", used: 6_200_000, limit: 10_000_000, resetsAt: hoursFromNow(80) },
  ]);
  return (
    <NarrowFrame className={MODERN_STAGE}>
      <ScrollArea.Autosize
        mah={880}
        type="always"
        offsetScrollbars="y"
        styles={{ scrollbar: { opacity: 1 } }}
        viewportProps={{ tabIndex: 0, "aria-label": "Verbrauch" }}
      >
        <div className="p-4">
          <UsagePanel
            period={period}
            onPeriodChange={setPeriod}
            locale="de-DE"
            currency="EUR"
            summary={{ tokens: 24_800_000, cost: 1_284.4, requests: 5_120 }}
            limits={limits}
            models={MANY_MODELS}
            daily={daily}
            labels={{
              title: "Verbrauch",
              periods: { day: "Tag", week: "Woche", month: "Monat" },
              periodLabel: "Zeitraum",
              cost: "Kosten",
              requests: "Anfragen",
              limits: "Limits",
              byModel: "Nach Modell",
              byDay: "Nach Tag",
              model: "Modell",
              otherModels: "Weitere",
              resetsIn: (duration) => `Neu in ${duration}`,
              average: (tokens) => `Ø ${tokens} / Tag`,
              share: (percent) => `${percent} der Tokens`,
            }}
          />
        </div>
      </ScrollArea.Autosize>
    </NarrowFrame>
  );
}

function PlainPreview() {
  const [limits] = useState(createLimits);
  const [daily] = useState(() => createDaily(7));
  return (
    <div className="mx-auto w-full max-w-[520px] p-4">
      <div className="rounded-lg border border-border p-4">
        <UsagePanel
          period="week"
          withTitle={false}
          withSurface={false}
          summary={SUMMARY.week}
          limits={limits}
          models={MODEL_USAGE}
          daily={daily}
        />
      </div>
    </div>
  );
}

export function renderUsagePanelPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "UsagePanel":
    case "UsagePanel/wide":
      return <RestPreview />;
    case "UsagePanel/narrow":
      return <RestPreview narrow />;
    case "UsagePanel/states":
      return <StatesPreview />;
    case "UsagePanel/levels":
      return <LevelsPreview />;
    case "UsagePanel/long":
      return <LongPreview />;
    case "UsagePanel/plain":
      return <PlainPreview />;
    default:
      return undefined;
  }
}
