"use client";

import { useCallback, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import { Tabs } from "@base-ui/react/tabs";
import { useTheme } from "next-themes";
import {
  IconCode,
  IconEye,
  IconMoon,
  IconPalette,
  IconRefresh,
  IconSparkles,
  IconSun,
} from "@tabler/icons-react";
import { CheckIcon, CopyIcon } from "@/app/components/docs-code-icons";
import { cn } from "@/lib/utils";
import { FilterMenu } from "@/app/components/filter-menu";
import { SITE_LOOKS, useSiteLook } from "@/app/components/site-look";
import type { PreviewHeight } from "@/app/data/units/types";

type PreviewCodeTabsProps = {
  preview: ReactNode;
  code: ReactNode;
  codeText?: string;
  promptText?: string;
  label?: string;
  resetHotkey?: boolean;
  height?: PreviewHeight;
  align?: "start" | "center" | "end";
  className?: string;
  previewClassName?: string;
};

export function PreviewCodeTabs({
  preview,
  code,
  codeText,
  promptText,
  label,
  resetHotkey = false,
  height: heightByLook = "520px",
  align = "center",
  className,
  previewClassName,
}: PreviewCodeTabsProps) {
  const [value, setValue] = useState<"preview" | "code">("preview");
  const { look, setLook } = useSiteLook();
  const height =
    typeof heightByLook === "string" ? heightByLook : heightByLook[look === "modern" ? "modern" : "default"];
  const [resetKey, setResetKey] = useState(0);
  const reset = useCallback(() => setResetKey((key) => key + 1), []);

  useEffect(() => {
    if (!resetHotkey) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      if (event.key !== "r" && event.key !== "R") return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable='true']")) return;
      reset();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [resetHotkey, reset]);

  return (
    <div
      className={cn(
        "group relative flex flex-col gap-2 [&_[data-slot=preview]]:w-full",
        className,
      )}
    >
      <Tabs.Root
        value={value}
        onValueChange={(v) => setValue(v as "preview" | "code")}
        className="flex flex-col"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1.5 pb-3">
          <Tabs.List
            data-slot="tabs-list"
            aria-label={label ? `${label} preview` : undefined}
            className="relative z-0 flex w-fit items-center gap-0.5 rounded-full bg-doc-muted-bg p-[3px] text-doc-text-muted"
          >
            <Tabs.Tab value="preview" data-slot="tabs-tab" className={TAB_CLASS}>
              <IconEye className="size-3.5" aria-hidden />
              Preview
            </Tabs.Tab>
            <Tabs.Tab value="code" data-slot="tabs-tab" className={TAB_CLASS}>
              <IconCode className="size-3.5" aria-hidden />
              Code
            </Tabs.Tab>
            <Tabs.Indicator
              data-slot="tab-indicator"
              className="absolute bottom-[3px] left-0 -z-10 h-(--active-tab-height) w-(--active-tab-width) translate-x-(--active-tab-left) rounded-full bg-doc-surface shadow-[0_1px_2px_rgb(0_0_0/0.08),0_0_0_0.5px_rgb(0_0_0/0.06)] transition-[width,translate] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
            />
          </Tabs.List>

          <div className="flex flex-wrap items-center gap-2">
            <FilterMenu
              icon={IconPalette}
              label="Style"
              heading="Component style"
              value={look}
              onChange={setLook}
              options={SITE_LOOKS}
            />
            <ToolbarDivider />
            <ThemeSwitch />
            <ToolbarDivider />
            <ToolbarIconButton
              label={resetHotkey ? "Reset preview (R)" : "Reset preview"}
              onClick={reset}
            >
              <IconRefresh className="size-4" aria-hidden />
            </ToolbarIconButton>
            {promptText && (
              <>
                <ToolbarDivider />
                <CopyPromptButton prompt={promptText} />
                <Link
                  href="/docs/ai"
                  title="Connect the MCP server"
                  className="inline-flex h-8 items-center rounded-full bg-doc-surface px-3 text-xs font-semibold text-doc-text shadow-[0_0_0_1px_hsl(var(--doc-border)),0_1px_2px_rgb(0_0_0/0.04)] transition-colors hover:text-doc-text"
                >
                  MCP
                </Link>
              </>
            )}
            {codeText && <CopyCodeButton code={codeText} />}
          </div>
        </div>

        <div
          className="relative isolate overflow-hidden rounded-[18px] bg-doc-preview shadow-[inset_0_0_0_1px_var(--doc-border-soft)]"
          data-tab={value}
        >
          <Tabs.Panel value="preview" data-slot="preview-panel">
            <div
              data-align={align}
              style={{ height }}
              className={cn(
                "flex w-full justify-center overflow-auto p-[45px] data-[align=start]:items-start max-sm:px-6 max-[25rem]:px-3",
                previewClassName,
              )}
            >
              <div key={resetKey} data-slot="preview" className="w-full">
                {preview}
              </div>
            </div>
          </Tabs.Panel>

          <Tabs.Panel value="code" data-slot="code-panel">
            <div
              style={{ height }}
              className="overflow-y-auto bg-doc-surface [&_pre]:!bg-transparent [&_pre]:!m-0 [&_pre]:min-h-full"
            >
              {code}
            </div>
          </Tabs.Panel>
        </div>
      </Tabs.Root>
    </div>
  );
}

const TAB_CLASS =
  "relative flex h-[30px] shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3 text-[13px] font-medium text-doc-text-muted outline-none transition-[color] hover:text-doc-text focus-visible:ring-2 focus-visible:ring-ring data-[active]:text-doc-text";

const ICON_BUTTON_CLASS =
  "inline-flex size-8 cursor-pointer items-center justify-center rounded-full bg-doc-surface text-doc-text-muted shadow-[0_0_0_1px_hsl(var(--doc-border)),0_1px_2px_rgb(0_0_0/0.04)] transition-colors hover:text-doc-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

function ToolbarDivider() {
  return <span aria-hidden className="h-3.5 w-px shrink-0 bg-doc-border" />;
}

function ToolbarIconButton({
  label,
  onClick,
  pressed,
  children,
}: {
  label: string;
  onClick: () => void;
  pressed?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        ICON_BUTTON_CLASS,
        pressed && "text-doc-text",
      )}
    >
      {children}
    </button>
  );
}

const subscribeNothing = () => () => {};

function ThemeSwitch() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribeNothing, () => true, () => false);
  const dark = mounted && resolvedTheme === "dark";

  return (
    <div
      role="radiogroup"
      aria-label="Preview theme"
      className="flex items-center gap-0.5"
    >
      {(
        [
          { id: "light", label: "Light theme", icon: IconSun, active: mounted && !dark },
          { id: "dark", label: "Dark theme", icon: IconMoon, active: dark },
        ] as const
      ).map(({ id, label, icon: Icon, active }) => (
        <button
          key={id}
          type="button"
          role="radio"
          aria-checked={active}
          aria-label={label}
          title={label}
          onClick={() => setTheme(id)}
          className={cn(
            "inline-flex size-7 cursor-pointer items-center justify-center rounded-full text-doc-text-subtle transition-colors hover:text-doc-text",
            active && "bg-doc-muted-bg text-doc-text",
          )}
        >
          <Icon className="size-3.5" aria-hidden />
        </button>
      ))}
    </div>
  );
}

function useCopied(): [boolean, (text: string) => void] {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return undefined;
    const timer = window.setTimeout(() => setCopied(false), 1400);
    return () => window.clearTimeout(timer);
  }, [copied]);
  const copy = useCallback((text: string) => {
    navigator.clipboard
      .writeText(text)
      .then(() => setCopied(true))
      .catch(() => {});
  }, []);
  return [copied, copy];
}

function SwapIcon({ copied, idle }: { copied: boolean; idle: ReactNode }) {
  return (
    <span className="relative inline-flex size-4 items-center justify-center">
      <span
        className={cn(
          "absolute inset-0 transition-[opacity,transform] duration-200 ease-out",
          copied ? "opacity-0 scale-50" : "opacity-100 scale-100",
        )}
      >
        {idle}
      </span>
      <CheckIcon
        className={cn(
          "absolute inset-0 size-4 transition-[opacity,transform] duration-200 ease-out",
          copied ? "opacity-100 scale-100" : "opacity-0 scale-50",
        )}
      />
    </span>
  );
}

export function CopyPromptButton({ prompt }: { prompt: string }) {
  const [copied, copy] = useCopied();
  const label = copied ? "Prompt copied" : "Copy a prompt for your coding agent";
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={() => copy(prompt)}
      className={ICON_BUTTON_CLASS}
    >
      <SwapIcon copied={copied} idle={<IconSparkles className="size-4" aria-hidden />} />
    </button>
  );
}

function CopyCodeButton({ code }: { code: string }) {
  const [copied, copy] = useCopied();
  return (
    <button
      type="button"
      onClick={() => copy(code)}
      aria-label={copied ? "Copied" : "Copy code"}
      className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-doc-text px-3.5 text-[13px] font-medium text-doc-panel shadow-[0_2px_4px_rgb(0_0_0/0.1)] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      <SwapIcon copied={copied} idle={<CopyIcon className="size-4" />} />
      {copied ? "Copied" : "Copy"}
    </button>
  );
}
