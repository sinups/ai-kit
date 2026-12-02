import { Library } from "@/app/components/library/library";
import {
  buildComponentBlocks,
  COMPONENT_DOCS,
  type ComponentTextBlock,
} from "@/app/data/component-docs";
import { COMPONENT_SEO } from "@/app/utils/component-seo";
import { buildPageMetadata } from "@/app/utils/page-metadata";

export const metadata = buildPageMetadata({
  title: "Library",
  description:
    "Every AI UI Kit component with a live preview: chat, messages, tool calls, approvals, status and settings for Mantine apps.",
  path: "/",
  type: "website",
});

function firstSentence(text: string): string {
  const flat = text.replace(/`/g, "").replace(/\s+/g, " ").trim();
  const end = flat.search(/[.!?](\s|$)/);
  return end === -1 ? flat : flat.slice(0, end + 1);
}

const DESCRIPTIONS: Record<string, string> = Object.fromEntries(
  COMPONENT_DOCS.map((doc) => {
    const usage = (doc.blocks ?? buildComponentBlocks(doc.name)).find(
      (block): block is ComponentTextBlock => block.type === "usage",
    );
    return [doc.name, COMPONENT_SEO[doc.name]?.description ?? firstSentence(usage?.content ?? "")];
  }),
);

export default function LibraryPage() {
  return <Library descriptions={DESCRIPTIONS} />;
}
