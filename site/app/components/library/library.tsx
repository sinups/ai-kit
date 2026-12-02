'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { IconBooks, IconCheck, IconCopy, IconPalette } from '@tabler/icons-react';
import { ComponentPreview } from '@/app/components/component-preview';
import { FilterMenu } from '@/app/components/filter-menu';
import { useNearViewport } from '@/app/components/landing/use-near-viewport';
import { SITE_LOOKS, useSiteLook } from '@/app/components/site-look';
import { componentIdFromName } from '@/app/data/component-docs';
import { SIDEBAR_SECTIONS } from '@/app/data/sidebar';
import { cn } from '@/lib/utils';

const ALL = 'all';

const SECTIONS = SIDEBAR_SECTIONS.filter((section) => section.components);

const ITEMS = SECTIONS.flatMap((section) =>
  section.items.map((item) => ({ name: item.label, section: section.title, href: item.href }))
);

function formatLabel(label: string) {
  return label
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .trim();
}

function CopyImportButton({ name }: { name: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      aria-label={`Copy import for ${name}`}
      onClick={() => {
        void navigator.clipboard.writeText(`import { ${name} } from "@sinups/ai-kit";`);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1400);
      }}
      className="relative z-10 grid size-8 shrink-0 cursor-pointer place-items-center rounded-full bg-doc-surface text-doc-text-muted shadow-[0_0_0_1px_var(--doc-card-stroke),0_1px_2px_rgb(0_0_0/0.05)] transition-colors hover:text-doc-text"
    >
      <IconCopy
        className={cn(
          'absolute size-4 transition-all duration-200',
          copied ? 'scale-60 opacity-0 blur-[2px]' : 'opacity-100'
        )}
        stroke={1.6}
      />
      <IconCheck
        className={cn(
          'absolute size-4 transition-all duration-200',
          copied ? 'opacity-100' : 'scale-60 opacity-0 blur-[2px]'
        )}
        stroke={1.8}
      />
    </button>
  );
}

const STAGE_WIDTH = 520;
const STAGE_GUTTER = 28;

function useFitScale<T extends HTMLElement, S extends HTMLElement>(width: number, gutter: number) {
  const ref = useRef<T>(null);
  const contentRef = useRef<S>(null);
  const [scale, setScale] = useState(0.6);
  useEffect(() => {
    const element = ref.current;
    const content = contentRef.current;
    if (!element || !content) return undefined;
    const measure = () => {
      const height = Math.max(content.scrollHeight, 1);
      setScale(
        Math.min(1, (element.clientWidth - gutter * 2) / width, (element.clientHeight - gutter * 2) / height),
      );
    };
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    observer.observe(content);
    measure();
    return () => observer.disconnect();
  }, [width, gutter]);
  return [ref, contentRef, scale] as const;
}

function LibraryCard({
  name,
  section,
  href,
  description,
}: {
  name: string;
  section: string;
  href: string;
  description?: string;
}) {
  const [ref, near] = useNearViewport<HTMLDivElement>('600px');
  const [stageRef, contentRef, scale] = useFitScale<HTMLDivElement, HTMLDivElement>(STAGE_WIDTH, STAGE_GUTTER);
  return (
    <div
      ref={ref}
      className="group relative flex flex-col rounded-[14px] bg-doc-surface p-1.5 shadow-[0_0_0_1px_var(--doc-card-stroke)] transition-shadow duration-200 hover:shadow-[0_0_0_1px_var(--doc-card-stroke),0_4px_12px_-6px_rgb(0_0_0/0.09)]"
    >
      <div
        ref={stageRef}
        className="relative h-[300px] overflow-hidden rounded-[10px] bg-doc-preview shadow-[inset_0_0_0_1px_var(--doc-card-stroke)]"
      >
        <div
          ref={contentRef}
          inert
          data-library-stage=""
          style={{ transform: `translate(-50%, -50%) scale(${scale})` }}
          className="pointer-events-none flex items-center justify-center"
        >
          {near && <ComponentPreview name={name} />}
        </div>
      </div>
      <div className="flex items-center gap-3 px-3 pb-2 pt-3">
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center gap-2">
            <Link
              href={href}
              className="truncate text-[15px] font-medium leading-6 text-doc-text after:absolute after:inset-0 after:rounded-[14px]"
            >
              {formatLabel(name)}
            </Link>
            <span className="shrink-0 rounded-full bg-doc-hover px-2 text-[11px] leading-5 text-doc-text-muted">
              {section}
            </span>
          </div>
          {description && (
            <p className="truncate text-[13px] leading-5 text-doc-text-muted">{description}</p>
          )}
        </div>
        <CopyImportButton name={name} />
      </div>
    </div>
  );
}

export function Library({ descriptions }: { descriptions: Record<string, string> }) {
  const [section, setSection] = useState<string>(ALL);
  const { look, setLook } = useSiteLook();
  const items = section === ALL ? ITEMS : ITEMS.filter((item) => item.section === section);

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2 pt-10">
        <h1 className="max-w-[640px]">Agent UI for Mantine apps – chat, tools, approvals.</h1>
        <p className="text-base leading-6 text-doc-text-muted">
          {ITEMS.length} components, one package, light and dark.
        </p>
      </header>
      <div className="-mx-2 flex flex-wrap items-center gap-1">
        <FilterMenu
          icon={IconBooks}
          label="Section"
          heading="Show components from"
          value={section}
          onChange={setSection}
          options={[
            { value: ALL, label: 'All', count: ITEMS.length },
            ...SECTIONS.map((group) => ({
              value: group.title,
              label: group.title,
              count: group.items.length,
            })),
          ]}
        />
        <FilterMenu
          icon={IconPalette}
          label="Style"
          heading="Component style"
          value={look}
          onChange={setLook}
          options={SITE_LOOKS}
        />
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 min-[1900px]:grid-cols-4">
        {items.map((item) => (
          <LibraryCard
            key={item.name}
            name={item.name}
            section={item.section}
            description={descriptions[item.name]}
            href={`/docs/${componentIdFromName(item.name)}`}
          />
        ))}
      </div>
    </div>
  );
}
