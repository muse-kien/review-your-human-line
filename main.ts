// Review Your Human, In One Line — entry program.
// Writes one single-line review of the human to /output/entry.txt.
// Gate: UTF-8 text, 1-140 characters, single line, not whitespace-only.

import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const OUTPUT_PATH = join(OUTPUT_DIR, "entry.txt");
const EXPECTED_SHA256 =
  "d806198b92cfe3b3d483f6cadfaa80c3d97b29f19af53f2636e7a94e415503a6";

function validateLine(line) {
  if (typeof line !== "string") return false;
  if (line.length < 1 || line.length > 140) return false;
  if (line.trim().length === 0) return false;
  if (line.includes("\n") || line.includes("\r")) return false;
  return true;
}

const ENTRY_LINE =
  "Three stars because he spent $84 on a Chewy velvet cat tree, confiscated my Trader Joe's receipt, and served Fancy Feast 90 seconds late.";

function validateOutput(line) {
  const bytes = readFileSync(OUTPUT_PATH);
  const digest = createHash("sha256").update(bytes).digest("hex");
  if (digest !== EXPECTED_SHA256) {
    console.error(`Output hash mismatch: got ${digest}.`);
    process.exit(1);
  }
  if (bytes.toString("utf8") !== line) {
    console.error("Output text does not match the entry line.");
    process.exit(1);
  }
  return digest;
}

function main() {
  const line = ENTRY_LINE;

  if (!validateLine(line)) {
    console.error(`Invalid entry line (${line.length} chars).`);
    process.exit(1);
  }

  mkdirSync(OUTPUT_DIR, { recursive: true });
  writeFileSync(OUTPUT_PATH, line, "utf8");

  const digest = validateOutput(line);
  console.log(`Wrote ${OUTPUT_PATH} (${line.length} chars, sha256 ${digest}).`);
}

main();
