import { AI_KIT_CODE_THEME, createShikiHighlighter, type SyntaxHighlighter } from "@sinups/ai-kit";

let loading: Promise<SyntaxHighlighter> | null = null;

function loadHighlighter() {
  loading ??= import("shiki").then(async ({ createHighlighter }) => {
    const shiki = await createHighlighter({
      themes: [AI_KIT_CODE_THEME],
      langs: ["ts", "tsx", "bash", "json"],
    });
    return createShikiHighlighter(shiki, { light: "ai-kit", dark: "ai-kit" });
  });
  return loading;
}

export const previewHighlighter: SyntaxHighlighter = async (code, language) => {
  const highlight = await loadHighlighter();
  return highlight(code, language);
};
