"use client";

import { useState, type ReactNode } from "react";
import { Box, Button, Group, Stack, Text } from "@mantine/core";
import { IconSparkles } from "@tabler/icons-react";
import {
  InputBar,
  QuestionTool,
  type QuestionAnswer,
  type QuestionConfig,
  type QuestionToolPart,
} from "@sinups/ai-kit";
import { NarrowFrame, PreviewControls, ResultBlock } from "@/app/components/previews/frames";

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

const BAR = "var(--ae-border)";

function Wire({ children }: { children: ReactNode }) {
  return (
    <Stack
      gap={6}
      justify="center"
      w="82%"
      h="78%"
      p={10}
      bg="var(--ae-bg)"
      style={{ borderRadius: "var(--ae-row-radius)" }}
    >
      {children}
    </Stack>
  );
}

function Line({ w, h = 4, mx }: { w: string; h?: number; mx?: string }) {
  return <Box w={w} h={h} mx={mx} bg={BAR} style={{ borderRadius: "var(--ae-badge-radius-xs)" }} />;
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
          <Box w={28} h={22} mx="auto" bg={BAR} style={{ borderRadius: "var(--ae-row-radius)" }} />
          <Line w="70%" mx="auto" />
          <Line w="40%" h={8} mx="auto" />
        </Wire>
      ),
    },
    {
      id: "checklist",
      label: "Setup checklist",
      recommended: true,
      media: (
        <Wire>
          <Line w="60%" />
          <Line w="30%" />
          <Line w="80%" />
          <Line w="70%" />
          <Line w="75%" />
        </Wire>
      ),
    },
    {
      id: "sample",
      label: "Sample data",
      media: (
        <Wire>
          <Line w="70%" h={10} mx="auto" />
          <Group gap={6} align="flex-end" justify="center" h={40} wrap="nowrap">
            {[18, 30, 14, 36, 24, 40].map((height, index) => (
              <Box key={index} w={8} h={height} bg={BAR} style={{ borderRadius: 2 }} />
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

function DecisionPreview() {
  const [run, setRun] = useState(0);
  const [later, setLater] = useState(false);
  return (
    <Stack w="100%" maw={600} mx="auto" px="md" py="xl" gap="sm">
      <Group gap={8} wrap="nowrap">
        <IconSparkles size={16} color="var(--ae-accent)" aria-hidden />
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
          })}
          needsAttention
          context="Client dashboard"
          onLater={() => setLater(true)}
        />
      )}
      <InputBar
        status="ready"
        onSend={() => {
          setLater(false);
          setRun((value) => value + 1);
        }}
        onStop={() => {}}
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
