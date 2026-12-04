import type { CitedSegment, Source } from './types';

export const OFFSITE_SOURCES: Source[] = [
  {
    id: 'notion',
    title: 'Offsite plan – shortlist and budget',
    site: 'Notion',
    url: 'https://www.notion.so/offsite-plan',
    snippet: 'Twelve people, three nights, a budget of €3,600 for the stay.',
  },
  {
    id: 'slack',
    title: '#team-offsite – who can make which dates',
    site: 'Slack',
    url: 'https://app.slack.com/client/team-offsite',
  },
  {
    id: 'wiki',
    title: 'Alfama – the oldest district of Lisbon',
    site: 'Wikipedia',
    url: 'https://en.wikipedia.org/wiki/Alfama',
    snippet:
      'Alfama is the oldest district of Lisbon, spreading on the slope between the castle and the river.',
  },
  {
    id: 'airbnb',
    title: 'Two linked houses in Alfama, sleeps 12',
    site: 'Airbnb',
    url: 'https://www.airbnb.com/rooms/alfama',
    date: 'May 2026',
  },
  {
    id: 'flights',
    title: 'Direct flights from Berlin and Munich to Lisbon',
    site: 'Google Flights',
    url: 'https://www.google.com/travel/flights',
  },
  {
    id: 'hotel',
    title: 'Hotel Memmo Alfama – group rates',
    site: 'memmohotels.com',
    url: 'https://www.memmohotels.com/alfama',
  },
];

export const OFFSITE_SEGMENTS: CitedSegment[] = [
  {
    text: 'Alfama is the best fit for the 12-person offsite: walkable, quiet in the mornings and inside the budget you set.',
    cite: ['notion', 'wiki'],
  },
  {
    text: ' 14–16 May works for everyone, Jonas joins on day two.',
    cite: ['slack'],
  },
  {
    text: ' Two linked houses come to €2,880 for three nights, about 20% less than the hotel.',
    cite: ['airbnb', 'hotel'],
    paragraph: true,
  },
  {
    text: ' Direct flights from Berlin and Munich land before 10:30, so day one can start after lunch.',
    cite: ['flights'],
  },
  { text: ' Book the houses this week – only one May weekend is still free.' },
];

export const CACHING_SOURCES: Source[] = [
  {
    id: 'tokenwise',
    title: 'Prompt caching, explained: what gets stored and for how long',
    site: 'Tokenwise',
    url: 'https://tokenwise.dev/prompt-caching',
    date: 'Sep 18, 2026',
    snippet:
      'A cached prefix is read instead of recomputed. On prompts over 10,000 tokens this cut time to first token by up to 80% in our tests.',
  },
  {
    id: 'latency',
    title: 'Ordering a prompt for cache hits',
    site: 'Latency Notes',
    url: 'https://latencynotes.io/ordering',
  },
  {
    id: 'inference',
    title: 'Semantic caches in production',
    site: 'Inference Weekly',
    url: 'https://inferenceweekly.com/semantic-cache',
  },
];

export const CACHING_TEXT =
  "The biggest win is prompt caching: the provider reuses the processed start of your prompt, so a long system prompt isn't recomputed on every call [1]. On prompts over 10K tokens that can cut time to first token by up to 80% [1]. It only works while that start stays identical, so put the system prompt, tools and long documents first and anything that changes per request last [2, 1].\n\nFor repeated questions, add a semantic cache in front of the model: close matches get a stored answer in about 40 ms [3], which covered nearly a third of FAQ-style traffic in one production setup [3]. Stream the rest, so people see the first words while the answer is still being written.";
