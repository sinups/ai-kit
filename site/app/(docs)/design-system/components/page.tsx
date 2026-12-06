import Link from "next/link";
import { IconChevronRight } from "@tabler/icons-react";
import { DocPageShell } from "@/app/components/doc-page-shell";
import { COMPONENT_TOKEN_SECTIONS } from "@/app/data/design-system-components";
import { buildPageMetadata } from "@/app/utils/page-metadata";

const DESCRIPTION =
  "Tokens that change one component: its own geometry, colors and parts. A look sets them next to the shared tokens; deprecated aliases still work and name the token that replaces them.";

export const metadata = buildPageMetadata({
  title: "Component tokens · Design System",
  description: DESCRIPTION,
  path: "/design-system/components",
});

export default function ComponentTokensPage() {
  const total = COMPONENT_TOKEN_SECTIONS.reduce((sum, section) => sum + section.count, 0);

  return (
    <DocPageShell>
      <header>
        <h1 className="doc-title">Component tokens</h1>
        <p className="doc-p">
          {DESCRIPTION} {total} tokens in all.
        </p>
      </header>
      <section className="ds-group">
        <h2 className="ds-group__title">By component group</h2>
        <ul className="ds-primitives">
          {COMPONENT_TOKEN_SECTIONS.map((section) => (
            <li key={section.slug}>
              <Link href={`/design-system/components/${section.slug}`} className="ds-primitives__link">
                <span className="min-w-0">
                  {section.title}
                  <span className="text-doc-text-muted">
                    {" · "}
                    {section.components.length} components, {section.count} tokens
                    {section.deprecated > 0 ? `, ${section.deprecated} deprecated` : ""}
                  </span>
                </span>
                <IconChevronRight size={14} className="shrink-0 text-doc-text-muted" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </DocPageShell>
  );
}
