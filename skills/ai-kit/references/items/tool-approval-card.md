# ToolApprovalCard

Ask before a call starts, in one card: the sentence names the tool and the server it comes from, the arguments sit under it, and the three answers carry their keyboard shortcuts — Esc declines, Mod+Enter allows once, Shift+Mod+Enter allows from now on (`shortcuts={false}` leaves the keyboard alone).

- Page: https://sinups.github.io/ai-kit/docs/tool-approval-card
- Group: Tools
- Import: `import { ToolApprovalCard } from "@sinups/ai-kit";`

### When to use

- Asking whether a tool may run before the call starts – one sentence naming the tool and the server, then the arguments
- MCP tools, where the server name and icon matter for trust
- Hosts that answer with Decline, Allow once or Always allow and want keyboard shortcuts for each

### When not to use

- Buttons under a tool card that is already shown – use `ToolApprovalFooter`
- A form the server needs filled in – use `ElicitationForm`
- A general "are you sure" dialog – use `ConfirmDialog`

### Usage

```tsx
import { ToolApprovalCard } from "@sinups/ai-kit";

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
}
```

### Notes

Ask before a call starts, in one card: the sentence names the tool and the server it comes from, the arguments sit under it, and the three answers carry their keyboard shortcuts — Esc declines, Mod+Enter allows once, Shift+Mod+Enter allows from now on (`shortcuts={false}` leaves the keyboard alone). `params` takes the raw input of the call: nested objects unfold into `Params limit`-style lines, `schema` gives them the order and the titles of the tool, and a string is quoted only when it would read as a number or a flag. Pass ready lines instead when the host formats them itself. The card folds to the sentence and the buttons with `defaultExpanded={false}`, `children` adds anything under the arguments (the rule that caused the prompt, a warning), and `decision` marks the answer when the host owns it. Every word is in `labels`, including the sentence itself. Use `ToolApprovalFooter` where the call already has a card of its own and only the answer is missing.

### Examples

#### Request with arguments

```tsx
<ToolApprovalCard
  tool={{ name: "Find jobs" }}
  server={{ name: "Jobs board", icon: <BriefcaseIcon /> }}
  params={{ action: "smart_search", org_uid: "1106955086989844481", params: { limit: 10, mode: "best_match" } }}
  onDecline={decline}
  onAllowOnce={allowOnce}
  onAlwaysAllow={alwaysAllow}
/>
```

#### Folded and answered

```tsx
<>
  <ToolApprovalCard tool={{ name: "Find jobs" }} server={{ name: "Jobs board" }} params={input} defaultExpanded={false} onDecline={decline} onAllowOnce={allowOnce} />
  <ToolApprovalCard tool={{ name: "Find jobs" }} server={{ name: "Jobs board" }} params={input} decision="once" onDecline={decline} onAllowOnce={allowOnce} />
</>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| tool (required) | `ToolApprovalCardTarget` |  | Tool the agent wants to call |
| server | `ToolApprovalCardTarget` |  | Server the tool belongs to, for example the MCP server |
| params | `unknown` |  | Arguments of the call: the input of the tool, or lines prepared by the host |
| schema | `JsonSchema` |  | Input schema of the tool: gives the order and the titles of the arguments |
| locale | `string` |  | Locale of numbers and dates, the locale of the runtime by default |
| children | `React.ReactNode` |  | Anything shown under the arguments, for example the rule that caused the prompt |
| defaultExpanded | `boolean` | `true` | Arguments are open at mount, `true` by default |
| expanded | `boolean` |  | Controlled state of the arguments |
| onExpandedChange | `(expanded: boolean) => void` |  | Called when the reader opens or closes the arguments |
| onDecline | `() => void` |  | Called when the call is refused |
| onAllowOnce | `() => void` |  | Called when the call is allowed this one time |
| onAlwaysAllow | `() => void` |  | Called when the call is allowed from now on; the button is left out without it |
| decision | `ToolApprovalCardDecision \| null` |  | Decision made elsewhere: the buttons stop responding and the chosen one stays marked |
| disabled | `boolean` | `false` | Blocks the buttons while the host is busy with the answer |
| shortcuts | `boolean` | `true` | Esc refuses, Mod+Enter allows once and Shift+Mod+Enter allows always, `true` by default |
| labels | `Partial<ToolApprovalCardLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Esc: Declines, when `onDecline` is set
- Mod / Enter: Allows once
- Shift / Mod / Enter: Always allows, when `onAlwaysAllow` is set
- Enter / Space: On the chevron: opens or closes the arguments

### Accessibility

- The card is a `role="group"` whose `aria-label` is the plain request sentence
- The arguments toggle has `aria-label` (`labels.params`) and `aria-expanded`; arguments are a `<dl>` of names and values
- Shortcut hints are rendered with `Kbd` and hidden from assistive tech once a decision is made; the chosen button stays marked while the others are disabled

### Motion

- The arguments unfold with Mantine `Collapse` and the chevron turns; with `prefers-reduced-motion` the chevron turns instantly and the kit theme makes `Collapse` instant
- Buttons ease their color on decision and press in slightly on click

### Responsive behavior

- The sentence and the buttons wrap; tool and server chips break long names anywhere
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Pass the tool input as `params` and the tool's `inputSchema` as `schema` – the schema gives argument titles and order
- Shortcuts listen on `document` – with several cards on screen set `shortcuts={false}` on all but the active one
- Pass `decision` when the answer came from elsewhere (another tab, a saved rule) so the card locks; `disabled` while the host is sending
