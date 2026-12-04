'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Box, Button, Text } from '@mantine/core';
import { CodeBlock } from '@sinups/ai-kit';
import { previewHighlighter } from '@/app/components/landing/preview-highlighter';
import { NarrowFrame, PreviewControls } from '@/app/components/previews/frames';

const AGENT = `import { defineAgent } from "@acme/agents";

export const reviewer = defineAgent({
  name: "Code reviewer",
  model: "claude-opus",
  tools: ["github", "linear"],
  // Ask before anything leaves the repo
  approval: { required: true, timeout: "2h" },
  maxSteps: 24,
});`;

const INSTALL = 'npm install @acme/agents\nnpx acme run reviewer --watch';

const RETRY = `export interface RetryOptions {
  retries: number;
  delay: (attempt: number) => number;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function withRetry<T>(run: () => Promise<T>, options: RetryOptions): Promise<T> {
  let attempt = 0;
  for (;;) {
    try {
      return await run();
    } catch (error) {
      if (attempt >= options.retries) {
        throw error;
      }
      await sleep(options.delay(attempt));
      attempt += 1;
    }
  }
}

export const exponential = (base: number) => (attempt: number) => base * 2 ** attempt;
export const fixed = (ms: number) => () => ms;
export const jitter = (delay: (attempt: number) => number) => (attempt: number) =>
  Math.round(delay(attempt) * (0.5 + Math.random()));
export const DEFAULT_RETRY: RetryOptions = { retries: 3, delay: exponential(500) };
export const NO_RETRY: RetryOptions = { retries: 0, delay: fixed(0) };`;

const RESULT = JSON.stringify(
  {
    status: 'ok',
    files: Array.from({ length: 14 }, (_, index) => ({
      path: `src/upload/chunk-${index + 1}.ts`,
      additions: 4 + index * 3,
      deletions: index % 4,
    })),
  },
  null,
  2
);

const STDERR = `Error: ENOENT: no such file or directory, open 'src/upload/config.json'
    at Object.openSync (node:fs:603:3)
    at readConfig (src/upload/config.ts:12:18)
    at main (src/upload/index.ts:4:3)`;

const SHORT_RETRY = RETRY.split('\n').slice(7, 13).join('\n');

const RETRY_FUNCTION = RETRY.split('\n').slice(0, 21).join('\n');

function Column({ children }: { children: ReactNode }) {
  return (
    <Box className="mx-auto flex w-full min-w-0 max-w-[560px] flex-col gap-3 px-4 [--ae-code-block-margin:0] max-sm:px-3">
      {children}
    </Box>
  );
}

function TopPreview() {
  return (
    <Column>
      <CodeBlock
        code={AGENT}
        language="ts"
        title="agents/reviewer.ts"
        withLineNumbers
        highlightLines={[8, 9]}
        highlighter={previewHighlighter}
      />
    </Column>
  );
}

function BasicPreview() {
  return (
    <Column>
      <CodeBlock
        code={AGENT}
        language="ts"
        title="agents/reviewer.ts"
        withLineNumbers
        highlightLines={[8, 9]}
        highlighter={previewHighlighter}
      />
      <CodeBlock code={INSTALL} language="bash" title="Bash" highlighter={previewHighlighter} />
    </Column>
  );
}

function LongPreview() {
  return (
    <Column>
      <CodeBlock
        code={RESULT}
        language="json"
        title="review_files → result"
        maxHeight={260}
        highlighter={previewHighlighter}
      />
      <CodeBlock
        code={RETRY_FUNCTION}
        language="ts"
        title="src/upload/retry.ts"
        withLineNumbers
        collapsedLines={8}
        highlighter={previewHighlighter}
      />
    </Column>
  );
}

function StreamingPreview() {
  const [code, setCode] = useState('');
  const [streaming, setStreaming] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  const run = useCallback(() => {
    window.clearTimeout(timer.current);
    setCode('');
    setStreaming(true);
    let shown = 0;
    const tick = () => {
      shown = Math.min(RETRY.length, shown + 18);
      setCode(RETRY.slice(0, shown));
      if (shown >= RETRY.length) {
        setStreaming(false);
        return;
      }
      timer.current = window.setTimeout(tick, 60);
    };
    timer.current = window.setTimeout(tick, 400);
  }, []);

  useEffect(() => {
    run();
    return () => window.clearTimeout(timer.current);
  }, [run]);

  return (
    <Box className="w-full">
      <PreviewControls>
        <Text size="xs" c="dimmed" aria-live="polite">
          {streaming ? 'Writing…' : code ? 'Done' : 'Waiting for the first line'}
        </Text>
        <Button size="xs" variant="default" onClick={run}>
          Replay
        </Button>
      </PreviewControls>
      <Column>
        <CodeBlock
          code={code}
          language="ts"
          title="src/upload/retry.ts"
          withLineNumbers
          maxHeight={200}
          collapsedLines={8}
          streaming={streaming}
          highlighter={previewHighlighter}
        />
      </Column>
    </Box>
  );
}

function VariantsPreview() {
  return (
    <Column>
      <CodeBlock code={SHORT_RETRY} language="ts" title="Without a highlighter" />
      <CodeBlock
        code={SHORT_RETRY}
        language="ts"
        title="With a highlighter"
        highlighter={previewHighlighter}
      />
      <CodeBlock
        code={STDERR}
        language="text"
        title="stderr"
        withLineNumbers
        startLineNumber={41}
        highlightLines={[42]}
        labels={{ copy: 'Copy error', copied: 'Error copied' }}
      />
      <CodeBlock code={INSTALL} language="bash" withCopy={false} />
    </Column>
  );
}

function NarrowPreview() {
  return (
    <NarrowFrame className="px-3">
      <CodeBlock code={SHORT_RETRY} language="ts" withLineNumbers />
      <CodeBlock code={SHORT_RETRY} language="ts" wrapLines />
    </NarrowFrame>
  );
}

export function renderCodeBlockPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case 'CodeBlock':
      return <TopPreview />;
    case 'CodeBlock/basic':
      return <BasicPreview />;
    case 'CodeBlock/long':
      return <LongPreview />;
    case 'CodeBlock/streaming':
      return <StreamingPreview />;
    case 'CodeBlock/variants':
      return <VariantsPreview />;
    case 'CodeBlock/narrow':
      return <NarrowPreview />;
    default:
      return undefined;
  }
}
