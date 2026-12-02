"use client";

import { IconSearch } from "@tabler/icons-react";
import { useSearch } from "@/app/components/search-context";

export function SearchTrigger() {
  const { setOpen } = useSearch();

  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      aria-label="Search documentation"
      className="relative w-full rounded-lg h-8 pl-2.5 pr-12 text-left text-[13px] bg-doc-surface shadow-[0_0_0_1px_var(--doc-hover)] cursor-pointer flex items-center gap-2 transition-shadow hover:shadow-[0_0_0_1px_rgb(0_0_0/0.12)] dark:hover:shadow-[0_0_0_1px_rgb(255_255_255/0.14)]"
    >
      <IconSearch className="size-4 shrink-0 text-doc-text-muted" stroke={1.6} />
      <span className="text-doc-text-subtle">Search...</span>
      <kbd className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex h-[18px] select-none items-center gap-0.5 rounded-[5px] bg-doc-hover px-1.5 text-[11px] text-doc-text-muted">
        <svg
          width="10"
          height="10"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M18 3a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3H6a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3V6a3 3 0 0 0-3-3 3 3 0 0 0-3 3 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 3 3 0 0 0-3-3z" />
        </svg>
        K
      </kbd>
    </button>
  );
}
