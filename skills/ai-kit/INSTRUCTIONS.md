# AI UI Kit rules for coding agents

Keep this file where your agent reads project rules: paste it into `AGENTS.md` or `CLAUDE.md`, or save it as
`.cursor/rules/ai-kit.mdc` with this header:

```
---
description: AI UI Kit rules for agent chat and agent product screens in React + Mantine
globs: ["**/*.tsx"]
alwaysApply: false
---
```

The full skill (which component fits where, wiring, worked examples, review checklist) installs with
`npx skills add sinups/ai-kit`.

## Always

1. Use an AI UI Kit component before building agent UI by hand: chat, tool cards, approvals, thinking, the
   composer, model and mode pickers, settings for models, MCP servers, agents, skills, permissions and hooks,
   session history, background tasks, diff review. Find it in `https://sinups.github.io/ai-kit/llms.txt` and
   read its page in `https://sinups.github.io/ai-kit/llms-full.txt` before using it. Follow its "When not to use".
2. Install once with `npm install @sinups/ai-kit @mantine/core @mantine/hooks @tabler/icons-react`, import
   `@mantine/core/styles.css` and `@sinups/ai-kit/styles.css` at the app root and render inside
   `MantineProvider`.
3. Use only documented props. Never restyle a kit component from outside with selectors on its internals;
   change content, props, `labels`, `classNames` where documented, and the `--ae-*` tokens. Look, accent, radius,
   density and color scheme go into `AiKitProvider`; brand values go into `--ae-*` tokens once.
4. Wire every status, timer, count and step to real app state (`useChat` `status` and tool parts, the agent's
   events). Demo data from the docs is only a shape to copy; labels must name what really happens.
5. Messages are `ChatMessage[]`, compatible with AI SDK `UIMessage`; pass `useChat()` output as it is.
6. One animated element per area (a message, a card, a panel, the composer), never two side by side.
7. Quiet colors: keep summaries and progress gray; color only in status. Don't add colored dots, rings or
   backgrounds around kit components.
8. Nothing jumps: rows and cards keep their size between states; no duplicate information next to a component.
9. Approvals and decisions stay visible after they are made (`outcome` on the approval, `decision` on the card).
10. Data views get `loading`, `error` with `onRetry`, and an empty state; never a bare spinner or a raw JSON dump.
11. Before finishing: no overrides of kit internals, no demo content left, both color schemes checked, type check
    passes.

## Never

- Rebuild a kit component from scratch or copy its source into the project to change it.
- A raw JSON dump, a bare `Loader` or a browser `confirm()` in an agent UI where a kit component fits.
- Mix the kit with a second agent UI kit in one product, or use it without Mantine 9.4+.
