"use client";

import { useEffect, useState } from "react";
import { CheckIcon, CopyIcon } from "@/app/components/docs-code-icons";
import { cn } from "@/lib/utils";

export function InstallLine({ command }: { command: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return undefined;
    const timer = window.setTimeout(() => setCopied(false), 1400);
    return () => window.clearTimeout(timer);
  }, [copied]);

  return (
    <div className="flex w-full items-center gap-2 rounded-xl bg-doc-surface p-[3px] shadow-[0_0_0_1px_hsl(var(--doc-border))]">
      <code className="min-w-0 flex-1 truncate rounded-[9px] bg-doc-row-stripe px-4 py-3.5 font-mono text-[12.5px] text-doc-text">
        {command}
      </code>
      <button
        type="button"
        aria-label={copied ? "Copied" : "Copy install command"}
        title={copied ? "Copied" : "Copy install command"}
        onClick={() => {
          navigator.clipboard
            .writeText(command)
            .then(() => setCopied(true))
            .catch(() => {});
        }}
        className="mr-1.5 inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-doc-text-muted transition-colors hover:bg-doc-hover hover:text-doc-text"
      >
        <span className="relative size-3.5">
          <CopyIcon
            className={cn(
              "absolute inset-0 size-3.5 transition-[opacity,transform] duration-200 ease-out",
              copied ? "opacity-0 scale-50" : "opacity-100 scale-100",
            )}
          />
          <CheckIcon
            className={cn(
              "absolute inset-0 size-3.5 transition-[opacity,transform] duration-200 ease-out",
              copied ? "opacity-100 scale-100" : "opacity-0 scale-50",
            )}
          />
        </span>
      </button>
    </div>
  );
}
