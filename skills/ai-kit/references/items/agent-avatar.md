# AgentAvatar

AgentAvatar renders an agent with its icon or initials in the agent color.

- Page: https://sinups.github.io/ai-kit/docs/agent-avatar
- Group: Agents & skills
- Import: `import { AgentAvatar } from "@sinups/ai-kit";`

### When to use

- Next to an agent's name in lists, headers, pickers and review summaries
- Telling agents apart at a glance by their color and emoji or initials

### When not to use

- The live state of an agent run – use `AgentStatus`
- A tree of running agents – use `AgentTree`

### Usage

```tsx
import { AgentAvatar } from "@sinups/ai-kit";

export function Example() {
  return <AgentAvatar agent={{ name: "docs-writer", displayName: "Docs writer", color: "blue", icon: "📝" }} size="lg" />;
}
```

### Notes

Show an agent in lists, headers and chat. The avatar uses the agent `icon` when set, otherwise initials of `displayName` or `name`, tinted with the agent `color`.

### Examples

#### Agents and sizes

```tsx
<>
  <AgentAvatar agent={codeReviewer} />
  <AgentAvatar agent={docsWriter} size="lg" />
</>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| agent (required) | `Pick<AgentDefinition, 'name' \| 'displayName' \| 'color' \| 'icon'>` |  | Agent to render, `icon` wins over initials of `displayName` or `name` |
| size | `MantineSize \| number` | `'md'` | Avatar size, `md` by default |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Accessibility

- Rendered with `aria-hidden` – always show the agent name in text next to it

### Motion

- No motion of its own

### Responsive behavior

- Fixed size set by `size`, `md` by default, or a number in px
- In Modern the avatar is a white tile with a hairline ring and 500-weight initials in the agent color: `sm` 20 px, `md` 24 px, `lg` 40 px, set by `--ae-agent-avatar-size-*`; a numeric `size` keeps its px value
- In Modern the radius grows with the tile – 6 px up to `md`, 8 px at `lg`, 10 px at `xl` (`--ae-agent-avatar-radius*`) – and initials never go below 10 px (`--ae-agent-avatar-min-font-size`)
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark; in the Modern look values come from `--ae-*` tokens

### Notes for AI

- Pass any object with `name`, and optionally `displayName`, `color` and `icon` – a full `AgentDefinition` works
- `icon` wins over initials; initials come from `displayName` or `name` with hyphens read as spaces
- `color` is a Mantine color name, `gray` when omitted
- The avatar is decorative (`aria-hidden`): its initials do not have to meet text contrast, the name next to it does
