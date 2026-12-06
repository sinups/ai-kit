"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";
import { Button, Code, Group, Stack, Text } from "@mantine/core";
import {
  IconArchive,
  IconBolt,
  IconBrain,
  IconFileExport,
  IconMessagePlus,
  IconMoon,
  IconPlug,
  IconRobot,
  IconSettings,
  IconTrash,
} from "@tabler/icons-react";
import { useMediaQuery } from "@mantine/hooks";
import { CommandPalette, ShortcutHint, type PaletteCommand } from "@sinups/ai-kit";
import { noop } from "../frames";

const COMMANDS: PaletteCommand[] = [
  { id: "new-chat", label: "New chat", description: "Start a conversation", group: "Chat", icon: <IconMessagePlus size={16} />, shortcut: "mod+N" },
  { id: "clear", label: "Clear conversation", group: "Chat", icon: <IconTrash size={16} />, keywords: ["reset", "wipe"] },
  { id: "export", label: "Export transcript", description: "Available after the first message", group: "Chat", icon: <IconFileExport size={16} />, disabled: true },
  { id: "switch-agent", label: "Switch agent", description: "Choose another agent profile", group: "Agents", icon: <IconRobot size={16} />, shortcut: "mod+shift+A" },
  { id: "model", label: "Change model", description: "Opus, Sonnet or Haiku", group: "Agents", icon: <IconBrain size={16} /> },
  { id: "mcp", label: "Manage MCP servers", group: "Settings", icon: <IconPlug size={16} />, keywords: ["tools", "connectors"] },
  { id: "theme", label: "Toggle dark theme", group: "Settings", icon: <IconMoon size={16} />, shortcut: "mod+J" },
  { id: "settings", label: "Open settings", description: "Models, tools and permissions", group: "Settings", icon: <IconSettings size={16} />, shortcut: "mod+," },
];

const LONG_COMMANDS: PaletteCommand[] = [
  ...COMMANDS,
  {
    id: "long",
    label: "Re-run the last failed tool call with the same arguments and a longer timeout",
    description: "Retries bash, edit and search calls that ended with an error in this conversation",
    group: "Tools",
    icon: <IconBolt size={16} />,
    shortcut: "mod+shift+R",
  },
  { id: "archive-all", label: "Archive every conversation older than thirty days", group: "Chat", icon: <IconArchive size={16} /> },
  ...Array.from({ length: 8 }, (_, index) => ({
    id: `skill-${index}`,
    label: `Run skill ${["review", "deploy", "triage", "release", "summarize", "translate", "lint", "benchmark"][index]}`,
    group: "Skills",
    icon: <IconBolt size={16} />,
  })),
];

const INLINE_FULL_SCREEN = { "--modal-content-height": "100%" } as CSSProperties;
const INLINE_FRAMED = { "--modal-content-max-height": "100%" } as CSSProperties;
const INLINE_Y_OFFSET = 16;
const SEARCH_FIELD_HEIGHT = 56;

const inlineModal = {
  withinPortal: false,
  withOverlay: false,
  lockScroll: false,
  trapFocus: false,
  returnFocus: false,
  closeOnClickOutside: false,
  closeOnEscape: false,
  transitionProps: { duration: 0 },
  yOffset: INLINE_Y_OFFSET,
  xOffset: 16,
  zIndex: 1,
};

function useTypedQuery(query: string | undefined) {
  const frameRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!query) return;
    let frame = 0;
    let attempts = 0;
    const type = () => {
      const input = frameRef.current?.querySelector<HTMLInputElement>('input[role="combobox"]');
      if (!input) {
        attempts += 1;
        if (attempts < 30) frame = window.requestAnimationFrame(type);
        return;
      }
      const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
      setValue?.call(input, query);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    };
    frame = window.requestAnimationFrame(type);
    return () => window.cancelAnimationFrame(frame);
  }, [query]);
  return frameRef;
}

function footerSpace(frame: HTMLElement): number {
  const hint = frame.querySelector<HTMLElement>("[data-palette-hints]");
  const footer = hint?.parentElement;
  const rule = footer?.previousElementSibling;
  if (!footer) {
    return 0;
  }
  return Math.ceil(
    footer.getBoundingClientRect().height + (rule ? rule.getBoundingClientRect().height : 0),
  );
}

function fitToRows(frame: HTMLElement, budget: number): number {
  const list = frame.querySelector<HTMLElement>('[role="listbox"]');
  if (!list) {
    return budget;
  }
  budget -= footerSpace(frame);
  const top = list.getBoundingClientRect().top;
  const padding = parseFloat(getComputedStyle(list).paddingBottom) || 0;
  const bottoms = [...list.querySelectorAll('[role="option"]')].map(
    (option) => option.getBoundingClientRect().bottom - top + padding,
  );
  const fitting = bottoms.filter((bottom) => bottom <= budget);
  if (fitting.length === bottoms.length || fitting.length === 0) {
    return budget;
  }
  return Math.floor(Math.max(...fitting));
}

function useRowAlignedHeight(
  frameRef: RefObject<HTMLDivElement | null>,
  budget: number,
  frameHeight: number,
  filled: boolean,
) {
  const [fitted, setFitted] = useState({ list: budget, frame: frameHeight });
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) {
      return undefined;
    }
    let list: Element | null = null;
    const update = (next: { list: number; frame: number }) =>
      setFitted((current) =>
        current.list === next.list && current.frame === next.frame ? current : next,
      );
    const fit = () => {
      if (!filled) {
        update({ list: fitToRows(frame, budget), frame: frameHeight });
        return;
      }
      const offset = list
        ? Math.ceil(list.getBoundingClientRect().top - frame.getBoundingClientRect().top)
        : 0;
      const rows = fitToRows(frame, frameHeight - offset);
      update({ list: budget, frame: list ? offset + rows + footerSpace(frame) : frameHeight });
    };
    const resize = new ResizeObserver(fit);
    const follow = () => {
      const next = frame.querySelector('[role="listbox"]');
      if (next !== list) {
        if (list) {
          resize.unobserve(list);
        }
        list = next;
        if (list) {
          resize.observe(list);
        }
      }
      fit();
    };
    const mutations = new MutationObserver(follow);
    mutations.observe(frame, { childList: true, subtree: true });
    follow();
    return () => {
      mutations.disconnect();
      resize.disconnect();
    };
  }, [frameRef, budget, frameHeight, filled]);
  return fitted;
}

function PaletteHints() {
  return (
    <Group data-palette-hints justify="space-between" wrap="nowrap" gap="sm">
      <Group gap={6} wrap="nowrap" miw={0}>
        <ShortcutHint keys={["up", "down"]} keysLabel="Up and Down arrows" />
        <Text span inherit truncate="end">
          to move
        </Text>
        <ShortcutHint keys="enter" />
        <Text span inherit truncate="end">
          to run
        </Text>
      </Group>
      <Group gap={6} wrap="nowrap" className="shrink-0">
        <ShortcutHint keys="mod+K" />
        <Text span inherit>
          to open
        </Text>
      </Group>
    </Group>
  );
}

function InlinePalette({
  height,
  query,
  commands = COMMANDS,
  recentIds,
  fullScreen,
  maxHeight,
  narrow = false,
  footer,
}: {
  height: number;
  query?: string;
  commands?: PaletteCommand[];
  recentIds?: string[];
  fullScreen?: boolean;
  maxHeight?: number;
  narrow?: boolean;
  footer?: ReactNode;
}) {
  const frameRef = useTypedQuery(query);
  const narrowViewport = useMediaQuery("(max-width: 36em)") ?? false;
  const touch = useMediaQuery("(hover: none)") ?? false;
  const filled = fullScreen ?? narrowViewport;
  const fitted = useRowAlignedHeight(
    frameRef,
    maxHeight ?? height - 2 * INLINE_Y_OFFSET - SEARCH_FIELD_HEIGHT,
    height,
    filled,
  );
  const [last, setLast] = useState<string | null>(null);
  return (
    <Stack gap="xs" className="w-full">
      <div
        ref={frameRef}
        className={
          narrow
            ? "relative mx-auto w-[360px] max-w-full overflow-hidden rounded-lg border border-border [transform:translateZ(0)]"
            : "relative w-full overflow-hidden [transform:translateZ(0)]"
        }
        style={{ height: fitted.frame }}
      >
        <CommandPalette
          opened
          onClose={noop}
          commands={commands}
          recentIds={recentIds}
          maxHeight={fitted.list}
          onSelect={(command) => setLast(command.label)}
          footer={touch ? undefined : footer}
          modalProps={{
            ...inlineModal,
            fullScreen: filled,
            styles: { content: filled ? INLINE_FULL_SCREEN : INLINE_FRAMED },
          }}
        />
      </div>
      {last && (
        <Text size="sm" ta="center">
          Ran <Code>{last}</Code>
        </Text>
      )}
    </Stack>
  );
}

function HotkeyPalette() {
  const [opened, setOpened] = useState(false);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const [last, setLast] = useState<string | null>(null);
  return (
    <Stack align="center" gap="sm" className="w-full">
      <Group gap="xs">
        <Button variant="default" onClick={() => setOpened(true)}>
          Open palette
        </Button>
        <ShortcutHint keys="mod+K" />
      </Group>
      {last && (
        <Text size="sm">
          Ran <Code>{last}</Code>
        </Text>
      )}
      <CommandPalette
        opened={opened}
        onOpen={() => setOpened(true)}
        onClose={() => setOpened(false)}
        hotkey="mod+K"
        commands={COMMANDS}
        recentIds={recentIds}
        onSelect={(command) => {
          setLast(command.label);
          setRecentIds((ids) => [command.id, ...ids.filter((id) => id !== command.id)].slice(0, 3));
        }}
      />
    </Stack>
  );
}

export function renderCommandPalettePreview(previewId: string): ReactNode | undefined {
  switch (previewId) {
    case "CommandPalette":
      return <InlinePalette height={490} recentIds={["theme", "new-chat"]} footer={<PaletteHints />} />;
    case "CommandPalette/basic":
      return <HotkeyPalette />;
    case "CommandPalette/recent":
      return <InlinePalette height={450} recentIds={["mcp", "new-chat"]} />;
    case "CommandPalette/query":
      return <InlinePalette height={470} query="set" />;
    case "CommandPalette/empty":
      return <InlinePalette height={160} query="deploy to staging" />;
    case "CommandPalette/long":
      return <InlinePalette height={410} commands={LONG_COMMANDS} maxHeight={320} />;
    case "CommandPalette/footer":
      return <InlinePalette height={490} recentIds={["mcp"]} footer={<PaletteHints />} />;
    case "CommandPalette/narrow":
      return <InlinePalette height={510} narrow fullScreen recentIds={["theme"]} />;
    default:
      return undefined;
  }
}
