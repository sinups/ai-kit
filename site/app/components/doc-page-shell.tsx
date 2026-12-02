import type { ReactNode } from "react";
import { DocBreadcrumb } from "@/app/components/doc-breadcrumb";
import { cn } from "@/lib/utils";

export type DocPageSection = {
  id: string;
  label: string;
  children?: Array<{ id: string; label: string }>;
};

type DocPageShellProps = {
  children: ReactNode;
  className?: string;
  sections?: DocPageSection[];
};

export function DocPageShell({ children, className }: DocPageShellProps) {
  return (
    <div className={cn("doc-page mx-auto w-full max-w-[894px] pt-5", className)}>
      <DocBreadcrumb />
      <div className="flex min-w-0 flex-col gap-12">{children}</div>
    </div>
  );
}
