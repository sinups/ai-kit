"use client";

import { useSyncExternalStore } from "react";
import { AiKitProvider, type AiKitLook, type AiKitProviderProps } from "@sinups/ai-kit";

const STORAGE_KEY = "ai-kit-docs:look";
const DEFAULT_LOOK: AiKitLook = "modern";

export const SITE_LOOKS: { value: AiKitLook; label: string }[] = [
  { value: "modern", label: "Modern" },
  { value: "default", label: "Default" },
];

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function readLook(): AiKitLook {
  const stored = window.localStorage.getItem(STORAGE_KEY);
  return SITE_LOOKS.find((option) => option.value === stored)?.value ?? DEFAULT_LOOK;
}

function setLook(next: AiKitLook) {
  window.localStorage.setItem(STORAGE_KEY, next);
  listeners.forEach((listener) => listener());
}

export function useSiteLook() {
  const look = useSyncExternalStore(subscribe, readLook, () => DEFAULT_LOOK);
  return { look, setLook };
}

export function SiteKitProvider(props: AiKitProviderProps) {
  const { look } = useSiteLook();
  return <AiKitProvider look={look} {...props} />;
}
