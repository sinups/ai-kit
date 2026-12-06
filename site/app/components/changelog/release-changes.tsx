"use client";

import { useId, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { Badge, Chip, Code, Collapse, Group, Spoiler, UnstyledButton } from "@mantine/core";
import { IconChevronDown } from "@tabler/icons-react";
import { SiteKitProvider } from "@/app/components/site-look";
import type {
  ChangeKind,
  ChangelogComponent,
  ChangelogEntry,
  ChangelogReleaseView,
  ChangelogSection,
} from "@/app/data/changelog";
import styles from "./changelog.module.css";

const KIND_LABEL: Record<ChangeKind, string> = {
  new: "New",
  fix: "Fix",
  default: "Default look",
  modern: "Modern look",
  deprecated: "Deprecated",
  docs: "Docs",
  refactor: "Refactor",
};

const KIND_COLOR: Record<ChangeKind, string> = {
  new: "blue",
  fix: "green",
  default: "orange",
  modern: "violet",
  deprecated: "red",
  docs: "gray",
  refactor: "gray",
};

const KINDS = Object.keys(KIND_LABEL) as ChangeKind[];

const VISIBLE_POINTS = 6;
const VISIBLE_COMPONENTS = 12;
const VISIBLE_ENTRIES = 3;

type Filter = ChangeKind | "all";

function hrefOf(name: string, ids: Record<string, string>): string | undefined {
  return ids[name] ? `/docs/${ids[name]}` : undefined;
}

function Kinds({ kinds }: { kinds: ChangeKind[] }) {
  if (kinds.length === 0) return null;
  return (
    <Group gap={6} component="span" className={styles.kinds}>
      {kinds.map((kind) => (
        <Badge key={kind} component="span" variant="dot" color={KIND_COLOR[kind]} size="sm" radius="sm">
          {KIND_LABEL[kind]}
        </Badge>
      ))}
    </Group>
  );
}

function withCode(text: string): ReactNode[] {
  return text.split(/`([^`]+)`/).map((part, index) =>
    index % 2 === 1 ? (
      <Code key={index} className={styles.code}>
        {part}
      </Code>
    ) : (
      part
    ),
  );
}

function EntryText({ entry }: { entry: ChangelogEntry }) {
  return (
    <>
      <Kinds kinds={entry.kinds} />
      <Spoiler
        maxHeight={66}
        showLabel="Read more"
        hideLabel="Show less"
        classNames={{ control: styles.spoilerControl }}
        className={styles.entryText}
      >
        {withCode(entry.text)}
      </Spoiler>
    </>
  );
}

function Toggle({
  open,
  controls,
  onClick,
  children,
}: {
  open: boolean;
  controls: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <UnstyledButton className={styles.toggle} aria-expanded={open} aria-controls={controls} onClick={onClick}>
      {children}
      <IconChevronDown size={14} className={styles.toggleIcon} data-open={open || undefined} aria-hidden />
    </UnstyledButton>
  );
}

function Folded<T>({
  items,
  visible,
  render,
  more,
}: {
  items: T[];
  visible: number;
  render: (items: T[]) => ReactNode;
  more: (hidden: number) => string;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const head = items.slice(0, visible);
  const rest = items.slice(visible);
  return (
    <>
      {render(head)}
      {rest.length > 0 && (
        <>
          <Collapse expanded={open} id={id}>
            {render(rest)}
          </Collapse>
          <Toggle open={open} controls={id} onClick={() => setOpen((value) => !value)}>
            {open ? "Show less" : more(rest.length)}
          </Toggle>
        </>
      )}
    </>
  );
}

function ComponentChanges({ item, href }: { item: ChangelogComponent; href?: string }) {
  return (
    <li className={styles.component}>
      <div className={styles.componentHead}>
        {href ? (
          <Link href={href} className={styles.componentName}>
            {item.name}
          </Link>
        ) : (
          <span className={styles.componentName}>{item.name}</span>
        )}
        {item.entries.length > 1 && <span className={styles.count}>{item.entries.length} changes</span>}
      </div>
      {item.entries.length === 1 ? (
        <div className={styles.single}>
          <EntryText entry={item.entries[0]} />
        </div>
      ) : (
        <Folded
          items={item.entries}
          visible={VISIBLE_ENTRIES}
          more={(hidden) => `${hidden} more ${hidden === 1 ? "change" : "changes"} to ${item.name}`}
          render={(entries) => (
            <ul className={styles.entries}>
              {entries.map((entry) => (
                <li key={entry.text} className={styles.entry}>
                  <EntryText entry={entry} />
                </li>
              ))}
            </ul>
          )}
        />
      )}
    </li>
  );
}

function Updated({ sections, ids }: { sections: ChangelogSection<ChangelogComponent>[]; ids: Record<string, string> }) {
  const [filter, setFilter] = useState<Filter>("all");
  const all = useMemo(() => sections.flatMap((section) => section.items), [sections]);
  const counts = useMemo(
    () =>
      Object.fromEntries(
        KINDS.map((kind) => [kind, all.filter((item) => item.entries.some((entry) => entry.kinds.includes(kind))).length]),
      ) as Record<ChangeKind, number>,
    [all],
  );
  const shown = sections
    .map((section) => ({
      ...section,
      items:
        filter === "all"
          ? section.items
          : section.items
              .map((item) => ({ ...item, entries: item.entries.filter((entry) => entry.kinds.includes(filter)) }))
              .filter((item) => item.entries.length > 0),
    }))
    .filter((section) => section.items.length > 0);
  const withFilter = all.length > 8;

  return (
    <>
      {withFilter && (
        <Chip.Group value={filter} onChange={(value) => setFilter(value as Filter)}>
          <Group gap={6} className={styles.filter} role="group" aria-label="Show changes of one kind">
            <Chip value="all" size="xs" variant="outline">
              All {all.length}
            </Chip>
            {KINDS.filter((kind) => counts[kind] > 0).map((kind) => (
              <Chip key={kind} value={kind} size="xs" variant="outline">
                {KIND_LABEL[kind]} {counts[kind]}
              </Chip>
            ))}
          </Group>
        </Chip.Group>
      )}
      <Folded
        key={filter}
        items={shown}
        visible={withFilter ? 2 : shown.length}
        more={(hidden) =>
          `Show ${hidden} more ${hidden === 1 ? "group" : "groups"} (${shown
            .slice(2)
            .reduce((sum, section) => sum + section.items.length, 0)} components)`
        }
        render={(part) =>
          part.map((section) => (
            <section key={section.title} className={styles.group}>
              <h4 className={styles.groupTitle}>{section.title}</h4>
              <ul className={styles.components}>
                {section.items.map((item) => (
                  <ComponentChanges key={item.name} item={item} href={hrefOf(item.name, ids)} />
                ))}
              </ul>
            </section>
          ))
        }
      />
    </>
  );
}

function Added({ sections, ids, descriptions }: {
  sections: ChangelogSection<string>[];
  ids: Record<string, string>;
  descriptions: Record<string, string>;
}) {
  const total = sections.reduce((sum, section) => sum + section.items.length, 0);
  const brief = total <= VISIBLE_COMPONENTS;
  const renderSection = (section: ChangelogSection<string>) => (
    <section key={section.title} className={styles.group}>
      {sections.length > 1 && <h4 className={styles.groupTitle}>{section.title}</h4>}
      <ul className={brief ? styles.addedList : styles.addedGrid}>
        {section.items.map((name) => {
          const href = hrefOf(name, ids);
          return (
            <li key={name} className={styles.added}>
              {href ? (
                <Link href={href} className={styles.addedName}>
                  {name}
                </Link>
              ) : (
                <span className={styles.addedName}>{name}</span>
              )}
              {brief && descriptions[name] && <span className={styles.addedDesc}>{descriptions[name]}</span>}
            </li>
          );
        })}
      </ul>
    </section>
  );
  return (
    <Folded
      items={sections}
      visible={brief ? sections.length : 3}
      more={(hidden) =>
        `Show ${sections.slice(3).reduce((sum, section) => sum + section.items.length, 0)} more in ${hidden} ${hidden === 1 ? "group" : "groups"}`
      }
      render={(part) => part.map(renderSection)}
    />
  );
}

export function ReleaseChanges({
  release,
  ids,
  descriptions,
}: {
  release: ChangelogReleaseView;
  ids: Record<string, string>;
  descriptions: Record<string, string>;
}) {
  const addedCount = release.added.reduce((sum, section) => sum + section.items.length, 0);
  return (
    <SiteKitProvider>
      <div className={styles.body}>
        {release.points.length > 0 && (
          <section className={styles.part}>
            <h3 className={styles.partTitle}>
              {release.pointsTitle} <span className={styles.count}>{release.points.length}</span>
            </h3>
            <Folded
              items={release.points}
              visible={VISIBLE_POINTS}
              more={(hidden) => `Show ${hidden} more`}
              render={(points) => (
                <ul className={styles.entries}>
                  {points.map((entry) => (
                    <li key={entry.text} className={styles.entry}>
                      <EntryText entry={entry} />
                    </li>
                  ))}
                </ul>
              )}
            />
          </section>
        )}
        {addedCount > 0 && (
          <section className={styles.part}>
            <h3 className={styles.partTitle}>
              New components <span className={styles.count}>{addedCount}</span>
            </h3>
            <Added sections={release.added} ids={ids} descriptions={descriptions} />
          </section>
        )}
        {release.updatedCount > 0 && (
          <section className={styles.part}>
            <h3 className={styles.partTitle}>
              Updated components <span className={styles.count}>{release.updatedCount}</span>
            </h3>
            <Updated sections={release.updated} ids={ids} />
          </section>
        )}
      </div>
    </SiteKitProvider>
  );
}

export function ReleaseTags({ tags }: { tags: string[] }) {
  return (
    <SiteKitProvider>
      <Group gap={6} className={styles.tags} role="list" aria-label="Tags">
        {tags.map((tag) => (
          <Badge
            key={tag}
            role="listitem"
            variant={tag === "Breaking" ? "light" : "default"}
            color={tag === "Breaking" ? "red" : "gray"}
            size="sm"
            radius="sm"
          >
            {tag}
          </Badge>
        ))}
      </Group>
    </SiteKitProvider>
  );
}
