import type {
  UnitChangelog,
  UnitDocs,
  UnitGuides,
  UnitHeights,
} from "@/app/data/units/types";

const NOTICE_MOTION = [
  "The notice comes in once when it mounts, with the kit appear: 150ms and 2px up in the Default look, 380ms with a soft blur in Modern, on the kit curve",
  "Buttons change their background over 150ms on hover (in the Modern look a raised button deepens its ring shadow instead); pressing a button scales it to 97% for 120ms. In the Modern look the close button also fades its background and color over 150ms; in the Default look it changes at once",
  "With reduced motion the notice appears at once and buttons do not scale; colors still change",
];

const NOTICE_RESPONSIVE = [
  "Text and buttons share one row while the text keeps about 240px (360px in the Modern look); below that the buttons wrap to their own row",
  "When the buttons wrap under the text, the Modern look keeps them at the right edge; the Default look keeps them at the left",
  "A button label that does not fit ends in an ellipsis inside the button and stays whole in its accessible name; only a cut label shows the whole text as a tooltip under the pointer or on focus",
  "On touch screens text buttons grow to 40px and the close button answers in a 40px area",
  "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
];

export const docs: UnitDocs = [
  {
    name: "IdleReturnPrompt",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `import { IdleReturnPrompt } from "@sinups/ai-kit";

export function Example({
  awayMs,
  tokens,
  continueHere,
  startNewChat,
  disablePrompt,
  hidePrompt,
}: {
  awayMs: number;
  tokens: number;
  continueHere: () => void;
  startNewChat: () => Promise<void>;
  disablePrompt: () => void;
  hidePrompt: () => void;
}) {
  return (
    <IdleReturnPrompt
      awayMs={awayMs}
      tokens={tokens}
      onContinue={continueHere}
      onNewChat={startNewChat}
      onDontAskAgain={disablePrompt}
      onDismiss={hidePrompt}
    />
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "Ask a user who comes back to a long conversation whether to continue it or start fresh: `Welcome back, 3h since your last message. This chat already holds 182k tokens. Keep going here or start fresh?`. Your app decides when to show it, for example after an idle period when the conversation is large, and places it above the composer through AgentChat `statusBar`.\n\n" +
          "**Actions.** Continue is always shown; New chat with this message and Stop asking render only when `onNewChat` and `onDontAskAgain` are set. `onDismiss` adds a close button and lets Escape close the prompt while focus is inside it. When a callback returns a promise, its button shows a spinner and stays focused, and the other buttons ignore presses until the promise settles.\n\n" +
          "**Focus.** The prompt does not hide itself. When you unmount it after a choice or a dismiss, move focus to the place the person works next, usually the composer, so it does not fall to the page body.\n\n" +
          "**Text.** `tokens` adds the size of the chat; without it, or when it is zero or not a number, the message leaves the size out. `awayMs` is shown by `formatAwayDuration(ms, units?)`: `45m`, `3h`, `2d`, rounded down, and under a minute (or a bad value) is `1m`; `labels.awayUnits` (`{ minutes, hours, days }`) replaces the suffixes, for example `{ hours: ' ч' }`.\n\n" +
          "**Labels.** `labels.title` (`{duration}` is replaced), `labels.message` (`{tokens}` is replaced), `labels.messageWithoutTokens`, `labels.continue`, `labels.newChat`, `labels.dontAskAgain`, `labels.close` for the close button and `labels.awayUnits` for the suffixes of the duration.\n\n" +
          "**Looks.** In the Default look it is a tinted bar with the text on one line and a filled Continue. In the Modern look it is a card on the surface with a ring shadow: the title 13/20 and the message on its own line, 28px buttons in 13px text like the buttons of the agent cards – Continue (`kind: 'primary'`) filled with the ink, an ordinary button raised on the surface with a ring shadow, the quiet one (`kind: 'muted'`) as muted text – and buttons that wrap under the text stay at the right edge.",
      },
      {
        type: "example",
        title: "Rest, busy and closed",
        previewId: "IdleReturnPrompt/wide",
        code: `<IdleReturnPrompt
  awayMs={3 * 60 * 60 * 1000}
  tokens={182_000}
  onContinue={async () => {
    await saveDraft();
    hidePrompt();
  }}
  onNewChat={startNewChat}
  onDontAskAgain={disablePrompt}
  onDismiss={hidePrompt}
/>`,
      },
      {
        type: "example",
        title: "States: every action, without tokens, waiting",
        previewId: "IdleReturnPrompt/states",
        code: `<IdleReturnPrompt awayMs={threeHours} tokens={182_000} onContinue={continueHere} onNewChat={startNewChat} onDontAskAgain={disablePrompt} />
<IdleReturnPrompt awayMs={twoDays} onContinue={continueHere} onDismiss={hidePrompt} />
<IdleReturnPrompt awayMs={45 * 60 * 1000} tokens={96_000} onContinue={() => wait(2000)} onNewChat={() => wait(2000)} />`,
      },
      {
        type: "example",
        title: "Long title and labels",
        previewId: "IdleReturnPrompt/long",
        code: `<IdleReturnPrompt
  awayMs={12 * 24 * 60 * 60 * 1000}
  tokens={182_000}
  labels={{
    title: "Welcome back, {duration} since your last message in the thread about the ingest pipeline migration to the new staging cluster.",
    newChat: "Start a brand new conversation carrying this drafted message over",
    dontAskAgain: "Never ask me about this again",
  }}
  onContinue={continueHere}
  onNewChat={startNewChat}
  onDontAskAgain={disablePrompt}
/>`,
      },
      {
        type: "example",
        title: "In a 360px column",
        previewId: "IdleReturnPrompt/narrow",
        code: `<div style={{ width: 360 }}>
  <IdleReturnPrompt awayMs={3 * 60 * 60 * 1000} tokens={182_000} onContinue={continueHere} onNewChat={startNewChat} />
  <IdleReturnPrompt awayMs={45 * 60 * 1000} onContinue={continueHere} onDismiss={hidePrompt} />
</div>`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  IdleReturnPrompt: {
    whenToUse: [
      "A person comes back to a long conversation after a pause and may be better off starting fresh",
      "Nudging toward a new chat when the conversation already holds many tokens",
    ],
    whenNotToUse: [
      "A failed turn – use `ErrorMessage`",
      "A decision that must block the screen – use `ConfirmDialog`",
      "Spending above a limit – use `SpendThresholdNotice`",
      "A summary of what agents did while the person was away, with a row per task and its status – the kit has no such component yet; list the work with `TaskList` instead",
    ],
    keyboard: [
      {
        keys: ["Tab"],
        action:
          "Moves through Continue, New chat, Stop asking and the close button",
      },
      { keys: ["Enter", "Space"], action: "Activates the focused button" },
      {
        keys: ["Escape"],
        action:
          "Closes the prompt through `onDismiss` while focus is inside it",
      },
    ],
    accessibility: [
      'A hidden `role="status"` region repeats the text without the buttons, so their labels are not read as part of the message',
      "A busy button keeps focus and reports `aria-busy`; all buttons report `aria-disabled` until the promise settles",
      "A label cut by an ellipsis stays whole in the accessible name and shows as a `title` tooltip; a label that fits gets no `title`",
      "The text is copied into a polite live region after the prompt mounts, so screen readers announce it when it appears",
      "The message text meets 4.5:1 in both looks and both color schemes",
      "The close button is an icon button named by `labels.close` (`Dismiss` by default)",
    ],
    motion: NOTICE_MOTION,
    responsive: NOTICE_RESPONSIVE,
    notesForAi: [
      "Your app decides when to show it – the component has no timer; pass `awayMs` in milliseconds and `tokens` as a number",
      "Continue is always shown; New chat and Stop asking render only when `onNewChat` and `onDontAskAgain` are set",
      "Return the real promise of the work (saving the draft, creating the chat) from `onContinue` or `onNewChat` so the button shows it is busy; do not fake it with a timer",
      "Pass `onDismiss` to let the person close the prompt without choosing; unmount it in that callback",
      "After unmounting the prompt, move focus to the composer or the control the person uses next; the component cannot do it for you",
      "Place it above the composer through the `statusBar` prop of `AgentChat`",
      "In a product that is not in English translate `labels.title`, `labels.message` and the button labels, and set `labels.awayUnits` so `{duration}` reads `3 ч` instead of `3h`",
    ],
  },
  SpendThresholdNotice: {
    keyboard: [
      {
        keys: ["Tab"],
        action: "Moves through the action buttons and the close button",
      },
      { keys: ["Enter", "Space"], action: "Activates the focused button" },
      {
        keys: ["Escape"],
        action:
          "Closes the notice through `onDismiss` while focus is inside it",
      },
    ],
    accessibility: [
      'A hidden `role="status"` region repeats the text after mount and is announced politely; the buttons sit outside it',
      "The close button is an icon button named by `labels.close` (`Dismiss` by default)",
      "Amounts are formatted text, not color",
    ],
    motion: NOTICE_MOTION,
    responsive: NOTICE_RESPONSIVE,
  },
  ToolUnavailableNotice: {
    keyboard: [
      { keys: ["Tab"], action: "Moves to the retry and close buttons" },
      { keys: ["Enter", "Space"], action: "Activates the focused button" },
      {
        keys: ["Escape"],
        action:
          "Closes the notice through `onDismiss` while focus is inside it",
      },
    ],
    accessibility: [
      'A hidden `role="status"` region repeats the text after mount and is announced politely; the buttons sit outside it',
      "The title names the server in text (`{server} is unavailable.`), so the problem is not carried by color; the Modern look also colors the title with the danger color",
      "The close button is named by `labels.close`",
    ],
    motion: NOTICE_MOTION,
    responsive: NOTICE_RESPONSIVE,
  },
};

const SHARED_CHANGES =
  "In the Modern look the notice is a card on the surface with a ring shadow and the tool radius, the title is 13/20 with the message on its own line, buttons are 28px with the control radius, and the main button is raised on the surface instead of filled. In both looks: the message and the quiet button meet 4.5:1 (the message was 3.1:1 in light and 2.8:1 in dark); a long button label ends in an ellipsis instead of spilling onto the next button; text buttons are 40px and the close button answers in a 40px area on touch screens; in the Modern look the notice comes in with the kit appear and stands still with reduced motion; the press and the color changes use the kit curve, and the press takes 120ms instead of 150ms; Escape closes it when there is a close button; the text is announced through a live region filled after mount, without the buttons; two buttons with the same label no longer share a key; the close icon uses the muted text color at full strength (3:1 or more) and the kit icon stroke; a button gets a `title` only when its label is cut. In the Modern look the buttons stay at the right edge when they wrap";

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "NoticeBar",
      description:
        "Modern: notice buttons follow the agent cards and InvalidSettingsNotice – 13px text, the primary button (Continue, View usage) filled with the ink instead of raised, an ordinary button (New chat with this message, Set a limit, Try again) raised on the surface with a ring shadow, the muted one stays text. New tokens `--ae-notice-bar-action-font-size` and `--ae-notice-bar-secondary-bg`, `-secondary-hover-bg`, `-secondary-shadow`, `-secondary-hover-shadow`. Applies to IdleReturnPrompt, SpendThresholdNotice and ToolUnavailableNotice. Default unchanged",
    },
    {
      name: "IdleReturnPrompt",
      description: `${SHARED_CHANGES}. New \`onDismiss\` adds a close button and \`labels.close\` names it; a promise returned from \`onContinue\`, \`onNewChat\` or \`onDontAskAgain\` keeps its button busy. \`tokens={0}\` or a value that is not a number leaves the size out of the message, and \`formatAwayDuration\` returns \`1m\` for a value that is not a number instead of \`NaNm\`. New \`labels.awayUnits\` translates the suffixes of the duration; a promise action pressed twice before the next render runs once`,
    },
    { name: "SpendThresholdNotice", description: SHARED_CHANGES },
    {
      name: "ToolUnavailableNotice",
      description: `${SHARED_CHANGES}. In the Modern look the title is in the danger color, so the notice reads as a failure`,
    },
  ],
  components: [],
};

export const heights: UnitHeights = {
  IdleReturnPrompt: "clamp(240px, calc(420px - 30vw), 300px)",
  "IdleReturnPrompt/wide": "clamp(240px, calc(420px - 30vw), 300px)",
  "IdleReturnPrompt/states": "clamp(400px, calc(900px - 60vw), 640px)",
  "IdleReturnPrompt/long": "clamp(460px, calc(980px - 60vw), 680px)",
  "IdleReturnPrompt/narrow": "460px",
};
