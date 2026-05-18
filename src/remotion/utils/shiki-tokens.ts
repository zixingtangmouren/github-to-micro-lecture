import { createHighlighter, type Highlighter } from 'shiki';
import type { ShikiTokenData } from '../../types.js';

let highlighter: Highlighter | null = null;

async function getHighlighter(): Promise<Highlighter> {
  if (!highlighter) {
    highlighter = await createHighlighter({
      themes: ['one-dark-pro'],
      langs: [
        'typescript', 'javascript', 'python', 'rust', 'go',
        'java', 'c', 'cpp', 'json', 'yaml', 'toml',
        'html', 'css', 'bash', 'sql', 'markdown',
      ],
    });
  }
  return highlighter;
}

export async function tokenizeCode(code: string, language: string): Promise<ShikiTokenData> {
  const hl = await getHighlighter();

  let lang = language.toLowerCase();
  // Normalize common aliases
  if (lang === 'ts') lang = 'typescript';
  if (lang === 'js') lang = 'javascript';
  if (lang === 'py') lang = 'python';
  if (lang === 'sh' || lang === 'shell') lang = 'bash';

  try {
    const result = hl.codeToTokens(code, { lang: lang as any, theme: 'one-dark-pro' });
    return {
      theme: 'one-dark-pro',
      lines: result.tokens.map((line) => ({
        tokens: line.map((token) => ({
          content: token.content,
          color: token.color ?? '#abb2bf',
          fontStyle: token.fontStyle,
        })),
      })),
    };
  } catch {
    // Fallback for unsupported languages
    return {
      theme: 'one-dark-pro',
      lines: code.split('\n').map((line) => ({
        tokens: [{ content: line, color: '#abb2bf' }],
      })),
    };
  }
}
