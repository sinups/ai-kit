# ChatLauncher

A floating chat button in a corner of the page that opens a chat panel.

- Page: https://sinups.github.io/ai-kit/docs/chat-launcher
- Group: Settings
- Import: `import { ChatLauncher } from "@sinups/ai-kit";`

### When to use

- A floating chat button in a page corner that opens a chat panel without leaving the page
- A support widget with several contact options that fan out from the button – pass `actions`
- Keeping the chat's state while the panel is closed

### When not to use

- A chat that is the main content of the page – render `AgentChat` in the layout
- A chat docked beside other content – use `ChatInspectorLayout`

### Usage

```tsx
"use client";

import { ActionIcon } from "@mantine/core";
import { IconRefresh } from "@tabler/icons-react";
import { AgentChat, ChatLauncher, type AgentChatProps } from "@sinups/ai-kit";

export function SupportWidget({ chat, unread, reset }: { chat: AgentChatProps; unread: number; reset: () => void }) {
  return (
    <ChatLauncher
      title="Assistant"
      unreadCount={unread}
      headerActions={
        <ActionIcon variant="subtle" color="gray" aria-label="New conversation" onClick={reset}>
          <IconRefresh size={16} />
        </ActionIcon>
      }
    >
      <AgentChat {...chat} contentWidth="100%" alignComposer topFade />
    </ChatLauncher>
  );
}
```

### Mount on any page

```tsx
import mantineCss from "@mantine/core/styles.css?inline";
import baseCss from "@sinups/ai-kit/styles/base.css?inline";
import launcherCss from "@sinups/ai-kit/styles/ChatLauncher.css?inline";
import chatCss from "@sinups/ai-kit/styles/AgentChat.css?inline";
import providerCss from "@sinups/ai-kit/styles/AiKitProvider.css?inline";
import { AiKitProvider, ChatLauncher, mountChatLauncher } from "@sinups/ai-kit";

const host = document.createElement("div");
document.body.append(host);

const widget = mountChatLauncher(
  host,
  <ChatLauncher title="Assistant">
    <SupportChat />
  </ChatLauncher>,
  {
    styles: [mantineCss, baseCss, launcherCss, chatCss, providerCss],
    colorScheme: "light",
    wrap: (element) => <AiKitProvider accent="indigo">{element}</AiKitProvider>,
  }
);

// later
widget.unmount();
```

### Notes

A floating chat button in a corner of the page that opens a chat panel. The panel is not modal: the page stays interactive, Escape closes it while focus is inside, and focus returns to the button. The chat stays mounted while the panel is closed (`keepMounted`, true by default), so the conversation and a running stream survive closing. Place it with `position` (`bottom-right` or `bottom-left`) and `offset` (24px, a number or `{ x, y }`); size the panel with `panelWidth` (380) and `panelHeight` (640), both clamped to the viewport. When the panel does not fit, or the available width is below `fullScreenBreakpoint` (520px), it opens full screen and page scroll is frozen (`mobileFullScreen`). `unreadCount` shows a badge on the closed button. Open state can be controlled with `opened` / `onOpenedChange` or left to `defaultOpened`. It renders in a portal by default; set `withinPortal={false}` to keep it inside a container. To add the chat to a page that is not a React app, or to isolate it from the page CSS, use `mountChatLauncher(target, element, options)`: it renders into a Shadow DOM with its own MantineProvider, injects the stylesheets you pass in `styles` or `styleUrls`, and returns `unmount`. See [Embedding the launcher](/docs/launcher). The previews render the launcher with `withinPortal={false}` inside a page frame, so it measures the frame instead of the window.

### Ways to get in touch

Pass `actions` to turn the first click into a fan of round buttons that leave the launcher one after another: chat, a call back, a demo, an email. The kit ships no brand icons and no links of its own — every action carries its own `icon`, `label`, `color` and either `onClick` or `href`, so the row stays yours. An action with `opensChat` opens the panel, the others only call back and hand the focus back to the button. While the fan is open the button turns into a close button and the unread badge steps aside; a click outside, Escape or opening the chat closes the fan, and Escape moves the focus only when it was already inside the launcher. A `disabled` action stays a button, never a link. `actionsMotion` sends them out one after another (`sequence`) or almost at once (`together`); `actionSize`, `actionGap` and `buttonSize` set the diameters and the spacing. `pulse` draws slow rings around the closed button, and `altIcon` with `iconAnimation` lets the button alternate between the icon and an avatar: `swap` fades the icon out and the avatar in, `flip` turns the button over, `cover` grows the avatar over the icon. Everything stays still under `prefers-reduced-motion` and while the panel is open, wherever the panel was opened from.

### Examples

#### Desktop and mobile

```tsx
<div style={{ position: "relative", height: 560, transform: "translateZ(0)" }}>
  <ChatLauncher withinPortal={false} title="Assistant" offset={16} panelHeight={500}>
    <AgentChat {...chat} contentWidth="100%" wrapLines alignComposer emptyState={welcome} />
  </ChatLauncher>
</div>
```

#### Full screen below 520px

```tsx
<div style={{ position: "relative", width: 390, height: 560, transform: "translateZ(0)" }}>
  <ChatLauncher withinPortal={false} title="Assistant">
    <AgentChat {...chat} contentWidth="100%" wrapLines />
  </ChatLauncher>
</div>
```

#### Actions that fan out of the button

```tsx
<ChatLauncher
  withinPortal={false}
  title="Assistant"
  pulse
  actions={[
    { id: "chat", label: "Chat with the assistant", icon: <IconMessageCircle size={22} />, opensChat: true },
    { id: "call", label: "Request a call back", icon: <IconPhone size={20} />, onClick: openCallForm },
    { id: "demo", label: "Book a demo", icon: <IconCalendarEvent size={20} />, color: "grape", href: "/demo" },
    { id: "mail", label: "Write to support", icon: <IconMail size={20} />, color: "teal", href: "mailto:support@example.com" },
  ]}
>
  <AgentChat {...chat} contentWidth="100%" wrapLines />
</ChatLauncher>
```

#### Unread badge and keepMounted

```tsx
<ChatLauncher
  withinPortal={false}
  position="bottom-left"
  keepMounted={keepMounted}
  unreadCount={unread}
  onOpenedChange={(opened) => opened && setUnread(0)}
>
  <AgentChat {...chat} contentWidth="100%" wrapLines />
</ChatLauncher>
```

### Props

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| children (required) | `React.ReactNode` |  | Panel content, usually `AgentChat` |
| opened | `boolean` |  | Controlled open state |
| defaultOpened | `boolean` | `false` | Initial open state when `opened` is not controlled, `false` by default |
| onOpenedChange | `(opened: boolean) => void` |  | Called when the button, the close button or Escape changes the open state |
| position | `ChatLauncherPosition` | `'bottom-right'` | Corner of the viewport, `bottom-right` by default |
| offset | `ChatLauncherOffset` | `24` | Distance from the viewport edges in px, `24` by default; drops to 12px when the panel only fits that way |
| panelWidth | `number` | `380` | Panel width in px, never wider than the viewport, `380` by default |
| panelHeight | `number` | `640` | Panel height in px, never taller than the viewport, `640` by default |
| title | `React.ReactNode` |  | Panel header title |
| headerActions | `React.ReactNode` |  | Actions in the panel header before the close button |
| icon | `React.ReactNode` |  | Button icon while the panel is closed |
| altIcon | `React.ReactNode` |  | Second face of the button, usually an avatar, shown by `iconAnimation` |
| iconAnimation | `'none' \| 'swap' \| 'flip' \| 'cover'` | `'none'` | How the button alternates between `icon` and `altIcon` while it is closed, `none` by default |
| buttonSize | `number` | `LAUNCHER_BUTTON_SIZE` | Diameter of the launcher button in px, `56` by default |
| actionsMotion | `'sequence' \| 'together'` | `'sequence'` | Order the actions appear in: one after another, or all at once, `sequence` by default |
| pulse | `boolean` | `false` | Draws slow rings around the closed button to invite the first click |
| actions | `LauncherAction[]` | `NO_ACTIONS` | Actions that fan out of the button instead of opening the panel on the first click |
| actionSize | `number` | `48` | Diameter of an action button in px, `48` by default |
| actionGap | `number` | `12` | Space between the action buttons in px, `12` by default |
| unreadCount | `number` | `0` | Unread messages shown as a badge on the closed button, hidden at `0` |
| keepMounted | `boolean` | `true` | Keeps the panel content mounted while closed so the chat keeps its state, `true` by default |
| closeOnEscape | `boolean` | `true` | Closes the panel on Escape while focus is inside the launcher, `true` by default |
| mobileFullScreen | `boolean` | `true` | Opens the panel full screen when it does not fit or the available width is below `fullScreenBreakpoint`, `true` by default |
| fullScreenBreakpoint | `number` | `520` | Available width in px below which the panel opens full screen, `520` by default |
| withinPortal | `boolean` | `true` | Renders in a portal at the end of the document, `true` by default; turn off to position the launcher against a transformed container |
| zIndex | `number` | `200` | Stacking order of the button and the panel, `200` by default |
| labels | `Partial<ChatLauncherLabels>` |  | Overrides of the default English labels |
| className | `string` |  | Class name added to the root element |
| style | `React.CSSProperties` |  | Inline styles added to the root element |
| classNames | `ChatLauncherClassNames` |  | Class names of inner elements |

### Keyboard

- Enter / Space: On the button: opens the panel, or shows the actions
- Esc: Closes the panel while focus is inside it, or hides the actions
- Tab: Moves through the panel; the panel is not modal, so focus can leave it

### Accessibility

- The panel is a non-modal `dialog` named by its `title`, or by `labels.panel` when the title is not text
- The button has `aria-expanded` and `aria-controls` pointing at the panel or the actions
- The unread count is part of the button's accessible name, not only the red badge
- Opening moves focus into the panel, and closing from inside returns it to the button

### Motion

- The panel scales and fades from its corner over 200 ms and closes over 150 ms; ease-out by default, the kit curve `--ae-ease` in the Modern look
- The button shrinks slightly while pressed and its icon gives way to the close mark over 200 ms. Opening or closing the actions plays a 400 ms press with a small spring by default; in the Modern look it is a 120 ms press to 97% without a spring, and every launcher transition runs on `--ae-ease`
- Actions fan out one after another, or all at once with `actionsMotion="together"`; `pulse` and `iconAnimation` add looping effects on the closed button
- With `prefers-reduced-motion` the panel, actions, pulse and icon animations switch instantly or stop

### Responsive behavior

- The panel is `panelWidth` by `panelHeight`, never larger than the viewport, and opens full screen below `fullScreenBreakpoint` (520 px) or when it doesn't fit
- In full screen inside a portal the page behind stops scrolling
- In the Modern look the panel takes the dialog radius and shadow and a 15px title
- Colors, radius and density follow the nearest `AiKitProvider`, in light and dark

### Notes for AI

- Put `AgentChat` in `children`; with `keepMounted` (the default) it keeps its state while closed
- Control it with `opened` and `onOpenedChange` when something else on the page opens the chat
- An action with `opensChat` opens the panel after its `onClick`; other actions only run `onClick`
- It renders in a portal by default; set `withinPortal={false}` to position it inside a transformed container
