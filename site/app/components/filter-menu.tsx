'use client';

import { Menu } from '@mantine/core';
import { IconCheck, IconChevronDown, type Icon as TablerIcon } from '@tabler/icons-react';
import { cn } from '@/lib/utils';

export type FilterOption<T extends string> = { value: T; label: string; count?: number };

export function FilterMenu<T extends string>({
  icon: Icon,
  label,
  heading,
  value,
  options,
  onChange,
  className,
}: {
  icon: TablerIcon;
  label: string;
  heading: string;
  value: T;
  options: FilterOption<T>[];
  onChange: (value: T) => void;
  className?: string;
}) {
  const current = options.find((option) => option.value === value) ?? options[0];
  return (
    <Menu position="bottom-start" offset={6} width={232} radius={12} shadow="md">
      <Menu.Target>
        <button
          type="button"
          className={cn(
            'flex h-8 min-w-0 cursor-pointer items-center gap-2 rounded-lg px-2 text-[13px] leading-[18.571px] text-doc-text transition-colors duration-150 hover:bg-doc-hover',
            className
          )}
        >
          <Icon className="size-4 shrink-0 text-doc-text-muted" stroke={1.6} />
          <span className="font-medium">{label}</span>
          <span className="truncate text-doc-text-subtle">{current?.label}</span>
          <IconChevronDown className="size-3.5 shrink-0 text-doc-text-subtle" />
        </button>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Label>{heading}</Menu.Label>
        {options.map((option) => (
          <Menu.Item
            key={option.value}
            onClick={() => onChange(option.value)}
            rightSection={
              <span className="flex items-center gap-2 text-xs tabular-nums text-doc-text-subtle">
                {option.count}
                {option.value === value && <IconCheck className="size-3.5 text-doc-text" />}
              </span>
            }
          >
            {option.label}
          </Menu.Item>
        ))}
      </Menu.Dropdown>
    </Menu>
  );
}
