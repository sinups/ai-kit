# ShellOutput

Terminal output as a log: ANSI colors and styles, clickable links, pretty-printed JSON (when the whole output is a JSON object or array and has no ANSI codes), a copy button that strips ANSI codes, and a meta line with exit code (green for 0, red otherwise), duration, timeout and size.

- Page: https://sinups.github.io/ai-kit/docs/shell-output
- Group: Tools
- Import: `import { ShellOutput } from "@sinups/ai-kit";`

### When to use

- Terminal output with ANSI colors, links and JSON – colored, made clickable and pretty-printed
- Long logs – the tail is shown with a Show all toggle, and a live log follows new lines until the reader scrolls up
- Run metadata next to the log: exit code, duration, timeout, size and a copy button

### When not to use

- A `tool-Bash` part – use `BashTool`, which renders this inside its card
- Source code – use `CodeBlock`
- A file diff – use `DiffView`

### Usage

```tsx
import { ShellOutput } from "@sinups/ai-kit";

export function Example({ output, exitCode, durationMs }: { output: string; exitCode: number; durationMs: number }) {
  return <ShellOutput output={output} exitCode={exitCode} durationMs={durationMs} maxLines={12} />;
}

export function Running({ output, startedAt }: { output: string; startedAt: number }) {
  return <ShellOutput output={output} live startedAt={startedAt} timeoutMs={120_000} defaultExpanded />;
}
```

### Notes

Terminal output as a log: ANSI colors and styles, clickable links, pretty-printed JSON (when the whole output is a JSON object or array and has no ANSI codes), a copy button that strips ANSI codes, and a meta line with exit code (green for 0, red otherwise), duration, timeout and size. Collapsed, it shows the last `maxLines` lines (12 by default) with a `+N more lines` hint and a Show all toggle; expanded, the log scrolls up to `maxHeight`. With `live` it shows Running, ticks the duration from `startedAt`, follows new lines, and offers Scroll to latest when the user scrolls up. Empty output shows `No output`. `variant="compact"` drops the tinted panel for use inside another card. BashTool renders it for Bash tool parts; use it directly for any other command output. Related helpers: `parseAnsiLines`, `stripAnsi`, `hasAnsi`, `splitLinks`, `formatJsonOutput`, `tailLines`, `byteLength`, `formatBytes`, and `getBashRunInfo`, which reads output and metadata from a Bash tool part.

### Examples

#### Finished commands

```tsx
<ShellOutput output={testOutput} exitCode={1} durationMs={2_410} maxLines={8} />
<ShellOutput output={jsonOutput} exitCode={0} durationMs={1_830} />
```

#### Live, narrow

```tsx
<ShellOutput
  output={lines.join("\n")}
  live={!done}
  exitCode={done ? 0 : undefined}
  startedAt={startedAt}
  timeoutMs={120_000}
  defaultExpanded
  maxHeight={200}
/>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| output (required) | `string` |  | Raw command output, ANSI escapes included |
| maxLines | `number` | `12` | Lines shown from the end while collapsed, `12` by default; `0` shows everything |
| live | `boolean` | `false` | The command is still running: shows a loader instead of the exit code |
| exitCode | `number \| null` |  | Exit code, green for `0` and red otherwise |
| durationMs | `number` |  | How long the command ran, in ms |
| startedAt | `number \| Date` |  | Moment the command started, shows a ticking duration while `live` and `durationMs` is not set |
| timeoutMs | `number` |  | Timeout of the command, in ms |
| sizeBytes | `number` |  | Output size in bytes, measured from `output` by default |
| formatJson | `boolean` | `true` | Pretty-prints output that is a JSON object or array, `true` by default |
| withCopy | `boolean` | `true` | Shows the copy button, `true` by default |
| withMeta | `boolean` | `true` | Shows exit code, duration, timeout and size above the log, `true` by default |
| withLiveIndicator | `boolean` | `true` | Shows the loader and the running label above the log while `live`, `true` by default; turn it off when the parent already shows that the command runs |
| defaultExpanded | `boolean` | `false` | Starts expanded, showing every line in a scrollable log |
| maxHeight | `number \| string` | `400` | Maximum height of the expanded log before it scrolls, `400` by default; while `live` it follows new lines until scrolled up |
| variant | `'default' \| 'compact'` | `'default'` | `default` draws the log on a tinted panel, `compact` blends into a parent card |
| labels | `Partial<ShellOutputLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |

### Keyboard

- Tab: Moves to the copy button, Show all and Scroll to latest
- Enter / Space: Copies the output, expands the log or jumps to the newest line

### Accessibility

- The copy button has an `aria-label` that switches to "Copied"; the Show all toggle has `aria-expanded`
- The exit code is a text badge (`exit 0`, `exit 1`) and the running state is the word "Running", so neither depends on color
- The copied text has ANSI codes stripped

### Motion

- While `live`, a small Mantine `Loader` turns and the duration ticks once a second
- An expanded live log scrolls to new lines on its own until the reader scrolls up

### Responsive behavior

- Lines wrap and long tokens break anywhere, so wide output never pushes the layout
- The expanded log stops at `maxHeight` (400px by default) and scrolls
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Pass raw `output` with ANSI escapes – don't strip them first
- Set `live` while the process runs and `exitCode` when it ends; with `startedAt` and no `durationMs` the duration ticks by itself
- Use `variant="compact"` inside another card, `default` on its own
