# FileExtIcon

Small language icons for file names: TypeScript (`ts`, `tsx`), JavaScript (`js`, `jsx`, `mjs`, `cjs`) and JSON (`json`, `jsonc`).

- Page: https://sinups.github.io/ai-kit/docs/file-ext-icon
- Group: Tools
- Import: `import { FileExtIcon } from "@sinups/ai-kit";`

### When to use

- A small language mark next to a file name for TypeScript, JavaScript and JSON files
- Tool rows and file lists that should match `EditTool` and `DiffReview`

### When not to use

- Any other file type – it renders nothing, so pair it with a generic file icon
- An attached file with name and size – use `FileAttachment`

### Usage

```tsx
import { AgentModeIcon, FileExtIcon, PlanModeIcon, type ModeOption } from "@sinups/ai-kit";

const modes: ModeOption[] = [
  { id: "agent", label: "Agent", icon: AgentModeIcon },
  { id: "plan", label: "Plan", icon: PlanModeIcon },
];

export function Example({ path }: { path: string }) {
  return (
    <span>
      <FileExtIcon filename={path} size={14} /> {path}
    </span>
  );
}
```

### Notes

Small language icons for file names: TypeScript (`ts`, `tsx`), JavaScript (`js`, `jsx`, `mjs`, `cjs`) and JSON (`json`, `jsonc`). For any other extension it renders nothing, so place a generic file icon next to it when you need one. `size` defaults to 10px, matching tool rows; EditTool and the DiffReview file icons use it. `AgentModeIcon` and `PlanModeIcon` are the icons of the two default composer modes; pass them as `icon` in ModeSelector options. The language icons use fixed Mantine palette shades, so they look the same in light and dark.

### Examples

#### Icons

```tsx
<FileExtIcon filename="retry.ts" size={16} />
<FileExtIcon filename="index.js" size={16} />
<FileExtIcon filename="package.json" size={16} />
<AgentModeIcon size={16} />
<PlanModeIcon size={16} />
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| filename (required) | `string` |  | File name or path; only the text after the last dot is read |
| size | `number \| string` | `10` | Width and height of the icon, a number in px or a CSS length, `10` by default |
| className | `string` |  | Class name added to the svg |
| style | `React.CSSProperties` |  | Inline styles added to the svg |

### Keyboard

- Tab: Skips the icon: it is `aria-hidden` and takes no focus; the file name next to it carries the meaning

### Accessibility

- Decorative – the SVG has no title or label, so keep the file name in text next to it

### Motion

- No motion of its own

### Responsive behavior

- Fixed square of `size` (10px by default) that never shrinks in a flex row
- Brand colors come from the Mantine palette and stay the same in light and dark

### Notes for AI

- Pass the file name or full path as `filename` – only the extension after the last dot is read
- Handle the `null` result: unknown extensions render nothing
