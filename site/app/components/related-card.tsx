import Image from "next/image";
import Link from "next/link";
import { CopyPromptButton } from "@/app/components/preview-code-tabs";

export function RelatedCard({
  href,
  label,
  description,
  preview,
  prompt,
}: {
  href: string;
  label: string;
  description?: string;
  preview?: string;
  prompt: string;
}) {
  return (
    <div className="group relative flex h-full flex-col overflow-hidden rounded-2xl bg-doc-surface ring-1 ring-doc-border/70 transition-shadow hover:shadow-[0_2px_12px_rgb(0_0_0/0.06)] dark:ring-white/8">
      <div className="relative m-2 mb-0 aspect-[16/9] overflow-hidden rounded-xl bg-doc-preview ring-1 ring-doc-border-soft">
        {preview ? (
          <>
            <Image
              src={`${preview}-light.jpg`}
              alt=""
              fill
              sizes="(min-width: 640px) 440px, 100vw"
              className="object-cover object-center transition-transform duration-500 ease-[var(--ae-ease,ease)] motion-safe:group-hover:scale-[1.03] dark:hidden"
            />
            <Image
              src={`${preview}-dark.jpg`}
              alt=""
              fill
              sizes="(min-width: 640px) 440px, 100vw"
              className="object-cover object-center transition-transform duration-500 ease-[var(--ae-ease,ease)] motion-safe:group-hover:scale-[1.03] hidden dark:block"
            />
          </>
        ) : (
          <span className="flex size-full items-center justify-center font-mono text-xs text-doc-text-muted">
            {label}
          </span>
        )}
      </div>
      <div className="flex items-center gap-3 px-4 py-3">
        <div className="flex min-w-0 flex-1 flex-col">
          <Link
            href={href}
            className="truncate text-sm font-medium text-an-foreground after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
          >
            {label}
          </Link>
          {description && (
            <span className="truncate text-sm text-muted-foreground">{description}</span>
          )}
        </div>
        <div className="relative z-10 shrink-0">
          <CopyPromptButton prompt={prompt} />
        </div>
      </div>
    </div>
  );
}
