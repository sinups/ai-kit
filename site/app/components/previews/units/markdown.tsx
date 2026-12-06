'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Button, Divider, Group, Stack, Text, ThemeIcon } from '@mantine/core';
import { IconLayoutGrid } from '@tabler/icons-react';
import { ErrorMessage, Markdown, UserMessage, type ChatMessage } from '@sinups/ai-kit';
import { NarrowFrame, PreviewControls } from '@/app/components/previews/frames';

const TURN_QUESTION: ChatMessage = {
  id: 'turn-q',
  role: 'user',
  parts: [{ type: 'text', text: 'Why did the nightly build start failing?' }],
};

const TURN_ANSWER = [
  'The cache key ignores `yarn.lock`, so an old `node_modules` is restored after every dependency bump.',
  '',
  '- Add the lockfile hash to the key',
  '- Drop the fallback key that matches **any** older cache',
].join('\n');

const TURN_SHORT = 'Short version: hash `yarn.lock` into the cache key and remove the fallback.';

function ChatTurn() {
  const [failed, setFailed] = useState(true);
  return (
    <Stack gap="md" w="100%" maw={560} mx="auto" p="md">
      <UserMessage message={TURN_QUESTION} />
      <Stack gap="xs">
        <Group gap={8} wrap="nowrap">
          <ThemeIcon size="sm" variant="light" color="gray" aria-hidden>
            <IconLayoutGrid size={12} />
          </ThemeIcon>
          <Text size="sm" fw={500}>
            Atlas
          </Text>
        </Group>
        <Markdown content={TURN_ANSWER} />
      </Stack>
      <Divider variant="dashed" label="Steered · Keep it shorter" labelPosition="center" />
      <Markdown content={TURN_SHORT} />
      {failed && (
        <ErrorMessage
          layout="row"
          title="Failed"
          message="Rate limited by the provider"
          onRetry={() => setFailed(false)}
        />
      )}
    </Stack>
  );
}

const RELEASE = [
  '# Release notes',
  '',
  'The retry queue now survives a restart of the worker.',
  '',
  '## What changed',
  '',
  '- Jobs are written to disk **before** they are acknowledged',
  '- A failed job waits `2s`, `8s` and `30s` before the next attempt',
  '- Read the [migration guide](https://example.com/migrate) before you upgrade',
  '',
  '```ts',
  'const queue = createQueue({ retries: 3, persist: true });',
  '```',
].join('\n');

const TABLE = [
  '| Tool | Status | Last run |',
  '| --- | --- | --- |',
  '| Search | Ready | 2 minutes ago |',
  '| Bash | Ready | 14 minutes ago |',
  '| Browser | Needs sign-in | Yesterday |',
  '',
  'Visit the [docs](https://example.com) for the full list.',
].join('\n');

const TYPOGRAPHY = [
  '# Heading 1',
  '',
  '## Heading 2',
  '',
  '### Heading 3',
  '',
  '#### Heading 4',
  '',
  'Body text with **bold**, *emphasis*, `inline code` and a [link](https://example.com).',
  '',
  '1. Read the failing test',
  '2. Find the regression',
  '   - It came with the cache change',
  '   - Only cold starts are affected',
  '3. Ship the fix',
  '',
  '- [x] Reproduced locally',
  '- [ ] Covered by a test',
  '',
  '> A quote keeps the words of someone else apart from the answer.',
  '',
  '---',
  '',
  'Text after a rule.',
].join('\n');

const STREAM = [
  'The build fails because the cache key ignores the lockfile, so an old `node_modules` is restored after every dependency bump.',
  '',
  'Two changes fix it:',
  '',
  '- Add the lockfile hash to the cache key',
  '- Drop the fallback key that matches any older cache',
  '',
  '```yaml',
  "key: deps-${{ hashFiles('yarn.lock') }}",
  '```',
  '',
  'After that the first run is slower, and every later run restores the right packages.',
].join('\n');

const LONG = [
  '### Long content in a narrow column',
  '',
  'A path such as `packages/agent-runtime/src/providers/anthropic/stream-reader.ts` breaks instead of pushing the column wider, and so does a URL: https://example.com/a/very/long/path/that/would/not/fit/on/one/line.',
  '',
  '| Step | Owner | Status | Started | Duration |',
  '| --- | --- | --- | --- | --- |',
  '| Parse | Planner | Done | 10:02 | 4s |',
  '| Outline | Planner | Done | 10:02 | 11s |',
  '| Draft | Writer | Running | 10:03 | 38s |',
  '',
  '```bash',
  'curl -X POST https://api.example.com/v1/runs -H \'Authorization: Bearer $TOKEN\' -d \'{"agent":"writer"}\'',
  '```',
].join('\n');

const RESPONSIVE = [
  '| Step | Owner | Status | Started | Duration |',
  '| --- | --- | --- | --- | --- |',
  '| Parse | Planner | Done | 10:02 | 4s |',
  '| Draft | Writer | Running | 10:03 | 38s |',
].join('\n');

const LINKS = [
  'The report is ready: [open the artifact](artifact:report-42).',
  '',
  'Sources: [changelog](https://example.com/changelog) and [the local guide](/guide).',
].join('\n');

const LINK_SCHEMES = ['artifact'];

function Column({ children }: { children: ReactNode }) {
  return <div className="mx-auto w-full min-w-0 max-w-[520px] p-4 max-sm:p-3">{children}</div>;
}

function nextChunk(text: string, from: number): number {
  const space = text.indexOf(' ', from + 1);
  const line = text.indexOf('\n', from + 1);
  const ends = [space, line].filter((index) => index !== -1);
  return ends.length === 0 ? text.length : Math.min(...ends) + 1;
}

function StreamingPreview() {
  const [content, setContent] = useState('');
  const [streaming, setStreaming] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  const run = useCallback(() => {
    window.clearTimeout(timer.current);
    setContent('');
    setStreaming(true);
    let shown = 0;
    const tick = () => {
      shown = nextChunk(STREAM, shown);
      setContent(STREAM.slice(0, shown));
      if (shown >= STREAM.length) {
        setStreaming(false);
        return;
      }
      timer.current = window.setTimeout(tick, 70);
    };
    timer.current = window.setTimeout(tick, 300);
  }, []);

  useEffect(() => {
    run();
    return () => window.clearTimeout(timer.current);
  }, [run]);

  return (
    <div className="mx-auto w-full min-w-0 max-w-[520px]">
      <PreviewControls>
        <Text size="xs" c="dimmed" role="status">
          {streaming ? 'Streaming' : 'Done'}
        </Text>
        <Button size="xs" variant="default" onClick={run}>
          Replay
        </Button>
      </PreviewControls>
      <div className="grid min-w-0 p-4 max-sm:p-3">
        <div className="invisible min-w-0 [grid-area:1/1]" aria-hidden="true" inert>
          <Markdown content={STREAM} />
        </div>
        <div className="min-w-0 [grid-area:1/1]">
          <Markdown
            content={content}
            streaming={streaming}
            streamingCaret
            frameBatched
            tailGranularity="word"
          />
        </div>
      </div>
    </div>
  );
}

function LinksPreview() {
  const [opened, setOpened] = useState<string | null>(null);
  return (
    <Column>
      <Markdown
        content={LINKS}
        linkSchemes={LINK_SCHEMES}
        onLinkClick={(href, event) => {
          event.preventDefault();
          setOpened(href);
        }}
      />
      <Text size="xs" c="dimmed" mt="sm" role="status">
        {opened ? `onLinkClick: ${opened}` : 'Click a link'}
      </Text>
    </Column>
  );
}

export function renderMarkdownPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case 'Markdown':
      return <ChatTurn />;
    case 'Markdown/release':
      return (
        <Column>
          <Markdown content={RELEASE} />
        </Column>
      );
    case 'Markdown/table':
      return (
        <Column>
          <Markdown content={TABLE} />
        </Column>
      );
    case 'Markdown/streaming':
      return <StreamingPreview />;
    case 'Markdown/typography':
      return (
        <Column>
          <Markdown content={TYPOGRAPHY} />
        </Column>
      );
    case 'Markdown/narrow':
      return (
        <NarrowFrame>
          <div className="p-3">
            <Markdown content={LONG} />
          </div>
        </NarrowFrame>
      );
    case 'Markdown/responsive-tables':
      return (
        <NarrowFrame>
          <div className="p-3">
            <Markdown content={RESPONSIVE} responsiveTables />
          </div>
        </NarrowFrame>
      );
    case 'Markdown/links':
      return <LinksPreview />;
    default:
      return undefined;
  }
}
