import { buildPageMetadata } from "@/app/utils/page-metadata";

export const metadata = buildPageMetadata({
  title: "Using with AI",
  description:
    "MCP server, llms.txt and one address per component – let your coding assistant find AI UI Kit components, read their docs and add them.",
  path: "/docs/ai",
  keywords: [
    "AI UI Kit MCP",
    "llms.txt",
    "MCP client setup",
    "Agent CLI MCP",
    "Model Context Protocol",
    "AI assistant components",
  ],
});

export default function UsingWithAiLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
