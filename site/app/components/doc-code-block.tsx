import { cn } from "@/lib/utils";
import { createHighlighter } from "shiki";
import { DocCodeCopy } from "@/app/components/doc-code-copy";

const LANGS = ["tsx", "ts", "js", "jsx", "json", "bash", "css", "text", "toml", "markdown"];
const THEMES = ["github-light", "github-dark"];

let highlighterPromise: ReturnType<typeof createHighlighter> | null = null;
async function getHighlighter() {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighter({
      themes: THEMES,
      langs: LANGS,
    });
  }
  return highlighterPromise;
}

export async function DocCodeBlock({
  code,
  language = "tsx",
  className,
  variant = "default",
  filename,
}: {
  code: string;
  language?: string;
  className?: string;
  variant?: "default" | "plain";
  filename?: string;
}) {
  const trimmed = code.trimEnd();
  const highlighter = await getHighlighter();
  // Guarantee lang is loaded for this render even if the singleton was
  // created before we knew we needed it (Turbopack/RSC can hoist
  // module state in surprising ways). `loadLanguage` is a no-op if it's
  // already registered.
  const loaded = highlighter.getLoadedLanguages();
  if (!loaded.includes(language)) {
    await highlighter.loadLanguage(language as never);
  }
  const lightHtml = highlighter.codeToHtml(trimmed || " ", {
    lang: language,
    theme: "github-light",
  });
  const darkHtml = highlighter
    .codeToHtml(trimmed || " ", {
      lang: language,
      theme: "github-dark",
    })
    .replace(/background-color:[^;]+;?/g, "");

  const highlighted = (
    <>
      <div
        className="an-markdown text-[12.5px] leading-[21px] dark:hidden"
        dangerouslySetInnerHTML={{ __html: lightHtml }}
      />
      <div
        className="an-markdown hidden text-[12.5px] leading-[21px] dark:block"
        dangerouslySetInnerHTML={{ __html: darkHtml }}
      />
    </>
  );

  if (variant === "plain") {
    return <div className={cn("relative overflow-auto p-3", className)}>{highlighted}</div>;
  }

  return (
    <div
      className={cn(
        "relative rounded-xl bg-doc-surface p-[3px] shadow-[0_0_0_1px_hsl(var(--doc-border))] [&_pre]:!m-0 [&_pre]:!bg-transparent [&_pre]:!p-0",
        className,
      )}
    >
      {filename ? (
        <div className="flex h-10 items-center justify-between pr-[3px] pl-[11px]">
          <span className="text-[12.5px] text-doc-text-muted">{filename}</span>
          <DocCodeCopy code={trimmed} className="static" />
        </div>
      ) : (
        <DocCodeCopy code={trimmed} className="top-[9px] right-[9px]" />
      )}
      <div className="overflow-auto rounded-[9px] bg-doc-row-stripe px-4 py-3.5">{highlighted}</div>
    </div>
  );
}
