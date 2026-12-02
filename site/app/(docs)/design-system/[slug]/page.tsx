import { notFound } from "next/navigation";
import { TokenTable } from "@/app/components/design-system/token-table";
import { DocPageShell } from "@/app/components/doc-page-shell";
import { DESIGN_SYSTEM_PAGES, getDesignSystemPage } from "@/app/data/design-system";
import { withTokenUsage } from "@/app/lib/token-usage";
import { buildPageMetadata } from "@/app/utils/page-metadata";

export const dynamicParams = false;

export function generateStaticParams() {
  return DESIGN_SYSTEM_PAGES.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = getDesignSystemPage(slug);
  return buildPageMetadata({
    title: page ? `${page.title} · Design System` : "Design System",
    description: page?.lead ?? "",
    path: `/design-system/${slug}`,
  });
}

export default async function DesignSystemTokenPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const found = getDesignSystemPage(slug);
  if (!found) notFound();
  const page = withTokenUsage(found);

  return (
    <DocPageShell>
      <header>
        <h1 className="doc-title">{page.title}</h1>
        <p className="doc-p">{page.lead}</p>
      </header>
      <div className="flex flex-col gap-8">
        {page.groups.map((group) => (
          <TokenTable key={group.title} group={group} />
        ))}
      </div>
    </DocPageShell>
  );
}
