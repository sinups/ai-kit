import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from '@/app/data/units/types';

export const docs: UnitDocs = [
  {
    name: 'DecisionInbox',
    blocks: [
      {
        type: 'code',
        title: 'Code',
        content: `import { DecisionInbox, type DecisionInboxItem } from "@sinups/ai-kit";

const decisions: DecisionInboxItem[] = [
  {
    id: "rollout",
    title: "Roll out the new onboarding to everyone?",
    detail: "Test won with +8% activation · 2 weeks of data",
    primary: "Roll out",
    secondary: "Keep testing",
  },
  {
    id: "renewal",
    title: "Renew Figma for the design team?",
    detail: "12 seats · $1,800 per year · renews in 5 days",
    primary: "Renew",
    secondary: "Change seats",
  },
];

export function Inbox({ agent }: { agent: Agent }) {
  return (
    <DecisionInbox
      items={decisions}
      onDecide={(id, answer) => agent.answer(id, answer)}
    />
  );
}`,
      },
      {
        type: 'usage',
        title: 'Usage',
        content:
          'Decisions that wait on a person, in one card. Each item is a question (`title`), one line of evidence (`detail`) and two answers: `primary` is the filled button, `secondary` the quiet one. The heading counts what is still open – `2 need your input` – and turns into `All caught up` once nothing is left. An answer turns the buttons into a confirmation with the chosen answer; after `confirmDuration` (1200ms) the decision folds away and the first folded one opens. `collapsed` starts a decision as one muted line that opens on click, so a long inbox shows the next few questions without the noise of their buttons. `onDecide(id, answer, item)` gets the answer; return a promise and the pressed button waits, a rejection gives the buttons back with a line under them. Leave `answer` out and the inbox remembers answers itself; set it to `null` and the decision stays open until your data sets `primary` or `secondary`. Decisions that arrive already answered are not shown. `keepAnswered` keeps answered decisions in place with their confirmation, for hosts where the inbox is also the record.',
      },
      {
        type: 'example',
        title: 'Folded decisions',
        previewId: 'DecisionInbox/folded',
        code: `<DecisionInbox
  items={[
    rollout,
    renewal,
    { ...refund, collapsed: true },
    { ...merge, collapsed: true },
  ]}
/>`,
      },
      {
        type: 'example',
        title: 'Answers saved on the server',
        previewId: 'DecisionInbox/server',
        code: `<DecisionInbox
  items={decisions}
  onDecide={async (id, answer) => {
    await api.answer(id, answer);
    setDecisions((all) => all.map((d) => (d.id === id ? { ...d, answer } : d)));
  }}
/>`,
      },
      {
        type: 'example',
        title: 'Keep answered decisions',
        previewId: 'DecisionInbox/keep',
        code: `<DecisionInbox items={decisions} keepAnswered />`,
      },
      {
        type: 'example',
        title: 'All caught up',
        previewId: 'DecisionInbox/empty',
        code: `<DecisionInbox items={[]} />`,
      },
      {
        type: 'example',
        title: 'Loading',
        previewId: 'DecisionInbox/loading',
        code: `<DecisionInbox loading />`,
      },
      {
        type: 'example',
        title: 'Could not load',
        previewId: 'DecisionInbox/error',
        code: `<DecisionInbox error="Could not load the decisions" onRetry={reload} />`,
      },
      {
        type: 'example',
        title: 'Long questions and answers',
        previewId: 'DecisionInbox/long',
        code: `<DecisionInbox items={longDecisions} />`,
      },
      {
        type: 'example',
        title: 'Narrow',
        previewId: 'DecisionInbox/narrow',
        code: `<DecisionInbox items={decisions} />`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  DecisionInbox: {
    whenToUse: [
      'An agent or a dashboard needs a quick yes or no from a person before it goes on: roll out, renew, merge, refund',
      'Several such questions pile up and the person clears them one by one, each with one click',
      'A side panel or a home screen block with what waits on the person right now',
    ],
    whenNotToUse: [
      'A question with more than two options, free text or notes – use `QuestionPrompt` or `QuestionTool`',
      'Permission for a tool call with its arguments – use `ToolApprovalCard`, several requests of one run – `ApprovalQueue`',
      'A decision that needs a form or a longer explanation – use `ElicitationForm`, or link to a page',
      'Findings a person reviews one by one – use `ReviewQueue`',
      'A notice with nothing to answer – use a toast from `@mantine/notifications` or an activity list',
    ],
    keyboard: [
      {
        keys: ['Tab'],
        action: 'Through the answers of the open decisions and the folded ones, in reading order',
      },
      {
        keys: ['Enter', 'Space'],
        action:
          'Pick an answer; on a folded decision open it and move the focus to its first answer',
      },
    ],
    accessibility: [
      'The card is a region named by its heading, so screen readers hear `2 need your input` when they reach it',
      'Every answer is announced politely: the answer, the question and how many decisions are left',
      'After an answer the focus moves to the confirmation, which reads `Answered: Roll out`; when the decision folds away the focus moves to the first answer of the next open decision, or to the `All caught up` line, so it never drops to the page',
      'A folded decision is a button that opens the decision in place and moves the focus to its first answer; closed and folded-away parts are `inert` and hidden from screen readers',
      'A rejected answer shows a line under the buttons with `role="alert"`, and the buttons are described by it',
      'Status is a word next to its mark: the triangle and the check are decorative',
      'A load error is the kit `ErrorMessage` row with `role="alert"` and Retry',
      'In forced colors the card and the confirmation keep a visible border',
    ],
    motion: [
      'The confirmation appears in place of the buttons in 260ms, rising 3px',
      "A decision folds away with the kit's unfold: its height closes in 420ms while it fades in 240ms; a folded decision opens the same way",
      'The mark in the heading pops in 220ms when it switches between waiting and all caught up',
      'The `All caught up` line appears 240ms after the last decision starts to fold, so only one thing moves at a time',
      'With `prefers-reduced-motion` nothing folds, pops or rises; the confirmation still shows for `confirmDuration` before the decision leaves',
    ],
    responsive: [
      'Works from 280px; Modern stops at 440px like a card, Default fills its container',
      'At 340px of container and below the padding at the sides gets tighter',
      'Long answers wrap the buttons to a second line instead of leaving the card; a long question wraps when open and ends with an ellipsis when folded, with the full text in the tooltip',
      'On touch the answers, the confirmation and the folded lines are at least 40px tall',
    ],
    notesForAi: [
      "Add a decision with `answer: null` the moment the agent needs a person, and set `answer` to `primary` or `secondary` when your backend confirms it; return that request's promise from `onDecide` so the button waits – never fake the wait with a timer",
      'Write `title` as the question itself, ending with a question mark, and `detail` as one line of evidence with `·` between facts: `12 seats · $1,800 per year · renews in 5 days`',
      'Answers are short verbs: `primary` is what the agent proposes (`Roll out`, `Renew`), `secondary` the safe alternative (`Keep testing`, `Change seats`)',
      'Mark everything after the first two or three decisions `collapsed: true`: they show as one line each and open one by one as earlier decisions fold away',
      'Do not remove answered items yourself: the inbox folds them away after the confirmation. Pass `keepAnswered` when the inbox is also the record of what was decided',
      'For more than two options, free text or a tool call with arguments use `QuestionPrompt`, `ElicitationForm` or `ApprovalQueue` instead',
      'Translate with `labels`: `pending(count)`, `clear`, `empty`, `failed`, `loading`, `answerFailed`, `answered`, `announce(answer, title, left)`',
      'Modern geometry is `--ae-decision-inbox-*`: `max-width`, `head-height`, `inset`, `item-padding-top` and `-bottom`, `detail-font-size`, `actions-offset`, `actions-gap`',
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: 'DecisionInbox',
      description:
        'New: decisions that wait on a person in one card – a question, one line of evidence and two quick answers each; an answer confirms in place and folds away, folded decisions open one by one',
    },
  ],
  components: ['DecisionInbox'],
};

export const heights: UnitHeights = {
  'decision-inbox': '495px',
  'DecisionInbox/folded': '595px',
  'DecisionInbox/server': '495px',
  'DecisionInbox/keep': '495px',
  'DecisionInbox/empty': '230px',
  'DecisionInbox/loading': '395px',
  'DecisionInbox/error': '280px',
  'DecisionInbox/long': '770px',
  'DecisionInbox/narrow': '595px',
};
