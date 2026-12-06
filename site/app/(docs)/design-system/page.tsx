import Link from "next/link";
import { IconChevronRight } from "@tabler/icons-react";
import { OverviewGrid } from "@/app/components/design-system/token-table";
import { DocPageShell } from "@/app/components/doc-page-shell";
import { componentIdFromName } from "@/app/data/component-docs";
import { countTokens, DESIGN_SYSTEM_PAGES } from "@/app/data/design-system";
import { COMPONENT_TOKEN_SECTIONS } from "@/app/data/design-system-components";
import { COMPONENT_GROUPS } from "@/app/data/sidebar";
import { buildPageMetadata } from "@/app/utils/page-metadata";

const DESCRIPTION = "The tokens and primitives behind every AI UI Kit component.";

export const metadata = buildPageMetadata({
  title: "Design System",
  description: DESCRIPTION,
  path: "/design-system",
});

const PRIMITIVES = COMPONENT_GROUPS.find((group) => group.title === "Primitives")?.components ?? [];

export default function DesignSystemPage() {
  const cards = [
    ...DESIGN_SYSTEM_PAGES.map((page) => ({
      slug: page.slug,
      title: page.title,
      count: countTokens(page),
      href: `/design-system/${page.slug}`,
    })),
    {
      slug: "components",
      title: "Component tokens",
      count: COMPONENT_TOKEN_SECTIONS.reduce((sum, section) => sum + section.count, 0),
      href: "/design-system/components",
    },
  ];

  return (
    <DocPageShell>
      <header>
        <h1 className="doc-title">Design System</h1>
        <p className="doc-p">{DESCRIPTION}</p>
      </header>
      <OverviewGrid cards={cards} />
      <section className="ds-group">
        <h2 className="ds-group__title">Make it yours</h2>
        <Link href="/docs/theming" className="ds-promo">
          <span className="min-w-0">
            <span className="block font-medium text-doc-text">Match your brand with one provider</span>
            <span className="block text-doc-text-muted">
              AiKitProvider sets the accent, radius, density, style and color scheme; tokens override any --ae-* value.
            </span>
          </span>
          <IconChevronRight size={16} className="shrink-0 text-doc-text-muted" aria-hidden />
        </Link>
      </section>
      {PRIMITIVES.length > 0 && (
        <section className="ds-group">
          <h2 className="ds-group__title">Primitives</h2>
          <ul className="ds-primitives">
            {PRIMITIVES.map((name) => (
              <li key={name}>
                <Link href={`/docs/${componentIdFromName(name)}`} className="ds-primitives__link">
                  {name}
                  <IconChevronRight size={14} className="text-doc-text-muted" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </DocPageShell>
  );
}
