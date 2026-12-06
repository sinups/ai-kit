"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Group } from "@mantine/core";
import { cn } from "@/lib/utils";

export const noop = () => {};

export const wait = (ms: number) =>
  new Promise<void>((resolve) => window.setTimeout(resolve, ms));

/** A 360px column that stands in for a side widget */
export function NarrowFrame({
  children,
  height,
  className,
}: {
  children: ReactNode;
  height?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mx-auto w-[360px] max-w-full overflow-hidden rounded-lg border border-border bg-[var(--ae-bg)]",
        className,
      )}
      style={height ? { height } : undefined}
    >
      {children}
    </div>
  );
}

/** A full-width card that stands in for a settings page */
export function PreviewControls({
  children,
  justify = "space-between",
}: {
  children: ReactNode;
  justify?: "space-between" | "flex-start" | "flex-end";
}) {
  return (
    <Group justify={justify} gap="xs" wrap="wrap" className="px-4 pt-3 max-sm:px-3">
      {children}
    </Group>
  );
}

export function WideFrame({
  children,
  height,
  className,
  bare = false,
}: {
  children: ReactNode;
  height?: number;
  className?: string;
  bare?: boolean;
}) {
  return (
    <div
      className={cn(
        "w-full overflow-hidden",
        !bare && "rounded-lg border border-border bg-[var(--ae-bg)]",
        className,
      )}
      style={height ? { height } : undefined}
    >
      {children}
    </div>
  );
}

export function ResultBlock({ value }: { value: unknown }) {
  if (value === null || value === undefined) return null;
  return (
    <pre className="mt-3 max-h-48 overflow-auto rounded-md bg-muted px-3 py-2 text-xs text-foreground whitespace-pre-wrap">
      {typeof value === "string" ? value : JSON.stringify(value, null, 2)}
    </pre>
  );
}

const subscribeNever = () => () => {};

/** Renders children only in the browser: previews show relative times and countdowns that differ between the static build and the visit */
export function ClientOnly({ children }: { children: ReactNode }) {
  const mounted = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
  return mounted ? <>{children}</> : null;
}

const VISIBILITY_STEPS = Array.from({ length: 21 }, (_, step) => step / 20);

type SeenState = "waiting" | "shown" | "visitor";

function ownDropdowns(element: HTMLElement): HTMLElement[] {
  return Array.from(element.querySelectorAll<HTMLElement>("[aria-controls]")).flatMap((trigger) => {
    const dropdown = document.getElementById(trigger.getAttribute("aria-controls") ?? "");
    return dropdown ? [dropdown] : [];
  });
}

function isInsidePreview(element: HTMLElement | null, target: EventTarget | null): boolean {
  if (!element || !(target instanceof Node)) {
    return false;
  }
  return element.contains(target) || ownDropdowns(element).some((dropdown) => dropdown.contains(target));
}

export function useOpenWhenSeen(): {
  ref: (element: HTMLDivElement | null) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trapFocus: boolean;
} {
  const [element, setElement] = useState<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(false);
  const [seen, setSeen] = useState<SeenState>("waiting");
  const lastTarget = useRef<EventTarget | null>(null);
  useEffect(() => {
    if (!element || seen !== "waiting") {
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        const room = Math.min(entry.boundingClientRect.height, window.innerHeight);
        if (entry.isIntersecting && entry.intersectionRect.height >= room * 0.9) {
          setOpen(true);
          setSeen("shown");
          observer.disconnect();
        }
      },
      { threshold: VISIBILITY_STEPS },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [element, seen]);
  useEffect(() => {
    if (seen !== "shown") {
      return undefined;
    }
    const remember = (event: Event) => {
      lastTarget.current = event.target;
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      const fromPage = event.target === document.body || event.target === document.documentElement;
      if (event.key === "Escape" && !event.defaultPrevented && fromPage) {
        setSeen("visitor");
        setOpen(false);
      }
    };
    const takeOver = (event: FocusEvent) => {
      if (element && ownDropdowns(element).some((dropdown) => dropdown.contains(event.target as Node))) {
        setSeen("visitor");
      }
    };
    document.addEventListener("pointerdown", remember, true);
    document.addEventListener("keydown", remember, true);
    document.addEventListener("keydown", closeOnEscape);
    document.addEventListener("focusin", takeOver);
    return () => {
      document.removeEventListener("pointerdown", remember, true);
      document.removeEventListener("keydown", remember, true);
      document.removeEventListener("keydown", closeOnEscape);
      document.removeEventListener("focusin", takeOver);
    };
  }, [element, seen]);
  const onOpenChange = useCallback(
    (next: boolean) => {
      if (seen === "shown" && !next && !isInsidePreview(element, lastTarget.current)) {
        return;
      }
      setSeen("visitor");
      setOpen(next);
    },
    [element, seen],
  );
  return { ref: setElement, open, onOpenChange, trapFocus: seen !== "shown" };
}
