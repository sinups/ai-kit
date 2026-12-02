import { buildPageMetadata } from "@/app/utils/page-metadata";

export const metadata = buildPageMetadata({
  title: "Accessibility",
  description:
    "Keyboard support, focus handling, labels, live regions, contrast and reduced motion in AI UI Kit components.",
  path: "/docs/accessibility",
});

export default function AccessibilityLayout({ children }: { children: React.ReactNode }) {
  return children;
}
