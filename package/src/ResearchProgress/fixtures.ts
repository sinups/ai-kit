import type { ResearchSection, ResearchSource } from './research-progress';

export const RESEARCH_AGENT = { name: 'research-agent', displayName: 'Research agent' };

export const RESEARCH_MODEL = { id: 'opus', name: 'Claude Opus', version: '5.5' };

export const RESEARCH_SOURCES: ResearchSource[] = [
  {
    id: 'stripe',
    title: 'Billing for AI products',
    url: 'https://stripe.com/blog/ai-billing',
    status: 'read',
    quote:
      'Most AI companies we work with now combine a platform fee with usage – credits that roll over keep customers from rationing the product.',
    highlight: 'a platform fee with usage',
  },
  { id: 'github', title: 'Premium requests in Copilot', domain: 'github.blog', status: 'read' },
  { id: 'figma', title: 'AI credits on every plan', domain: 'figma.com', status: 'read' },
  { id: 'vercel', title: 'v0 moves to credits', domain: 'vercel.com', status: 'read' },
  { id: 'salesforce', title: 'Agentforce pricing', domain: 'salesforce.com', status: 'reading' },
  { id: 'hubspot', title: 'Breeze agents and credits', domain: 'hubspot.com', status: 'queued' },
  { id: 'notion', title: 'Notion AI in Business', domain: 'notion.com', status: 'queued' },
  { id: 'medium', title: '10 pricing hacks for AI', domain: 'medium.com', status: 'skipped' },
];

export const RESEARCH_SECTIONS: ResearchSection[] = [
  {
    id: 'models',
    title: 'Pricing models in use',
    status: 'done',
    summary: 'Seats give way to included credits plus usage',
    words: 580,
    cites: ['stripe', 'github', 'figma', 'vercel'],
  },
  {
    id: 'platforms',
    title: 'What the big platforms charge',
    status: 'writing',
    words: 0,
    cites: ['github'],
  },
  { id: 'outcome', title: 'Paying per outcome', status: 'queued' },
  { id: 'costs', title: 'Model costs and margins', status: 'queued', cites: ['stripe'] },
  { id: 'recommend', title: 'What to recommend', status: 'queued' },
];
