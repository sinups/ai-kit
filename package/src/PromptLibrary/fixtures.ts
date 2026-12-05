import type { PromptTemplate } from './prompt-library';

export const PROMPT_TEMPLATES: PromptTemplate[] = [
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
    body: 'Write release notes for {product} {version} for {audience}. Keep the tone {tone}.',
    variables: {
      product: { description: 'Name of the product' },
      version: { description: 'Version number' },
      audience: { description: 'Who reads the notes' },
      tone: { description: 'How it should sound', default: 'friendly' },
    },
  },
  {
    id: 'error',
    title: 'Explain an error',
    category: 'Debug',
    tone: 'red',
    body: 'Explain this error: {error}',
  },
  {
    id: 'standup',
    title: 'Daily standup',
    category: 'Notes',
    body: 'Turn my notes into a standup update.',
  },
];
