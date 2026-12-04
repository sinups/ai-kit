'use client';

import { useSyncExternalStore } from 'react';
import { useTheme } from 'next-themes';
import { IconLayoutSidebar, IconMoon, IconSun } from '@tabler/icons-react';
import { GitHubIcon } from '@/app/components/github-icon';
import { GitHubStars } from '@/app/components/github-stars';
import { cn } from '@/lib/utils';

const PILL =
  'inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium transition-colors duration-150';

const SCHEMES = [
  { value: 'light', label: 'Light theme', icon: IconSun },
  { value: 'dark', label: 'Dark theme', icon: IconMoon },
] as const;

const subscribeNever = () => () => {};

export function SchemeSwitch() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false
  );
  return (
    <div
      role="radiogroup"
      aria-label="Color scheme"
      className="flex h-8 items-center gap-0.5 rounded-full bg-doc-hover p-0.5"
    >
      {SCHEMES.map(({ value, label, icon: Icon }) => {
        const active = mounted && resolvedTheme === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={label}
            onClick={() => setTheme(value)}
            className={cn(
              'grid size-7 cursor-pointer place-items-center rounded-full transition-colors duration-150',
              active
                ? 'bg-doc-surface text-doc-text shadow-[0_0_0_1px_var(--doc-card-stroke),0_1px_2px_rgb(0_0_0/0.06)]'
                : 'text-doc-text-muted hover:text-doc-text'
            )}
          >
            <Icon className="size-4" stroke={1.7} />
          </button>
        );
      })}
    </div>
  );
}

export function Topbar({ onOpenSidebar }: { onOpenSidebar?: () => void }) {
  return (
    <div className="flex items-center gap-1">
      {onOpenSidebar && (
        <button
          type="button"
          aria-label="Open sidebar"
          onClick={onOpenSidebar}
          className="-ml-2 grid size-8 cursor-pointer place-items-center rounded-lg text-doc-text-muted transition-colors hover:bg-doc-hover hover:text-doc-text"
        >
          <IconLayoutSidebar className="size-[18px]" stroke={1.6} />
        </button>
      )}
      <div className="flex-1" />
      <SchemeSwitch />
      <a
        href="https://github.com/sinups/ai-kit"
        target="_blank"
        rel="noreferrer"
        aria-label="GitHub repository"
        className={cn(PILL, 'bg-doc-hover text-doc-text hover:bg-doc-hover/80')}
      >
        <GitHubIcon className="size-4" />
        <GitHubStars className="tabular-nums" />
      </a>
      <a
        href="https://www.npmjs.com/package/@sinups/ai-kit"
        target="_blank"
        rel="noreferrer"
        className={cn(PILL, 'bg-doc-text text-doc-panel hover:opacity-90')}
      >
        Install
      </a>
    </div>
  );
}
