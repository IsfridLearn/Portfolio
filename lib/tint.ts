export type Token = { text: string; kind?: "k" | "s" | "c" };

// Strings, comments, words, and everything else, in that order of preference.
const TOKEN = /("(?:[^"\\]|\\.)*"|`[^`]*`|'[^']*')|(\/\/.*|--.*)|([A-Za-z_]+)|([^"`'A-Za-z_/-]+|[/-])/g;

/** Splits code into tokens so keywords, strings and comments can be tinted. No HTML is built. */
export function tint(code: string, keywords: string[]): Token[] {
  const words = new Set(keywords);
  const out: Token[] = [];
  for (const [match, str, comment, word] of code.matchAll(TOKEN)) {
    if (str) out.push({ text: str, kind: "s" });
    else if (comment) out.push({ text: comment, kind: "c" });
    else if (word && words.has(word)) out.push({ text: word, kind: "k" });
    else out.push({ text: match });
  }
  return out;
}
