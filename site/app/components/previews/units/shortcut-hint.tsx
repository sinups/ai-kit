"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import {
  ActionIcon,
  Button,
  Divider,
  Group,
  Menu,
  SegmentedControl,
  Stack,
  Text,
  Tooltip,
} from "@mantine/core";
import { IconChevronUp } from "@tabler/icons-react";
import { ShortcutHint, type ShortcutPlatform } from "@sinups/ai-kit";
import { NarrowFrame } from "@/app/components/previews/frames";

const SHORTCUTS = [
  { label: "Search runs and files", keys: "mod+K" },
  { label: "New task", keys: "C" },
  { label: "Run the agent", keys: "mod+enter" },
  { label: "Stop the run", keys: "mod+." },
  { label: "Approve and continue", keys: "mod+shift+A" },
  { label: "Close the panel", keys: "esc" },
];

const PLATFORMS: { label: string; value: ShortcutPlatform }[] = [
  { label: "macOS", value: "mac" },
  { label: "Windows", value: "other" },
];

const SIZES = ["xs", "sm", "md"] as const;

const EYEBROW = {
  fontSize: "var(--ae-eyebrow-font-size)",
  letterSpacing: "var(--ae-eyebrow-letter-spacing)",
  textTransform: "var(--ae-eyebrow-transform)" as CSSProperties["textTransform"],
} satisfies CSSProperties;

const QUIET_HINT = { "--ae-shortcut-hint-color": "currentColor" } as CSSProperties;

function ShortcutListPreview() {
  const [platform, setPlatform] = useState<ShortcutPlatform>("mac");
  return (
    <NarrowFrame>
      <Group justify="space-between" wrap="nowrap" gap="xs" px="md" h={48}>
        <Text size="xs" c="dimmed" fw={500} truncate style={EYEBROW}>
          Shortcuts
        </Text>
        <SegmentedControl
          size="xs"
          flex="none"
          aria-label="Platform"
          data={PLATFORMS}
          value={platform}
          onChange={(value) => setPlatform(value as ShortcutPlatform)}
        />
      </Group>
      <Divider />
      <Stack gap={0} py={4} c="var(--ae-fg)">
        {SHORTCUTS.map((shortcut) => (
          <Group
            key={shortcut.label}
            justify="space-between"
            wrap="nowrap"
            gap="sm"
            px="md"
            mih={40}
          >
            <Text size="sm" truncate>
              {shortcut.label}
            </Text>
            <ShortcutHint keys={shortcut.keys} platform={platform} />
          </Group>
        ))}
      </Stack>
      <Divider />
      <Group gap={6} wrap="nowrap" px="md" h={44} c="dimmed">
        <Text size="sm" c="inherit">
          Press
        </Text>
        <ShortcutHint keys="?" style={QUIET_HINT} />
        <Text size="sm" c="inherit" truncate>
          anytime to open this list
        </Text>
      </Group>
    </NarrowFrame>
  );
}

function PlatformsPreview() {
  return (
    <Stack gap="md" align="center">
      <ShortcutHint keys="mod+shift+P" platform="mac" label="macOS" />
      <ShortcutHint keys="mod+shift+P" platform="other" label="Windows and Linux" />
      <ShortcutHint keys={["alt", "up"]} platform="mac" label="Keys as an array" />
    </Stack>
  );
}

function SizesPreview() {
  return (
    <Group gap="xl" justify="center" align="center">
      {SIZES.map((size) => (
        <ShortcutHint key={size} keys="mod+enter" platform="mac" size={size} label={size} />
      ))}
    </Group>
  );
}

function TooltipPreview() {
  return (
    <Group justify="center" h={88} align="flex-start">
      <Tooltip
        opened
        withArrow
        withinPortal={false}
        position="bottom"
        label={<ShortcutHint keys="K" label="Previous file" />}
      >
        <ActionIcon variant="default" aria-label="Previous file" aria-keyshortcuts="K">
          <IconChevronUp size={14} />
        </ActionIcon>
      </Tooltip>
    </Group>
  );
}

function MenuPreview() {
  return (
    <Stack align="center" h={200} justify="flex-start">
      <Menu defaultOpened position="bottom" width={240} withinPortal={false} trapFocus={false}>
        <Menu.Target>
          <Button variant="default">Conversation</Button>
        </Menu.Target>
        <Menu.Dropdown>
          <Menu.Item rightSection={<ShortcutHint keys="mod+N" platform="mac" />}>
            New conversation
          </Menu.Item>
          <Menu.Item rightSection={<ShortcutHint keys="mod+shift+C" platform="mac" />}>
            Copy last answer
          </Menu.Item>
          <Menu.Item rightSection={<ShortcutHint keys="mod+backspace" platform="mac" />}>
            Clear
          </Menu.Item>
        </Menu.Dropdown>
      </Menu>
    </Stack>
  );
}

function InlinePreview() {
  return (
    <Group gap={6} justify="center" wrap="wrap">
      <Text size="sm">Press</Text>
      <ShortcutHint keys="esc" />
      <Text size="sm">to close, or</Text>
      <ShortcutHint keys="mod+enter" platform="mac" />
      <Text size="sm">to send</Text>
    </Group>
  );
}

function LongPreview() {
  return (
    <NarrowFrame className="p-3">
      <Stack gap="xs">
        <Group justify="space-between" wrap="nowrap" gap="sm">
          <Text size="sm" truncate>
            Delete every message after the selected one in this conversation
          </Text>
          <ShortcutHint keys="mod+alt+shift+backspace" platform="other" />
        </Group>
        <Group justify="space-between" wrap="nowrap" gap="sm">
          <Text size="sm" truncate>
            Next page of results
          </Text>
          <ShortcutHint keys="ctrl+pagedown" platform="other" />
        </Group>
        <Group justify="space-between" wrap="nowrap" gap="sm">
          <Text size="sm" truncate>
            Zoom in
          </Text>
          <ShortcutHint keys="mod++" platform="other" />
        </Group>
      </Stack>
    </NarrowFrame>
  );
}

export function renderShortcutHintPreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "ShortcutHint":
    case "ShortcutHint/list":
      return <ShortcutListPreview />;
    case "ShortcutHint/basic":
      return <PlatformsPreview />;
    case "ShortcutHint/sizes":
      return <SizesPreview />;
    case "ShortcutHint/tooltip":
      return <TooltipPreview />;
    case "ShortcutHint/menu":
      return <MenuPreview />;
    case "ShortcutHint/inline":
      return <InlinePreview />;
    case "ShortcutHint/long":
      return <LongPreview />;
    default:
      return undefined;
  }
}
