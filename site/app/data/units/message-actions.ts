import type {
  UnitChangelog,
  UnitDocs,
  UnitGuides,
  UnitHeights,
} from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: "MessageActions",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `import { IconVolume } from "@tabler/icons-react";
import {
  MessageActionButton,
  MessageActions,
  MessageList,
  type ChatMessage,
  type ChatStatus,
  type FeedbackDetails,
  type MessageFeedbackValue,
  type MessageListActions,
} from "@sinups/ai-kit";

declare function speak(text: string): void;

type ChatApi = {
  resend: (messageId: string, text: string) => Promise<void>;
  regenerate: (messageId: string) => Promise<void>;
  branch: (messageId: string) => Promise<void>;
  sendFeedback: (
    messageId: string,
    value: MessageFeedbackValue,
    details?: FeedbackDetails
  ) => Promise<void>;
};

export function Chat({
  messages,
  status,
  api,
  openRewind,
}: {
  messages: ChatMessage[];
  status: ChatStatus;
  api: ChatApi;
  openRewind: (messageId: string) => void;
}) {
  const messageActions: MessageListActions = {
    onEdit: api.resend,
    onRetry: api.regenerate,
    onRewind: openRewind,
    onBranch: api.branch,
    onFeedback: api.sendFeedback,
  };
  return <MessageList messages={messages} status={status} messageActions={messageActions} />;
}

export function AnswerActions({ text, api }: { text: string; api: ChatApi }) {
  return (
    <MessageActions
      messageRole="assistant"
      text={text}
      visibility="always"
      onRetry={() => api.regenerate("a1")}
      onFeedback={(value, details) => api.sendFeedback("a1", value, details)}
      feedbackReasons={[
        { value: "inaccurate", label: "Not accurate" },
        { value: "too-long", label: "Too long" },
        { value: "ignored", label: "Didn't follow instructions" },
        { value: "other", label: "Other" },
      ]}
      actions={
        <MessageActionButton
          label="Read aloud"
          icon={<IconVolume size={16} stroke={1.5} />}
          solidIcon={<IconVolume size={14} stroke={2.25} />}
          onClick={() => speak(text)}
        />
      }
    />
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "Add a toolbar under chat messages: copy for every message, edit and rewind for user messages, retry, branch and thumbs up or down for assistant messages. Pass `messageActions` to `MessageList` to get it on every message: edit swaps the message for `EditMessageComposer`, and actions are off while the turn is streaming. A thumbs down unfolds a feedback row under the bar, inside the message: reasons as quiet buttons, Send on the same line, a text field only for Other. From two `versions` a `‹ 2 / 3 ›` switcher unfolds next to Retry. A promise returned from Retry, Rewind or Branch keeps its button busy, and a rejection shows its message as one line under the bar. With `visibility=\"hover\"` (default) the toolbar lights up on hover and focus of the toolbar or of an ancestor with `data-message-actions-host`; touch devices always see it. `defaultFeedbackOpen` starts with the thumbs down picked and the row open, and `defaultFeedbackReason` picks a reason in it, for a demo or a restored draft: nothing is reported until Send or close. `actions` adds your buttons after the built-in ones, for example Read aloud, and `MessageActionButton` (`label`, `icon`, `solidIcon`, `onClick`, `active`, `expanded`, `controls`, `loading`, `busy`, `disabled`) gives them the same size, tooltip and `aria-pressed`; the Modern look draws the toolbar with solid 14px glyphs (filled copy, thumbs and pencil, heavier arrows), and `solidIcon` is the glyph of your button there; in `MessageList` pass them through `messageActions.actions(messageId, role)`.",
      },
      {
        type: "example",
        title: "Answer card rated down, solid icons in Modern",
        previewId: "MessageActions/answer-card",
        code: `const [rating, setRating] = useState<MessageFeedbackValue | null>("down");
const [speaking, setSpeaking] = useState(false);
const toggleSpeech = () => {
  if (speaking) {
    speechSynthesis.cancel();
    setSpeaking(false);
    return;
  }
  const utterance = new SpeechSynthesisUtterance(answer);
  utterance.onend = () => setSpeaking(false);
  speechSynthesis.speak(utterance);
  setSpeaking(true);
};

<Paper withBorder radius="lg" p="sm" data-message-actions-host>
  <UserMessage message={question} />
  <Group gap={6} mt="sm" wrap="nowrap">
    <ColorSwatch color="var(--mantine-color-orange-6)" size={8} radius="xs" withShadow={false} />
    <Text size="xs" c="dimmed">Sonnet 5.5</Text>
  </Group>
  <Text size="sm" mt={4}>{answer}</Text>
  <Divider my="xs" mx="calc(var(--mantine-spacing-sm) * -1)" />
  <MessageActions
    messageRole="assistant"
    text={answer}
    visibility="always"
    onRetry={retry}
    feedback={rating}
    onFeedback={async (value, details) => {
      await sendFeedback(value, details);
      setRating(value);
    }}
    feedbackReasons={[
      { value: "inaccurate", label: "Not accurate" },
      { value: "too-long", label: "Too long" },
      { value: "ignored", label: "Didn't follow instructions" },
      { value: "other", label: "Other" },
    ]}
    actions={
      <MessageActionButton
        label={speaking ? "Stop reading" : "Read aloud"}
        active={speaking}
        icon={<IconVolume size={16} stroke={1.5} />}
        solidIcon={<IconVolume size={14} stroke={2.25} />}
        onClick={toggleSpeech}
      />
    }
  />
</Paper>`,
      },
      {
        type: "example",
        title: "Toolbar",
        previewId: "MessageActions/toolbar",
        code: `<>
  <MessageActions messageRole="user" align="end" text={text} timestamp="10:42 AM" onEdit={edit} onRewind={rewind} />
  <MessageActions
    messageRole="assistant"
    text={answer}
    versions={versions}
    version={version}
    onVersionChange={setVersion}
    onRetry={retry}
    onBranch={branch}
    onFeedback={sendFeedback}
  />
</>`,
      },
      {
        type: "example",
        title: "States",
        previewId: "MessageActions/states",
        code: `<>
  <MessageActions messageRole="assistant" text={answer} onRetry={retry} onFeedback={rate} />
  <MessageActions
    messageRole="assistant"
    text={answer}
    feedback="up"
    versions={3}
    version={1}
    onRetry={retry}
    onFeedback={rate}
    actions={<MessageActionButton label="Pin" icon={<IconPin size={16} />} onClick={pin} />}
  />
  <MessageActions messageRole="assistant" text={answer} onRetry={() => regenerate()} onFeedback={rate} />
  <MessageActions messageRole="assistant" text={answer} disabled onRetry={retry} onFeedback={rate} />
</>`,
      },
      {
        type: "example",
        title: "Feedback row",
        previewId: "MessageActions/feedback",
        code: `<MessageActions
  messageRole="assistant"
  text={answer}
  onFeedback={(value, details) => api.sendFeedback(messageId, value, details)}
/>`,
      },
      {
        type: "example",
        title: "Errors",
        previewId: "MessageActions/errors",
        code: `<MessageActions
  messageRole="assistant"
  text={answer}
  onRetry={() => regenerate()}
  onBranch={() => branchFrom(messageId)}
  onFeedback={(value, details) => api.sendFeedback(messageId, value, details)}
/>`,
      },
      {
        type: "example",
        title: "Long and narrow",
        previewId: "MessageActions/long",
        code: `<div style={{ width: 360 }}>
  <MessageActions messageRole="user" align="end" text={text} timestamp="Yesterday at 10:42 AM, edited" onEdit={edit} onRewind={rewind} />
  <MessageActions
    messageRole="assistant"
    text={answer}
    versions={12}
    version={11}
    onRetry={retry}
    onBranch={branch}
    onFeedback={rate}
    feedbackReasons={[
      { value: "ignored", label: "Ignored the instructions I gave in the system prompt" },
      { value: "outdated", label: "Used an outdated API" },
      { value: "other", label: "Other" },
    ]}
  />
</div>`,
      },
      {
        type: "example",
        title: "Empty",
        previewId: "MessageActions/empty",
        code: `<>
  <MessageActions messageRole="assistant" />
  <MessageActions messageRole="assistant" text={answer} />
</>`,
      },
      {
        type: "example",
        title: "In MessageList",
        previewId: "MessageActions/message-list",
        code: `<>
  <MessageList messages={messages} status="ready" messageActions={actions} commands={commands} />
  <RewindDialog opened={rewindTarget !== null} onClose={closeRewind} messages={messages} defaultMessageId={rewindTarget} onRewind={rewind} />
</>`,
      },
      {
        type: "example",
        title: "Narrow widget",
        previewId: "MessageActions/message-list-narrow",
        code: `<div style={{ width: 360, height: 520 }}>
  <MessageList messages={messages} status="ready" messageActions={actions} commands={commands} />
</div>`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  MessageActions: {
    whenToUse: [
      "Copy, edit, retry, rewind, branch and rating under chat messages",
      "Switching between regenerated versions of an answer",
      "A custom message renderer that needs the same toolbar",
    ],
    whenNotToUse: [
      "Actions on a tool call – use the tool's own controls or `ToolApprovalFooter`",
      "Inside `MessageList` – pass `messageActions` instead of rendering it yourself",
      "One extra button in the bar – use `MessageActionButton` through `actions`",
      "A rating outside a message, such as a survey or a review score – use Mantine `Rating` or a form",
    ],
    keyboard: [
      { keys: ["Tab"], action: "Moves into the toolbar and out of it; the toolbar is one stop that returns to the last focused action" },
      { keys: ["←", "→"], action: "Moves the focus to the previous or next action, wrapping around" },
      { keys: ["Home", "End"], action: "Moves the focus to the first or last action" },
      { keys: ["Enter", "Space"], action: "Activates the focused action; on a reason, picks it" },
      { keys: ["Enter"], action: "In the Other field: sends the feedback" },
      { keys: ["Escape"], action: "In the feedback row: folds it away, keeps the plain thumbs down and gives the focus back to Bad response" },
    ],
    accessibility: [
      "A `role=\"toolbar\"` named by `labels.toolbar`; every icon button has an `aria-label` and a tooltip that also shows on keyboard focus",
      "Thumbs up and down carry `aria-pressed`; in Default the picked one switches to a filled icon, in Modern every icon is solid and the picked one stands on a filled square with an edge, so the rating is not only a color",
      "Bad response carries `aria-expanded` and `aria-controls`; the feedback row is a `role=\"group\"` named by its question, and while folded it is `inert` and hidden",
      "The focus stays on Send while the feedback is sent and goes back to Bad response when the row folds away",
      "A polite live region announces Copied, Marked as bad response, Regenerating, the version, every thanks and every error",
      "Retry keeps its arrow turning with `aria-busy`; Rewind and Branch show a loader; while one runs the others are off",
      "Error lines and the Thanks! label reach 4.5:1 in light and dark",
    ],
    motion: [
      "With `visibility=\"hover\"` the toolbar sits at 60% opacity and fades to full over 240ms on hover or focus",
      "Buttons change their background in 150ms, as every kit control does, and their icon shrinks to 90% in 160ms while pressed",
      "The copy icon blurs into a check in 200–300ms; in the Modern look the check is green",
      "Retry turns its arrow once per press in 640ms and keeps turning, 900ms a turn, while the new answer is written",
      "A vote pops the thumb in 420ms; a rating that was already there does not move",
      "The version switcher unfolds sideways in 420ms and fades in over 320ms; a new number fades in over 300ms",
      "The feedback row unfolds downward in 420ms and fades in over 320ms; the Other field unfolds in 360ms and folds away after thanks",
      "Everything runs on the kit curve; with reduced motion nothing moves or turns, colors still change",
    ],
    responsive: [
      "The buttons wrap to a second row when the message is too narrow, for example five actions with the version switcher at 360px",
      "Reasons wrap; Send stays on their line while it fits and takes its own row below 20rem",
      "`align=\"end\"` puts the toolbar under a right-aligned user bubble",
      "On touch screens the toolbar is always fully visible, icon buttons are 38px, reasons, Send and the Other field 40px, and the close button answers in a 40px area",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Each action renders only when its callback is set; `onEdit`, `onRewind` show for user messages, `onRetry`, `onBranch`, `onFeedback` for answers",
      "Return a promise from `onRetry`, `onRewind` or `onBranch` that settles when the work is done: the button stays busy until then, and a rejection shows its message under the bar",
      "`onFeedback(\"up\")` is called at once; a thumbs down opens the row and calls `onFeedback(\"down\", { reasons, comment })` on Send, or `onFeedback(\"down\")` once when the row is closed without sending",
      "Pass `feedback` to control the rating of the shown version; uncontrolled, each version keeps its own rating and a new version starts without one",
      "Pass `versions` and, if you keep it, `version` with `onVersionChange`; the switcher shows from two versions on, also without `onRetry`. `versions` is rounded down and `version` is kept between 0 and the newest, so a stale index never shows `0 / 3`",
      "With `visibility=\"hover\"` put `data-message-actions-host` on the message element so hovering the message lights the toolbar",
      "`defaultFeedbackOpen` and `defaultFeedbackReason` only set the first render and only for an answer with `onFeedback`; closing that row still sends a plain `onFeedback(\"down\")`, so do not use them to show a past rating – pass `feedback` for that",
      "Give every host button in `actions` both `icon` (16px outline, stroke 1.5) and `solidIcon` (14px, filled or stroke 2.25), so it matches the built-in actions in Modern; without `solidIcon` the outline icon shows in both looks",
      "To show a rating that was given earlier (thumbs down picked, row closed) pass `feedback=\"down\"` and update it from `onFeedback`; `defaultFeedbackOpen` is only for a demo or a restored draft with the row open",
      "There is no built-in Read aloud or model label: add Read aloud as a `MessageActionButton` in `actions` (with `active` while it speaks) and render the model name above the answer yourself",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "MessageActions",
      description:
        "Docs: the Read aloud snippet resets its button when speech ends on its own",
    },
    {
      name: "MessageActions",
      description:
        "Docs only: the answer of the main example is at full strength, as in affectUI, not muted gray; the top code gives Read aloud a `solidIcon`, and the answer card example declares its `rating` and `speaking` state",
    },
    {
      name: "MessageActionButton",
      description:
        "New optional prop `solidIcon`: the glyph drawn instead of `icon` where the look uses solid icons. Modern now draws every built-in action solid at 14px – filled copy, thumbs and pencil, retry, rewind and branch at stroke 2.25 – like affectUI; the copy-to-check fade stays. Tokens `--ae-message-action-button-line-display` and `--ae-message-action-button-solid-display`. Default is unchanged. Docs: the main example shows an answer rated down with the row closed (`feedback=\"down\"`) and the answer text in muted gray",
    },
    {
      name: "MessageActions",
      description:
        "Fix: `defaultFeedbackReason` is used only together with `defaultFeedbackOpen` and only when it names one of the reasons; an unknown value is no longer sent with Send",
    },
    {
      name: "MessageActions",
      description:
        "New optional `defaultFeedbackOpen` and `defaultFeedbackReason` start an answer with the thumbs down picked, the feedback row open and a reason picked, without calling `onFeedback` and without scrolling the page; nothing changes when they are not set. In both looks: a vote now really pops the thumb (the rule never matched); a rejected Retry, Rewind or Branch shows its message under the bar and is announced; Send is as tall as the reasons (28px, was 20px) with 10px padding, keeps the focus while it sends (a small spinner next to its label instead of a disabled loader) and gives it back to Bad response after thanks; the Other field folds away after thanks; Thanks! and error lines reach 4.5:1 (Thanks! was 2.1:1 in light); on touch screens reasons and Send are 40px and the close button answers in a 40px area; tooltips also show on keyboard focus; arrow keys, Home and End move between actions; Bad response points at the row with `aria-controls` and the row is a named group; Copied, Marked as bad response, Regenerating and errors are announced, and a second thanks is announced again; uncontrolled ratings are kept per version, so a new version starts without a vote; the version switcher shows without `onRetry`. Modern look: 28px buttons with a 6px radius and 45% icons, a 3% hover and a 6% pressed fill with a hairline ring, no tooltip arrow, a green copy check, 20px version arrows with 16px chevrons and a faint slash, a full-width feedback row with 8px side padding, a 24px close button, hairline reasons with a 6% picked fill, 13px Send and an 8% Thanks!. New `labels.markedBad` and `labels.regenerating`. A fractional `versions` is rounded down and a `version` below 0 or past the newest is kept in range",
    },
    {
      name: "MessageActionButton",
      description:
        "New `controls` prop for `aria-controls`; the tooltip shows on keyboard focus; component tokens `--ae-message-action-button-*` for size, radius, rest color, hover and pressed fill, pressed ring and the tooltip arrow",
    },
  ],
  components: [],
};

export const heights: UnitHeights = {
  "message-actions": "540px",
  "MessageActions/answer-card": "540px",
  "MessageActions/toolbar": "540px",
  "MessageActions/states": "clamp(700px, calc(1000px - 25vw), 820px)",
  "MessageActions/feedback": "520px",
  "MessageActions/errors": "clamp(640px, calc(900px - 40vw), 780px)",
  "MessageActions/long": "480px",
  "MessageActions/empty": "300px",
};
