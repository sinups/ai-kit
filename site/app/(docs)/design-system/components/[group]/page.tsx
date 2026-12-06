import Link from "next/link";
import { notFound } from "next/navigation";
import { TokenTables } from "@/app/components/design-system/token-table";
import { DocPageShell } from "@/app/components/doc-page-shell";
import { COMPONENT_TOKEN_SECTIONS, getComponentTokenSection } from "@/app/data/design-system-components";
import { tokenFallback } from "@/app/lib/token-fallbacks";
import { buildPageMetadata } from "@/app/utils/page-metadata";

export const dynamicParams = false;

export function generateStaticParams() {
  return COMPONENT_TOKEN_SECTIONS.map((section) => ({ group: section.slug }));
}

function leadOf(title: string, count: number, components: number): string {
  return `${count} tokens of ${components} ${title} components. Each is read only by its component, as var(--ae-<name>, <default>); a look sets it to change that one component. The value column shows the default, or what the current look sets.`;
}

export async function generateMetadata({ params }: { params: Promise<{ group: string }> }) {
  const { group } = await params;
  const section = getComponentTokenSection(group);
  return buildPageMetadata({
    title: section ? `${section.title} tokens · Design System` : "Component tokens · Design System",
    description: section ? leadOf(section.title, section.count, section.components.length) : "",
    path: `/design-system/components/${group}`,
  });
}

export default async function ComponentTokenGroupPage({ params }: { params: Promise<{ group: string }> }) {
  const { group } = await params;
  const section = getComponentTokenSection(group);
  if (!section) notFound();
  const components = section.components.map((component) => ({
    ...component,
    rows: component.rows.map((row) => {
      const fallback = row.token ? tokenFallback(row.token) : undefined;
      return fallback ? { ...row, fallback } : row;
    }),
  }));

  return (
    <DocPageShell>
      <header>
        <h1 className="doc-title">{section.title} tokens</h1>
        <p className="doc-p">{leadOf(section.title, section.count, section.components.length)}</p>
        <nav aria-label="Components" className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-[14px] leading-[22px]">
          {section.components.map((component) => (
            <Link key={component.title} href={`#${component.id}`} className="doc-link">
              {component.title}
            </Link>
          ))}
        </nav>
      </header>
      <TokenTables groups={components} />
    </DocPageShell>
  );
}
