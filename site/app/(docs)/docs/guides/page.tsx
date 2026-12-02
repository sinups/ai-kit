import Link from "next/link";
import { IconArrowUpRight } from "@tabler/icons-react";
import { DocPageShell } from "@/app/components/doc-page-shell";
import { SIDEBAR_SECTIONS } from "@/app/data/sidebar";
import { buildPageMetadata } from "@/app/utils/page-metadata";

export const metadata = buildPageMetadata({
  title: "Guides",
  description:
    "Guides for AI UI Kit: recipes, theming, layouts, the embeddable launcher and widget, bundle size and release notes.",
  path: "/docs/guides",
});

const guides = SIDEBAR_SECTIONS.find((section) => section.title === "Guides")?.items ?? [];

export default function GuidesPage() {
  return (
    <DocPageShell>
      <header>
        <h1 className="doc-title">Guides</h1>
        <p className="doc-p">
          Longer walkthroughs for building with the kit: whole screens, theming, layouts and
          shipping the chat to other sites.
        </p>
      </header>

      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {guides.map((guide) => (
          <li key={guide.href}>
            <Link
              href={guide.href}
              className="group flex h-full flex-col gap-1 rounded-[14px] bg-doc-surface p-4 shadow-[0_0_0_1px_var(--doc-card-stroke),0_1px_2px_rgb(0_0_0/0.04)] transition-shadow hover:shadow-[0_0_0_1px_hsl(var(--doc-border)),0_4px_12px_-4px_rgb(0_0_0/0.12)]"
            >
              <span className="flex items-center justify-between gap-2 text-sm font-medium text-doc-text">
                {guide.label}
                <IconArrowUpRight
                  className="size-4 shrink-0 text-doc-text-subtle transition-colors group-hover:text-doc-text"
                  aria-hidden
                />
              </span>
              {guide.description && (
                <span className="text-[13px] leading-5 text-doc-text-muted text-pretty">
                  {guide.description}
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </DocPageShell>
  );
}
