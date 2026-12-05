'use client';

import { useState, type ReactNode } from 'react';
import { Stack } from '@mantine/core';
import { InputBar, PromptLibrary, type PromptTemplate, type PromptValues } from '@sinups/ai-kit';
import { NarrowFrame, ResultBlock, noop } from '@/app/components/previews/frames';

const TEMPLATES: PromptTemplate[] = [
  {
    id: 'summary',
    title: 'Summarize a meeting',
    category: 'Notes',
    body: 'Summarize the meeting below for {audience} in under {length}. Lead with the decisions, then list open questions about {topic}.',
    variables: {
      audience: { description: 'Who reads the summary' },
      length: { description: 'How long it may be', default: '150 words' },
      topic: { description: 'What the open questions are about' },
    },
  },
  {
    id: 'release',
    title: 'Write release notes',
    category: 'Product',
    body: 'Write release notes for {product} {version} for {audience}. Keep the tone {tone} and group the changes into New, Improved and Fixed.',
    variables: {
      product: { description: 'Name of the product' },
      version: { description: 'Version number, e.g. 2.4' },
      audience: { description: 'Who reads the notes' },
      tone: { description: 'How it should sound', default: 'friendly' },
    },
  },
  {
    id: 'error',
    title: 'Explain an error',
    category: 'Debug',
    body: 'Explain this {language} error in plain words, name the most likely cause and suggest a fix: {error}',
    variables: {
      language: { description: 'Language or runtime', default: 'TypeScript' },
      error: { description: 'The error message' },
    },
  },
  {
    id: 'outreach',
    title: 'Draft a cold email',
    category: 'Sales',
    body: 'Draft a short cold email to {name} at {company} about {offer}. Mention {hook} in the first line and end with one clear ask.',
    variables: {
      name: { description: 'First name of the person' },
      company: { description: 'Their company' },
      offer: { description: 'What you offer' },
      hook: { description: 'Something specific about them' },
    },
  },
];

function MainPreview() {
  return (
    <PromptLibrary
      templates={TEMPLATES}
      defaultValue="release"
      defaultValues={{ release: { product: 'Atlas' } }}
    />
  );
}

function ComposerPreview() {
  const [draft, setDraft] = useState('');
  const [chosen, setChosen] = useState<string | null>('error');
  const [values, setValues] = useState<PromptValues>({
    error: { error: "Cannot read properties of undefined (reading 'map')" },
  });
  return (
    <Stack gap="md">
      <PromptLibrary
        templates={TEMPLATES}
        value={chosen}
        onChange={setChosen}
        values={values}
        onValuesChange={setValues}
        onUse={(prompt) => setDraft(prompt)}
        labels={{ title: 'Saved prompts', use: 'Insert' }}
      />
      <InputBar
        value={draft}
        onChange={setDraft}
        status="ready"
        onSend={() => setDraft('')}
        onStop={noop}
      />
    </Stack>
  );
}

function StatesPreview() {
  return (
    <Stack gap="md">
      <PromptLibrary templates={[]} loading />
      <PromptLibrary templates={[]} />
      <PromptLibrary templates={[]} error="Could not load the saved prompts." onRetry={noop} />
    </Stack>
  );
}

const MANY: PromptTemplate[] = [
  ...TEMPLATES,
  {
    id: 'review',
    title: 'Review a pull request for security issues and missing tests',
    category: 'Engineering',
    body: 'Review {link} for security issues, then list missing tests.',
    variables: { link: { description: 'Link to the pull request' } },
  },
  {
    id: 'translate',
    title: 'Translate',
    category: 'Writing',
    body: 'Translate the text below into {language}.',
    variables: { language: { description: 'Target language' } },
  },
  {
    id: 'standup',
    title: 'Daily standup',
    category: 'Notes',
    body: 'Turn my notes into a standup update: yesterday, today, blockers.',
  },
];

function NarrowPreview() {
  const [used, setUsed] = useState<string | null>(null);
  return (
    <NarrowFrame>
      <div className="p-3">
        <PromptLibrary templates={MANY} defaultValue="review" onUse={setUsed} />
        <ResultBlock value={used} />
      </div>
    </NarrowFrame>
  );
}

export function renderNewPromptsPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case 'PromptLibrary':
      return (
        <div className="p-4 max-sm:p-3">
          <MainPreview />
        </div>
      );
    case 'PromptLibrary/composer':
      return (
        <div className="p-4 max-sm:p-3">
          <ComposerPreview />
        </div>
      );
    case 'PromptLibrary/states':
      return (
        <div className="p-4 max-sm:p-3">
          <StatesPreview />
        </div>
      );
    case 'PromptLibrary/narrow':
      return <NarrowPreview />;
    default:
      return undefined;
  }
}
