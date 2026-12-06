import type { UnitChangelog, UnitDocs, UnitGuides, UnitHeights } from "@/app/data/units/types";

export const docs: UnitDocs = [
  {
    name: "CommandPalette",
    blocks: [
      {
        type: "code",
        title: "Code",
        content: `"use client";

import { useState } from "react";
import { IconMessagePlus, IconPlug } from "@tabler/icons-react";
import { CommandPalette, type PaletteCommand } from "@sinups/ai-kit";

export function Example({ startChat, openMcp }: { startChat: () => void; openMcp: () => void }) {
  const [opened, setOpened] = useState(false);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const commands: PaletteCommand[] = [
    { id: "new-chat", label: "New chat", description: "Start a conversation", group: "Chat", icon: <IconMessagePlus size={16} />, shortcut: "mod+N", onSelect: startChat },
    { id: "mcp", label: "Manage MCP servers", group: "Settings", icon: <IconPlug size={16} />, keywords: ["tools"], onSelect: openMcp },
  ];
  return (
    <CommandPalette
      opened={opened}
      onOpen={() => setOpened(true)}
      onClose={() => setOpened(false)}
      hotkey="mod+K"
      commands={commands}
      recentIds={recentIds}
      onSelect={(command) => setRecentIds((ids) => [command.id, ...ids.filter((id) => id !== command.id)].slice(0, 3))}
    />
  );
}`,
      },
      {
        type: "usage",
        title: "Usage",
        content:
          "Give power users one place to run commands. The palette fuzzy-matches label, keywords and description, marks the matched characters of the label, groups commands, shows `recentIds` first while the query is empty, and renders shortcuts with `ShortcutHint`. `hotkey` together with `onOpen` registers the global shortcut. Each command runs its own `onSelect`, and the palette's `onSelect` sees every choice, for example to update the recent list. In the Modern look a row is one line 36px high: icon, name, description in grey right after it, keys on the right. `modalProps` reaches the Mantine `Modal`, for example to force `fullScreen` or render it without a portal. `footer` adds a hint bar under the results, after a rule, in small muted text: put a `Group justify=\"space-between\"` in it with `ShortcutHint` keys and words such as `↑↓ to move · ↵ to run` on the left and `⌘K to open` on the right; in the Modern look the keys inside the footer take the same separate key boxes as the shortcuts on the rows. Without `footer` nothing is rendered. A command is a `PaletteCommand`: `id` (unique, used by `recentIds`), `label`, and optional `description`, `group`, `icon`, `shortcut` (a string such as `mod+shift+P` or an array of keys, drawn with `ShortcutHint`), `keywords`, `disabled` and `onSelect`. The palette only draws `shortcut`; bind the key yourself, for example with `useHotkeys`. `labels` (`CommandPaletteLabels`, defaults in `DEFAULT_COMMAND_PALETTE_LABELS`) holds `recent`, `search`, `results`, `empty`, `title` and `close`; the search `placeholder` is a prop of its own. `useFuzzySearch` and `fuzzyFilter` are available for custom lists.",
      },
      {
        type: "example",
        title: "Basic",
        previewId: "CommandPalette/basic",
        code: `<CommandPalette opened={opened} onOpen={open} onClose={close} hotkey="mod+K" commands={commands} />`,
      },
      {
        type: "example",
        title: "Recent commands",
        previewId: "CommandPalette/recent",
        code: `<CommandPalette
  opened={opened}
  onClose={close}
  commands={commands}
  recentIds={recentIds}
  onSelect={(command) => setRecentIds((ids) => [command.id, ...ids.filter((id) => id !== command.id)].slice(0, 3))}
/>`,
      },
      {
        type: "example",
        title: "Footer with key hints",
        previewId: "CommandPalette/footer",
        code: `import { Group, Text } from "@mantine/core";
import { useDisclosure, useMediaQuery } from "@mantine/hooks";
import { CommandPalette, ShortcutHint, type PaletteCommand } from "@sinups/ai-kit";

export function PaletteWithHints({ commands }: { commands: PaletteCommand[] }) {
  const [opened, { open, close }] = useDisclosure(false);
  const touch = useMediaQuery("(hover: none)") ?? false;
  return (
    <CommandPalette
      opened={opened}
      onOpen={open}
      onClose={close}
      hotkey="mod+K"
      commands={commands}
      footer={
        touch ? undefined : (
          <Group justify="space-between" wrap="nowrap" gap="sm">
            <Group gap={6} wrap="nowrap" miw={0}>
              <ShortcutHint keys={["up", "down"]} keysLabel="Up and Down arrows" />
              <Text span inherit truncate="end">to move</Text>
              <ShortcutHint keys="enter" />
              <Text span inherit truncate="end">to run</Text>
            </Group>
            <Group gap={6} wrap="nowrap">
              <ShortcutHint keys="mod+K" />
              <Text span inherit>to open</Text>
            </Group>
          </Group>
        )
      }
    />
  );
}`,
      },
      {
        type: "example",
        title: "Search",
        previewId: "CommandPalette/query",
        code: `<CommandPalette opened={opened} onClose={close} commands={commands} />`,
      },
      {
        type: "example",
        title: "Nothing found",
        previewId: "CommandPalette/empty",
        code: `<CommandPalette opened={opened} onClose={close} commands={commands} labels={{ empty: "No commands found" }} />`,
      },
      {
        type: "example",
        title: "Long list and long names",
        previewId: "CommandPalette/long",
        code: `<CommandPalette opened={opened} onClose={close} commands={manyCommands} maxHeight={320} />`,
      },
      {
        type: "example",
        title: "Full screen",
        previewId: "CommandPalette/narrow",
        code: `<CommandPalette opened={opened} onClose={close} commands={commands} modalProps={{ fullScreen: true }} />`,
      },
    ],
  },
];

export const guides: UnitGuides = {
  CommandPalette: {
    whenToUse: [
      "A searchable list of app commands opened with a hotkey such as `mod+K`",
      "Commands with icons, shortcuts and recent items listed first",
    ],
    whenNotToUse: [
      "Slash commands typed in the composer – use `completions` of `InputBar`",
      "Searching previous prompts – use `PromptHistorySearch`",
      "A reference of available commands – use `CommandsHelp`",
      "A list of records that stays on the page – use `EntityList`",
    ],
    keyboard: [
      { keys: ["Mod", "K"], action: "With `hotkey` and `onOpen`: opens or closes the palette" },
      { keys: ["ArrowUp", "ArrowDown"], action: "Moves through the results, skipping disabled ones; stops at the first and the last" },
      { keys: ["Enter"], action: "Runs the highlighted command and closes the palette; ignored while an input method is composing" },
      { keys: ["Escape"], action: "Closes the palette and returns focus to the element that opened it" },
      { keys: ["Tab"], action: "Stays in the search field; in full screen it reaches the close button" },
    ],
    accessibility: [
      "The dialog is named by `labels.title`, `Command palette` by default",
      "The search field is a `combobox` with `aria-controls` and `aria-activedescendant` pointing at the highlighted option; with no results it reports `aria-expanded=\"false\"` and drops `aria-controls`",
      "Results are a `listbox` of `option`s with `aria-selected`; sections are labeled groups",
      "No results is announced through a polite `status`",
      "Matched characters sit on a tinted background in both looks, so they are visible without color alone; shortcuts beside a command are hidden from screen readers",
      "In forced colors the highlighted row gets an outline",
    ],
    motion: [
      "Opens with the Mantine modal transition; it stops under `prefers-reduced-motion`",
      "Modern: the highlight fades between rows in 150ms on `var(--ae-ease)`, the colour move of the vocabulary; under reduced motion it changes at once",
    ],
    responsive: [
      "Full screen below 36em, with a close button at the end of the search field; force it either way with `modalProps.fullScreen`",
      "Outside full screen the results list is capped at `maxHeight`, 400 px by default",
      "Rows are at least 40px on touch screens, 44px in Modern",
      "Descriptions are cut to one line; in Modern the name is cut too and leaves the description at least 96px, in Default a long name wraps",
      "Modern hides shortcuts and the Enter hint on screens without hover",
      "Colors, radius and density follow the nearest `AiKitProvider`, in light and dark",
    ],
    notesForAi: [
      "Commands are `{ id, label, description?, group?, icon?, shortcut?, keywords?, disabled?, onSelect? }`; `shortcut` is a string such as `mod+N` or an array of keys",
      "Without `onOpen` the `hotkey` can only close the palette; set `opened` to `true` in `onOpen`",
      "Keep `recentIds` yourself and add the id in `onSelect`",
      "Pass 16px Tabler icons in `icon`; the look sets their stroke and color",
      "Register the hotkey on one palette per page: every palette with the same `hotkey` opens at once",
      "Give every command a unique `id`; a repeated id in `recentIds` is listed once",
      "`shortcut` is only drawn: register the same keys with `useHotkeys` from `@mantine/hooks` so the command also runs while the palette is closed",
      "Every time the palette opens the query is empty and the first enabled command is highlighted",
      "Keeping the highlighted row in view moves only the results list, never the page: a palette rendered inline (`modalProps={{ withinPortal: false }}`, see the next note) can stay open below the fold without scrolling the window to itself",
      "`footer` is a hint bar, not an action area: put only `ShortcutHint` keys and short words in it, and only hints for keys that work – the palette handles ↑ ↓, ↵ and Escape; Tab does not move between sections. On touch screens leave the footer out (`useMediaQuery(\"(hover: none)\")`), the keys mean nothing there",
      "The `hotkey` also fires while focus is in an input or a textarea (not in a contenteditable editor), so use a modifier combination such as `mod+K`, never a bare key like `/`",
      "To render it inside a panel instead of a portal, three things are needed together. 1) The panel is the containing block of the fixed modal: `position: relative`, `overflow: hidden` and `transform: translateZ(0)`, otherwise the dialog is placed against the viewport. 2) `modalProps={{ withinPortal: false, withOverlay: false, lockScroll: false, yOffset: 16, styles: { content: { \"--modal-content-max-height\": \"100%\" } } }}`: without that variable Mantine caps the dialog at `100dvh` minus the offsets, not at the panel. 3) `maxHeight` only caps the list, so set it to the panel height minus `2 * yOffset` minus the search field and the rule above the list (about 56px in both looks) and minus `footer` if you pass one; prefer a value on a row boundary so the last visible row is not cut in half",
    ],
  },
};

export const changelog: UnitChangelog = {
  updates: [
    {
      name: "CommandPalette",
      description:
        "Docs: the inline palette note says `withinPortal: false` goes inside `modalProps`",
    },
    {
      name: "CommandPalette",
      description:
        "Modern look: one-line rows 36px high (44px on touch) with the description in grey after the name, no gaps between rows, uppercase group labels, a 48px search field with an accent caret, a quiet search icon and an Enter hint, a 600px dialog with a 12px radius, a hairline under the field, and a highlight that fades in 150ms, separate shortcut keys with a hairline ring, and a description that keeps at least 96px next to a long name. Both looks: matched characters are visible on a tinted background instead of an invisible color change; full screen gets a close button; rows are at least 40px on touch; the dialog has a name; with no results the search field drops `aria-controls`, reports `aria-expanded=\"false\"` and a `status` announces it; the highlighted command survives a parent re-render with equal commands; the query clears when the palette opens instead of while it closes; a long name without spaces wraps instead of being clipped. New: `modalProps`, `labels.title`, `labels.close`; 31 --ae-command-palette-* tokens for looks Later fixes: every time the palette opens the first enabled command is highlighted again, also when the results are the same as before; a repeated id in `recentIds` is listed once; `PaletteCommand.shortcut` also takes an array of keys. In the Modern look the `footer` hint bar has 10px 12px padding and draws `ShortcutHint` keys as the same separate key boxes as the rows; the main example shows a footer with key hints. Fix in both looks: keeping the highlighted row in view scrolls only the results list, never the page, so a palette rendered inline on a page no longer pulls the window down to itself when it mounts.",
    },
  ],
  components: ["CommandPalette"],
};

export const heights: UnitHeights = {
  "command-palette": "580px",
  "CommandPalette/basic": "200px",
  "CommandPalette/recent": "540px",
  "CommandPalette/footer": "580px",
  "CommandPalette/query": "560px",
  "CommandPalette/empty": "250px",
  "CommandPalette/long": "500px",
  "CommandPalette/narrow": "600px",
};
