"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { IconChevronRight } from "@tabler/icons-react";
import { ComponentPreview } from "@/app/components/component-preview";
import { useNearViewport } from "@/app/components/landing/use-near-viewport";

export type ChangelogRow = {
  name: string;
  href: string;
  description: string;
  meta: string;
};

const VISIBLE_ROWS = 5;

function Shot({ name }: { name: string }) {
  const [ref, near] = useNearViewport<HTMLSpanElement>("400px");
  return (
    <span ref={ref} aria-hidden className="changelog-shot">
      <span inert className="changelog-shot__stage">
        {near && <ComponentPreview name={name} />}
      </span>
    </span>
  );
}

export function ChangelogRows({ rows }: { rows: ChangelogRow[] }) {
  const [open, setOpen] = useState(false);
  const foldId = useId();
  const visible = rows.slice(0, VISIBLE_ROWS);
  const rest = rows.slice(VISIBLE_ROWS);

  return (
    <ul className="changelog-rows" aria-label="In this release">
      {visible.map((row) => (
        <li key={`${row.meta}-${row.name}`}>
          <Link href={row.href} className="changelog-row changelog-row--item">
            <Shot name={row.name} />
            <span className="min-w-0">
              <span className="changelog-row__name">{row.name}</span>
              <span className="changelog-row__desc">{row.description}</span>
            </span>
            <span className="changelog-row__meta">{row.meta}</span>
            <IconChevronRight size={16} stroke={1.75} className="changelog-row__chevron" aria-hidden />
          </Link>
        </li>
      ))}
      {rest.length > 0 && (
        <li>
          <button
            type="button"
            className="changelog-row"
            aria-expanded={open}
            aria-controls={foldId}
            onClick={() => setOpen((value) => !value)}
          >
            <span className="changelog-row__name">{rest.length} more</span>
            <span className="changelog-row__meta">{rest.length} items</span>
            <IconChevronRight size={16} stroke={1.75} className="changelog-row__chevron" aria-hidden />
          </button>
          <div id={foldId} className="changelog-fold" data-open={open || undefined} inert={!open}>
            <ul className="changelog-sub">
              {rest.map((row) => (
                <li key={`${row.meta}-${row.name}`}>
                  <Link href={row.href} className="changelog-sub__link">
                    {row.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </li>
      )}
    </ul>
  );
}
