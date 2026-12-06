import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: "ToolApprovalCard",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `import { ToolApprovalCard } from "@sinups/ai-kit";

export function Example() {
  return (
    <ToolApprovalCard
      tool={{ name: "Find jobs" }}
      server={{ name: "Jobs board", icon: <BriefcaseIcon /> }}
      params={call.input}
      schema={tool.inputSchema}
      onDecline={() => answer("declined")}
      onAllowOnce={() => answer("once")}
      onAlwaysAllow={() => answer("always")}
    />
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "Ask before a call starts, in one card: a sentence names the tool and the server it comes from, the arguments sit under it, and the answers carry their keyboard shortcuts. `Allow once` is the main button; `Always allow` appears only with `onAlwaysAllow`. `params` takes the raw input of the call: nested objects unfold into `Params limit`-style lines, `schema` gives them the order and the titles of the tool, and a string is quoted only when it would read as a number or a flag. Pass ready lines (`{ path, label, value }`) when the host formats them itself. Arguments taller than 360px scroll inside the card. `defaultExpanded={false}` folds the card to the sentence and the buttons, `children` adds anything under the arguments (the rule that caused the prompt, a warning), and `risk` puts a `low`, `medium` or `high` badge in the header. `title` replaces the sentence with a heading of the host (a string also names the card), `meta` adds a muted line above it, `subtitle` a muted line under it, and `description` puts text or any node (for example an avatar stack of recipients) above the arguments. `alwaysAllowControl=\"checkbox\"` offers `Always allow` as a checkbox (`labels.alwaysAllowCheckbox`) next to Decline and the main button instead of a third button: with the box ticked the main button and Mod+Enter call `onAlwaysAllow`; Decline then has no background. In a chat give the card a width of its own, about 420px, under the assistant's message. An answer callback may return a promise: the pressed button shows a spinner until it settles, and a rejection gives the buttons back. `decision` marks the answer when the host owns it. After the answer the Modern look folds the card into one line with the outcome and the Default look keeps the whole card with the chosen button marked; `resolved=\"row\"` or `resolved=\"card\"` picks one for both looks. Every word is in `labels`, including the sentence, the outcomes and the risk names. Use `ToolApprovalFooter` where the call already has a card of its own and only the answer is missing.",
      },
      {
        type: "example",
        title: "Request with arguments",
        previewId: "ToolApprovalCard/basic",
        code: `<ToolApprovalCard
  tool={{ name: "Find jobs" }}
  server={{ name: "Jobs board", icon: <IconBriefcase size={14} /> }}
  params={{ action: "smart_search", org_uid: "1106955086989844481", params: { limit: 10, mode: "best_match" } }}
  onDecline={decline}
  onAllowOnce={allowOnce}
  onAlwaysAllow={alwaysAllow}
/>`,
      },
      {
        type: "example",
        title: "Folded, and a tool without arguments",
        previewId: "ToolApprovalCard/folded",
        code: `<>
  <ToolApprovalCard
    tool={{ name: "Find jobs" }}
    server={{ name: "Jobs board", icon: <IconBriefcase size={14} /> }}
    params={input}
    defaultExpanded={false}
    shortcuts={false}
    onDecline={decline}
    onAllowOnce={allowOnce}
    onAlwaysAllow={alwaysAllow}
  />
  <ToolApprovalCard tool={{ name: "Read the clock" }} shortcuts={false} onDecline={decline} onAllowOnce={allowOnce} />
</>`,
      },
      {
        type: "example",
        title: "Answered",
        previewId: "ToolApprovalCard/answered",
        code: `<>
  <ToolApprovalCard {...call} decision="once" onDecline={decline} onAllowOnce={allowOnce} />
  <ToolApprovalCard {...call} decision="declined" onDecline={decline} onAllowOnce={allowOnce} />
  <ToolApprovalCard
    {...call}
    decision="always"
    resolved="card"
    onDecline={decline}
    onAllowOnce={allowOnce}
    onAlwaysAllow={alwaysAllow}
  />
</>`,
      },
      {
        type: "example",
        title: "Waiting for the host, and a failed save",
        previewId: "ToolApprovalCard/waiting",
        code: `<ToolApprovalCard
  {...call}
  shortcuts={false}
  onDecline={decline}
  onAllowOnce={() => saveAnswer("once")}
  onAlwaysAllow={async () => {
    await saveRule(call);
  }}
/>`,
      },
      {
        type: "example",
        title: "Risk and the rule that asked",
        previewId: "ToolApprovalCard/risk",
        code: `<ToolApprovalCard
  tool={{ name: "Run query", icon: <IconDatabase size={14} /> }}
  params={{ statement: "delete from sessions where expires_at < now()", rows: 18240 }}
  risk="high"
  shortcuts={false}
  labels={{ agent: "Aria" }}
  onDecline={decline}
  onAllowOnce={allowOnce}
>
  <Text size="xs" c="dimmed" mt="xs">
    Asked because the rule allows writes of up to 100 rows
  </Text>
</ToolApprovalCard>`,
      },
      {
        type: "example",
        title: "Long arguments",
        previewId: "ToolApprovalCard/long",
        code: `<ToolApprovalCard
  tool={{ name: "Create pull request" }}
  server={{ name: "GitHub", icon: <IconBrandGithub size={14} /> }}
  params={pullRequest}
  risk="medium"
  shortcuts={false}
  onDecline={decline}
  onAllowOnce={allowOnce}
  onAlwaysAllow={alwaysAllow}
/>`,
      },
      {
        type: "example",
        title: "In a narrow column",
        previewId: "ToolApprovalCard/narrow",
        code: `<Box w={360}>
  <ToolApprovalCard
    tool={{ name: "Create pull request" }}
    server={{ name: "GitHub", icon: <IconBrandGithub size={14} /> }}
    params={pullRequest}
    defaultExpanded={false}
    shortcuts={false}
    onDecline={decline}
    onAllowOnce={allowOnce}
    onAlwaysAllow={alwaysAllow}
  />
</Box>`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  ToolApprovalCard: {
    whenToUse: [
      "An action under the assistant's message in a chat, with a title, a muted subtitle, a risk badge, the details and Deny / Approve with an Always allow checkbox",
      "Asking whether a tool may run before the call starts – one sentence naming the tool and the server, then the arguments",
      "MCP tools, where the server name and icon matter for trust",
      "Hosts that answer with Decline, Allow once or Always allow and want a keyboard shortcut for each",
      "Hosts that save the answer on a server – return the promise and the card waits for it",
    ],
    whenNotToUse: [
      "Buttons under a tool card that is already shown – use `ToolApprovalFooter`",
      "Approving a plan of several steps – use `PlanApproval`",
      "A form the server needs filled in – use `ElicitationForm`",
      "A general \"are you sure\" dialog – use `ConfirmDialog`",
      "A call that already runs or has finished – use `ToolCallCard`",
    ],
    keyboard: [
      { keys: ["Esc"], action: "Declines, when `onDecline` is set" },
      { keys: ["Mod", "Enter"], action: "Allows once" },
      { keys: ["Shift", "Mod", "Enter"], action: "Always allows, when `onAlwaysAllow` is set" },
      { keys: ["Enter", "Space"], action: "On a button: gives that answer. On the chevron: opens or closes the arguments" },
      { keys: ["Tab"], action: "Chevron, Decline, Always allow, Allow once; with `alwaysAllowControl=\"checkbox\"`: chevron, the checkbox, Decline, the main button" },
      { keys: ["Space"], action: "On the Always allow checkbox: ticks or clears it; Mod+Enter then follows it" },
    ],
    accessibility: [
      "The card is a `role=\"group\"` whose `aria-label` is the plain request sentence",
      "The three shortcuts go to one card: the card that holds the focus, and with the focus outside every card the last pending one on the page. A key another handler already took (`defaultPrevented`), typing in a field, and keys pressed inside an open menu, listbox or dialog are left alone",
      "After the answer the focus moves from the pressed button to the card itself, so it is not lost on a disabled button; an answer given from outside the card does not move the focus",
      "The answer is announced by a polite `role=\"status\"` region: the outcome (`labels.allowedOnce`, `labels.allowedAlways`, `labels.declined`) and the sentence",
      "Buttons are named by their label only; the shortcut is in `aria-keyshortcuts` and the key chips are hidden from assistive tech",
      "The chevron has `aria-label` (`labels.params`), `aria-expanded` and `aria-controls`; folded arguments are `inert`. Arguments are a `<dl>` of names and values",
      "While a returned promise is pending the pressed button has `aria-busy` and all buttons are `aria-disabled`, so the focus stays where it was",
      "Risk is a text badge, the outcome is text next to its mark – neither relies on color",
    ],
    motion: [
      "Arguments unfold by height in 420 ms and the chevron turns in 360 ms, both on the kit curve",
      "Buttons change color in 150 ms and press in to 98% in 120 ms",
      "In the Modern look the answered card folds into the outcome line in 420 ms while the line fades in and rises 4 px in 260 ms",
      "A spinner turns in the pressed button while the host saves the answer; the button keeps its width",
      "With `prefers-reduced-motion` the folding, the chevron, the press and the appearance of the outcome are instant; colors still ease and the spinner stands still",
    ],
    responsive: [
      "Fills its container. Below 480px of its own width the buttons share the row in equal parts and the key chips are hidden; a button that does not fit moves to the next row at full width",
      "On touch screens the buttons and the chevron are 40px high and the key chips are hidden",
      "The sentence wraps; long tool and server names break anywhere. Argument names take at most 40% of the width, capped at 180px, so a long name never squeezes the value out",
      "Arguments taller than 360px scroll inside the card",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Pass the tool input as `params` and the tool's `inputSchema` as `schema` – the schema gives argument titles and order",
      "Return the promise of the request from `onDecline`, `onAllowOnce` and `onAlwaysAllow`: the card shows the spinner and settles when it resolves; reject it to give the buttons back, and show the reason yourself",
      "Pass `decision` when the answer came from elsewhere (another tab, a saved rule, a reload) so the card renders settled; `disabled` blocks the buttons without an answer",
      "Several pending cards may be on screen: shortcuts answer the focused card, otherwise the last pending one. Set `shortcuts={false}` on cards that must be answered by pointer only",
      "`resolved` is for hosts that need the same settled form in both looks; leave it unset to follow the look",
      "Take `risk` from the host's own policy, not from the model's opinion of its call",
      "For a named action (send, delete, pay) pass `title` with what will happen and `subtitle` with what it acts on; keep the plain sentence for raw MCP tool calls",
      "`alwaysAllowControl=\"checkbox\"` needs `onAlwaysAllow`; without it no checkbox is drawn. Rename the buttons with `labels.decline` and `labels.allowOnce` (for example Deny and Approve) – the outcome still says which answer was given",
      "`params` also takes ready lines `{ path, label, value }` with string values; put rich content such as an avatar stack in `description` or `children`",
    ],
  },
  ToolApprovalFooter: {
    motion: [
      "After approval the status ends in three animated dots; with `prefers-reduced-motion` they stand still",
      "The explanation and reasoning unfold with Mantine `Collapse`, which the kit theme makes instant under `prefers-reduced-motion`",
      "Buttons press in to 98% in 120 ms on the kit curve; the press is off under `prefers-reduced-motion`",
    ],
    responsive: [
      "The requester badge, the reason and the matched rule wrap instead of being cut; when they and the buttons do not fit on one row (below about 240px for the text), the buttons move to a second row at the end",
      "On touch screens the buttons are 40px high",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "ToolApprovalFooter",
      description:
        "Fix: in a narrow card the requester badge and the reason were cut mid-word (`triage …`, `Creates an is…`); they now wrap, and the buttons move to a second row at the end when they no longer fit beside the text (both looks)",
    },
    {
      name: "ToolApprovalCard",
      description:
        "New optional props: `subtitle`, a muted line under the heading, and `alwaysAllowControl=\"checkbox\"`, which offers Always allow as a checkbox next to Decline and the main button (new label `alwaysAllowCheckbox`). Modern look: a heading passed in `title` is in the text color and medium weight. Fix: Mod+Enter and Esc are no longer ignored while a checkbox or radio inside the card has the focus. The main example is a 420px card under the assistant's message",
    },
    {
      name: "ToolApprovalCard",
      description:
        "Modern look rebuilt: an icon tile, the request as running text with the names in medium weight, arguments on the card surface between hairlines, 28px buttons, and after the answer the card folds into one line with the outcome. In both looks: Allow once is now the main button and stands last, after Always allow; keyboard shortcuts answer one card (the focused one, otherwise the last pending) and ignore handled keys, fields, menus and dialogs; the focus moves to the card after the answer and the answer is announced; an answer callback may return a promise, which shows a spinner and gives the buttons back on rejection; a long argument name no longer squeezes the value; arguments taller than 360px scroll; in a narrow container the buttons share the row; on touch the buttons are 40px and key chips are hidden; arguments unfold in 420 ms and the chevron turns in 360 ms on the kit curve, colors ease in 150 ms; reduced motion stops the press and the folding. New props risk and resolved, new labels allowedOnce, allowedAlways, declined and risk",
    },
    {
      name: "ToolApprovalFooter",
      description:
        "Fix: Buttons are 40px high on touch screens; the press uses the kit curve and is off under reduced motion",
    },
  ],
  components: [],
};

export const heights: UnitHeights = {
  "tool-approval-card": "480px",
  "ToolApprovalCard/basic": "clamp(340px, calc(431px - 7.6vw), 404px)",
  "ToolApprovalCard/folded": "clamp(300px, calc(486px - 15.5vw), 430px)",
  "ToolApprovalCard/answered": "clamp(690px, calc(919px - 19.0vw), 850px)",
  "ToolApprovalCard/waiting": "clamp(340px, calc(431px - 7.6vw), 404px)",
  "ToolApprovalCard/risk": "clamp(320px, calc(391px - 6.0vw), 370px)",
  "ToolApprovalCard/long": "clamp(620px, calc(734px - 9.5vw), 700px)",
  "ToolApprovalCard/narrow": "clamp(280px, calc(309px - 2.4vw), 300px)",
};
