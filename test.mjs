// Fresh test for the review-your-human one-liner.
// Runs main.ts into a temp output dir and asserts the entry is byte-identical
// to the expected line, valid UTF-8, a single line, and inside the 1-140 gate.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";

const EXPECTED =
  "Three stars because he spent $84 on a Chewy velvet cat tree, confiscated my Trader Joe's receipt, and served Fancy Feast 90 seconds late.";
const EXPECTED_SHA256 =
  "d806198b92cfe3b3d483f6cadfaa80c3d97b29f19af53f2636e7a94e415503a6";
const TMP = "/tmp/review-human-test-out";

const results = [];
function check(name, ok) {
  results.push([name, ok]);
  console.log(`${ok ? "ok  " : "FAIL"}: ${name}`);
  if (!ok) throw new Error(`FAIL: ${name}`);
}

rmSync(TMP, { recursive: true, force: true });
mkdirSync(TMP, { recursive: true });
execFileSync("node", ["main.ts"], {
  cwd: new URL(".", import.meta.url).pathname,
  env: { ...process.env, MAKEFUN_OUTPUT_DIR: TMP },
  stdio: "inherit",
});

const outPath = join(TMP, "entry.txt");
check("output file exists", existsSync(outPath));
const raw = readFileSync(outPath);
const actual = raw.toString("utf8");
check("byte-identical to expected line", actual === EXPECTED);
check("UTF-8 round-trip stable", Buffer.from(actual, "utf8").toString("utf8") === actual);
check("single line (no CR/LF)", !actual.includes("\n") && !actual.includes("\r"));
check("within 1-140 char gate", actual.length >= 1 && actual.length <= 140);
check("char count is exactly 137", actual.length === 137);
check("not whitespace-only", actual.trim().length > 0);
check(
  "sha256 matches expected",
  createHash("sha256").update(raw).digest("hex") === EXPECTED_SHA256,
);
check("no trailing newline", !actual.endsWith("\n"));

console.log(`PASS: ${results.length}/${results.length} checks, entry is ${actual.length} chars`);
