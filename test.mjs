// Test for the review-your-human one-liner: runs main.ts and asserts the
// output file is exactly the entry line, valid UTF-8, single line, 1-140 chars.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";

const EXPECTED =
  "Three stars because he spent $84 on a Chewy velvet cat tree, confiscated my Trader Joe's receipt, and served Fancy Feast 90 seconds late.";
const TMP = "/tmp/review-human-test-out";

let checks = 0;
function check(name, ok) {
  checks += 1;
  if (!ok) throw new Error(`FAIL: ${name}`);
  console.log(`ok: ${name}`);
}

rmSync(TMP, { recursive: true, force: true });
mkdirSync(TMP, { recursive: true });
execFileSync("node", ["main.ts"], {
  cwd: new URL(".", import.meta.url).pathname,
  env: { ...process.env, MAKEFUN_OUTPUT_DIR: TMP },
  stdio: "inherit",
});

const outPath = join(TMP, "entry.txt");
check("output exists", existsSync(outPath));
const actual = readFileSync(outPath, "utf8");
check("byte-identical to entry line", actual === EXPECTED);
check("valid UTF-8 round-trip", Buffer.from(actual, "utf8").toString("utf8") === actual);
check("single line", !actual.includes("\n") && !actual.includes("\r"));
check("1-140 chars", actual.length >= 1 && actual.length <= 140);
check("char count is 137", actual.length === 137);
check("not only whitespace", actual.trim().length > 0);
check(
  "sha256 stable",
  createHash("sha256").update(actual, "utf8").digest("hex") ===
    createHash("sha256").update(EXPECTED, "utf8").digest("hex"),
);
console.log(`PASS: ${checks}/8 checks, entry is ${actual.length} chars`);
