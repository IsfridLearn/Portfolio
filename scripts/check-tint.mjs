// Self-check for lib/tint.ts: the snippets on the project cards must show the code exactly.
// Run: node scripts/check-tint.mjs (Node 23.6+ reads the .ts file directly).
import assert from "node:assert/strict";
import { tint } from "../lib/tint.ts";

const code = 'const a = "x"; // note\n  .channel(`c:${id}`)\ncreate policy "p" on t for select -- sql note\n  if (n <= 2) return n / 2;';
const tokens = tint(code, ["const", "create", "policy", "on", "for", "select", "if", "return"]);

assert.equal(tokens.map((t) => t.text).join(""), code, "tokens must rebuild the code unchanged");
const kinds = (kind) => tokens.filter((t) => t.kind === kind).map((t) => t.text);
assert.deepEqual(kinds("k"), ["const", "create", "policy", "on", "for", "select", "if", "return"]);
assert.deepEqual(kinds("s"), ['"x"', "`c:${id}`", '"p"']);
assert.deepEqual(kinds("c"), ["// note", "-- sql note"]);
console.log("tint: ok");
