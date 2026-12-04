import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { DocNavButton } from "@/app/components/doc-nav-button";
import { componentIdFromName } from "@/app/data/component-docs";

export const docLinkClass = "doc-link";

export function GuideHeader({
  title,
  description,
  previousHref,
  nextHref,
  children,
}: {
  title: string;
  description: string;
  previousHref?: string;
  nextHref?: string;
  children: ReactNode;
}) {
  return (
    <header className="space-y-2">
      <div className="flex flex-col-reverse items-start gap-3 sm:flex-row sm:items-start sm:justify-between">
        <h1 className="doc-title">{title}</h1>
        <DocNavButton
          title={title}
          description={description}
          installCommand="npm install @sinups/ai-kit @mantine/core @mantine/hooks @tabler/icons-react"
          previousHref={previousHref}
          nextHref={nextHref}
        />
      </div>
      {children}
    </header>
  );
}

export function GuideSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <div id={id} className="space-y-3 scroll-mt-8">
      <h2 className="doc-h2">{title}</h2>
      {children}
    </div>
  );
}

export function P({ children }: { children: ReactNode }) {
  return <p className="doc-p">{children}</p>;
}

export function C({ children }: { children: ReactNode }) {
  return <code className="code-doc">{children}</code>;
}

/** Text with `backticks` rendered as inline code, for copy kept as plain strings in `app/data` */
export function Rich({ text }: { text: string }) {
  return text
    .split("`")
    .map((part, index) => (index % 2 === 1 ? <C key={index}>{part}</C> : <Fragment key={index}>{part}</Fragment>));
}

export function Bullets({ children }: { children: ReactNode }) {
  return <ul className="doc-list">{children}</ul>;
}

/** Link to a component page by its exported name */
export function ComponentLink({ name, children }: { name: string; children?: ReactNode }) {
  return (
    <Link href={`/docs/${componentIdFromName(name)}`} className={docLinkClass}>
      {children ?? <code className="code-doc">{name}</code>}
    </Link>
  );
}

export function DocTable({
  columns,
  rows,
}: {
  columns: string[];
  rows: ReactNode[][];
}) {
  return (
    <div className="overflow-x-auto rounded-xl p-[3px] shadow-[0_0_0_1px_hsl(var(--doc-border))]">
      <table className="w-full min-w-[520px] border-separate border-spacing-0 text-left text-[13px] leading-5">
        <thead>
          <tr className="text-doc-text-muted">
            {columns.map((column) => (
              <th key={column} scope="col" className="h-10 px-3.5 font-medium">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr
              key={rowIndex}
              className="align-top text-doc-text-muted odd:[&>td]:bg-doc-row-stripe [&>td:first-child]:rounded-l-[9px] [&>td:last-child]:rounded-r-[9px]"
            >
              {row.map((cell, cellIndex) => (
                <td key={cellIndex} className="px-3.5 py-3 text-pretty">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
