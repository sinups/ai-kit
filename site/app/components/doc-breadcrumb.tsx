"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconChevronRight } from "@tabler/icons-react";
import { normalizePath, SIDEBAR_SECTIONS } from "@/app/data/sidebar";

export function DocBreadcrumb() {
  const pathname = normalizePath(usePathname());
  const section = SIDEBAR_SECTIONS.find(
    (candidate) =>
      candidate.href === pathname || candidate.items.some((item) => item.href === pathname),
  );
  if (!section) return <div className="h-6" />;
  const item = section.items.find((candidate) => candidate.href === pathname);
  const sectionHref = section.href ?? section.items[0]?.href ?? "/docs";

  return (
    <nav
      aria-label="Breadcrumb"
      className="flex h-6 min-w-0 items-center gap-1.5 text-[13px] text-doc-text-muted"
    >
      {sectionHref === pathname ? (
        <span>{section.title}</span>
      ) : (
        <Link href={sectionHref} className="transition-colors hover:text-doc-text">
          {section.title}
        </Link>
      )}
      {item && (
        <>
          <IconChevronRight className="size-3.5 shrink-0 opacity-60" aria-hidden />
          <span className="truncate text-doc-text" aria-current="page">
            {item.label}
          </span>
        </>
      )}
    </nav>
  );
}
