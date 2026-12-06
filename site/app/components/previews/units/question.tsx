"use client";

import { useState, type ReactNode } from "react";
import { Box, Button, Group, Stack, Text } from "@mantine/core";
import { IconHandStop } from "@tabler/icons-react";
import {
  InputBar,
  MicButton,
  ModeSelector,
  ModelPicker,
  QuestionTool,
  type MicState,
  type ModeOption,
  type ModelOption,
  type QuestionAnswer,
  type QuestionConfig,
  type QuestionToolPart,
} from "@sinups/ai-kit";
import { NarrowFrame, PreviewControls, ResultBlock } from "@/app/components/previews/frames";
import { AgentGlyph } from "@/app/components/previews/agent-glyph";

const DIRECTION: QuestionConfig = {
  kind: "single",
  title: "Which direction should I take for the session store?",
  description: "Sessions live in memory today and are lost on every deploy",
  options: [
    {
      id: "patch",
      label: "Small patch",
      description: "Move sessions to Redis and keep the current API",
      recommended: true,
    },
    {
      id: "refactor",
      label: "Full refactor",
      description: "Replace the session layer with signed tokens in every service",
    },
    { id: "later", label: "Leave it for now" },
  ],
  allowCustom: true,
  customPlaceholder: "Something else…",
};

const ROLLOUT: QuestionConfig = {
  kind: "single",
  title: "How cautious should the rollout be?",
  options: [
    { id: "safe", label: "Safe and incremental", description: "One region a day" },
    { id: "fast", label: "Fast rollout", description: "Every region at once" },
  ],
};

const ENVIRONMENTS: QuestionConfig = {
  kind: "multi",
  title: "Which environments should get the migration?",
  options: [
    { id: "dev", label: "Development" },
    { id: "staging", label: "Staging" },
    { id: "prod", label: "Production", description: "Needs a maintenance window" },
  ],
  minSelections: 1,
  allowCustom: true,
};

const NOTES: QuestionConfig = {
  kind: "text",
  title: "Anything else I should know before I start?",
  placeholder: "For example: keep the API stable, no new dependencies",
  allowNotes: true,
};

const LAYOUT: QuestionConfig = {
  kind: "single",
  title: "How should the settings page lay out its sections?",
  options: [
    {
      id: "tabs",
      label: "Tabs",
      description: "One section at a time",
      preview: {
        kind: "code",
        language: "tsx",
        content:
          '<Tabs defaultValue="general">\n  <Tabs.List>\n    <Tabs.Tab value="general">General</Tabs.Tab>\n    <Tabs.Tab value="models">Models</Tabs.Tab>\n  </Tabs.List>\n</Tabs>',
      },
    },
    {
      id: "sidebar",
      label: "Sidebar",
      description: "Sections listed on the left",
      preview: {
        kind: "markdown",
        content:
          "**Sidebar navigation**\n\n- Sections on the left, content on the right\n- Collapses into a select on a narrow screen",
      },
    },
  ],
};

const LONG: QuestionConfig = {
  kind: "single",
  title:
    "The migration renames three columns that the reporting service still reads. Should I keep the old names as views until reporting is updated, or rename everything now?",
  options: [
    {
      id: "views",
      label: "Keep the old names as views until the reporting service ships its own change",
      description: "Two releases, no downtime, and one more object to drop later",
      recommended: true,
    },
    {
      id: "now",
      label: "Rename everything now",
      description: "One release, and reporting is down until its queries are fixed",
    },
  ],
  allowCustom: true,
};

const BAR = "color-mix(in srgb, var(--ae-fg) 14%, transparent)";
const INK = "color-mix(in srgb, var(--ae-fg) 42%, transparent)";

function Wire({ children, belowTag }: { children: ReactNode; belowTag?: boolean }) {
  return (
    <Stack
      gap={7}
      justify="center"
      w="90%"
      h="88%"
      p={12}
      pt={belowTag ? 26 : 12}
      bg="var(--ae-tool-bg)"
      className="rounded-[var(--ae-row-radius)]"
    >
      {children}
    </Stack>
  );
}

function Line({ w, h = 4, mx, ink }: { w: string; h?: number; mx?: string; ink?: boolean }) {
  return (
    <Box
      w={w}
      h={h}
      mx={mx}
      bg={ink ? INK : BAR}
      className="shrink-0 rounded-[var(--ae-badge-radius-xs)]"
    />
  );
}

function Check({ w, done }: { w: string; done?: boolean }) {
  return (
    <Group gap={6} wrap="nowrap">
      <Box w={7} h={7} bg={done ? INK : BAR} className="shrink-0 rounded-full" />
      <Line w={w} />
    </Group>
  );
}

const EMPTY_STATE: QuestionConfig = {
  kind: "single",
  title: "Which empty state for the dashboard?",
  layout: "tiles",
  submitOnSelect: true,
  allowCustom: true,
  customPlaceholder: "Something else…",
  options: [
    {
      id: "illustration",
      label: "Illustration",
      media: (
        <Wire>
          <Box w={32} h={26} mx="auto" bg={BAR} className="rounded-[var(--ae-row-radius)]" />
          <Line w="60%" mx="auto" />
          <Line w="16%" h={8} mx="auto" ink />
        </Wire>
      ),
    },
    {
      id: "checklist",
      label: "Setup checklist",
      recommended: true,
      media: (
        <Wire belowTag>
          <Line w="45%" ink />
          <Check w="60%" done />
          <Check w="45%" />
        </Wire>
      ),
    },
    {
      id: "sample",
      label: "Sample data",
      media: (
        <Wire>
          <Line w="45%" h={10} mx="auto" ink />
          <Group gap={6} align="flex-end" justify="center" h={44} wrap="nowrap">
            {[16, 30, 18, 38, 26, 44].map((height, index) => (
              <Box
                key={index}
                w={9}
                h={height}
                bg={BAR}
                className="shrink-0 rounded-[var(--ae-badge-radius-xs)]"
              />
            ))}
          </Group>
        </Wire>
      ),
    },
  ],
};

const EMPTY_STATE_NEXT: QuestionConfig = {
  kind: "single",
  title: "Where should the empty state link to?",
  options: [
    { id: "docs", label: "Getting started guide" },
    { id: "import", label: "Import data" },
  ],
};

const APPROVAL_MODES: ModeOption[] = [
  {
    id: "ask",
    label: "Request approval",
    icon: IconHandStop,
    description: "Asks before every edit and command",
  },
  { id: "edits", label: "Accept edits", description: "Edits files, asks before commands" },
  { id: "auto", label: "Full access", description: "Runs without asking" },
];

const MODELS: ModelOption[] = [
  { id: "auto", name: "Auto", description: "Picks per message" },
  { id: "opus", name: "Opus", version: "5.5" },
  { id: "sonnet", name: "Sonnet", version: "5.5" },
];

function DecisionPreview() {
  const [run, setRun] = useState(0);
  const [later, setLater] = useState(false);
  const [mic, setMic] = useState<MicState>("idle");
  return (
    <Stack
      w="100%"
      mx="auto"
      py="xl"
      gap="sm"
      className="max-w-[480px] [.ae-look-modern_&]:max-w-[624px]"
    >
      <Group gap={8} wrap="nowrap" px="sm">
        <AgentGlyph pattern="101010101" color="var(--mantine-color-grape-6)" size={16} />
        <Text size="sm" c="dimmed">
          Kafka – on it.
        </Text>
      </Group>
      {later ? (
        <Button size="xs" variant="default" w="fit-content" onClick={() => setLater(false)}>
          Show the question
        </Button>
      ) : (
        <QuestionTool
          key={run}
          part={part(`question-decision-${run}`, {
            questions: [EMPTY_STATE, EMPTY_STATE_NEXT],
            allowSkip: false,
          })}
          needsAttention
          context="Client dashboard"
          onLater={() => setLater(true)}
          className="mx-3"
        />
      )}
      <InputBar
        status="ready"
        placeholder="Ask for anything..."
        onSend={() => {
          setLater(false);
          setRun((value) => value + 1);
        }}
        onStop={() => {}}
        onAttach={() => {}}
        leftActions={<ModeSelector modes={APPROVAL_MODES} defaultValue="ask" />}
        rightActions={
          <>
            <ModelPicker models={MODELS} defaultValue="auto" />
            <MicButton
              state={mic}
              onToggle={() => setMic((state) => (state === "listening" ? "idle" : "listening"))}
            />
          </>
        }
        contentWidth="100%"
      />
    </Stack>
  );
}

function part(
  toolCallId: string,
  input: NonNullable<QuestionToolPart["input"]>,
  output?: QuestionToolPart["output"],
): QuestionToolPart {
  return {
    type: "tool-Question",
    toolCallId,
    state: output ? "output-available" : "input-available",
    input,
    output,
  };
}

function Card({ children }: { children: ReactNode }) {
  return (
    <Stack maw={520} mx="auto" p="md" gap="sm">
      {children}
    </Stack>
  );
}

function Replay({ id, questions }: { id: string; questions: QuestionConfig[] }) {
  const [run, setRun] = useState(0);
  const [answers, setAnswers] = useState<QuestionAnswer[]>([]);
  return (
    <>
      <PreviewControls justify="flex-start">
        <Button
          size="xs"
          variant="default"
          onClick={() => {
            setAnswers([]);
            setRun((value) => value + 1);
          }}
        >
          Ask again
        </Button>
      </PreviewControls>
      <Card>
        <QuestionTool
          part={part(`${id}-${run}`, {
            questions,
            onSubmitAnswer: (answer) => setAnswers((current) => [...current, answer]),
          })}
        />
        {answers.length > 0 && <ResultBlock value={answers} />}
      </Card>
    </>
  );
}

function ReviewPreview() {
  const [sent, setSent] = useState<Record<number, QuestionAnswer> | null>(null);
  return (
    <Card>
      <QuestionTool
        part={part("question-review", {
          questions: [DIRECTION, ENVIRONMENTS, NOTES],
          review: true,
          onSubmitAnswers: setSent,
        })}
      />
      {sent && <ResultBlock value={sent} />}
    </Card>
  );
}

function AnsweredPreview() {
  return (
    <Card>
      <QuestionTool
        part={part(
          "question-answered",
          { questions: [DIRECTION, ENVIRONMENTS, NOTES] },
          {
            answers: {
              1: { kind: "single", selectedIds: ["patch"] },
              2: { kind: "multi", selectedIds: ["dev", "staging"], notes: "Production next week" },
              3: { kind: "skip" },
            },
          },
        )}
      />
      <QuestionTool
        part={part(
          "question-answered-one",
          { questions: [ROLLOUT] },
          { answer: { kind: "single", selectedIds: ["safe"] } },
        )}
      />
    </Card>
  );
}

function NarrowPreview() {
  return (
    <Group justify="center" p="md">
      <NarrowFrame>
        <QuestionTool part={part("question-long", { questions: [LONG, NOTES] })} />
      </NarrowFrame>
    </Group>
  );
}

export function renderQuestionPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "QuestionTool":
    case "QuestionTool/decision":
      return <DecisionPreview />;
    case "QuestionTool/single":
      return <Replay id="question-single" questions={[DIRECTION, ROLLOUT]} />;
    case "QuestionTool/multi":
      return <Replay id="question-multi" questions={[ENVIRONMENTS]} />;
    case "QuestionTool/text":
      return <Replay id="question-text" questions={[NOTES]} />;
    case "QuestionTool/checkbox":
      return (
        <Replay id="question-checkbox" questions={[{ ...ENVIRONMENTS, control: "checkbox" }]} />
      );
    case "QuestionTool/preview":
      return (
        <Stack p="md">
          <QuestionTool part={part("question-preview", { questions: [LAYOUT] })} />
        </Stack>
      );
    case "QuestionTool/review":
      return <ReviewPreview />;
    case "QuestionTool/answered":
      return <AnsweredPreview />;
    case "QuestionTool/long":
      return <NarrowPreview />;
    default:
      return undefined;
  }
}
