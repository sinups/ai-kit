import { createHighlighter, type HighlighterGeneric } from 'shiki';
import { AI_KIT_CODE_THEME } from '../theme/ai-kit-code-theme';
import { createShikiHighlighter, type SyntaxHighlighter } from '../utils/highlighter';

const THEMES = { light: 'ai-kit', dark: 'ai-kit' };
const LANGUAGES = ['ts', 'tsx', 'js', 'json', 'bash', 'python', 'css', 'diff', 'yaml', 'markdown'];

let shiki: Promise<HighlighterGeneric<string, string>> | null = null;
let adapter: SyntaxHighlighter | null = null;

/** Async highlighter for stories: loads shiki with a few languages on first use */
export const storyHighlighter: SyntaxHighlighter = async (code, language) => {
  shiki ??= createHighlighter({ themes: [AI_KIT_CODE_THEME], langs: LANGUAGES }) as Promise<
    HighlighterGeneric<string, string>
  >;
  adapter ??= createShikiHighlighter(await shiki, THEMES);
  return adapter(code, language);
};
