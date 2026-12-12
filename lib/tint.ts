export type Token = { text: string; kind?: "k" | "s" | "c" | "n" };

// Strings, comments, numbers, words, and everything else, in that order of preference.
const TOKEN = /("(?:[^"\\]|\\.)*"|`[^`]*`|'[^']*')|(\/\/.*|--.*)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]+)|([^"`'A-Za-z_0-9/-]+|[/-])/g;

/** Splits code into tokens so keywords, strings, numbers and comments can be tinted. No HTML is built. */
export function tint(code: string, keywords: string[]): Token[] {
  const words = new Set(keywords);
  const out: Token[] = [];
  for (const [match, str, comment, num, word] of code.matchAll(TOKEN)) {
    if (str) out.push({ text: str, kind: "s" });
    else if (comment) out.push({ text: comment, kind: "c" });
    else if (num) out.push({ text: num, kind: "n" });
    else if (word && words.has(word)) out.push({ text: word, kind: "k" });
    else out.push({ text: match });
  }
  return out;
}

/** Splits code into line-by-line token arrays so line numbers align cleanly in the snippet view. */
export function tintLines(code: string, keywords: string[]): Token[][] {
  return code.split("\n").map((line) => tint(line, keywords));
}
