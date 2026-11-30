// Review Your Human, In One Line — a cat reviews its human.
// The program writes exactly one line to /output/entry.txt.
// Gate (kit RULES.txt): UTF-8 text, 1 to 140 characters, not only whitespace.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";

const ENTRY_LINE =
  "Three stars because he spent $84 on a Chewy velvet cat tree, confiscated my Trader Joe's receipt, and served Fancy Feast 90 seconds late.";

function resolveOutputDir(): string {
  const override = process.env.MAKEFUN_OUTPUT_DIR;
  if (override && override.trim().length > 0) return override;
  return "/output";
}

function validateLine(line: string): void {
  if (line.length < 1 || line.length > 140) {
    throw new Error(`entry must be 1-140 characters, got ${line.length}`);
  }
  if (line.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry must be a single line");
  }
}

const outDir = resolveOutputDir();
validateLine(ENTRY_LINE);
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, ENTRY_LINE, "utf8");
console.log(`wrote ${ENTRY_LINE.length} chars to ${outPath}`);

function validateOutput(path: string, expected: string): string {
  const actual = readFileSync(path, "utf8");
  if (actual !== expected) {
    throw new Error("output does not match entry byte-for-byte");
  }
  return createHash("sha256").update(actual, "utf8").digest("hex");
}

const sha256 = validateOutput(outPath, ENTRY_LINE);
console.log(`sha256 ${sha256}`);
