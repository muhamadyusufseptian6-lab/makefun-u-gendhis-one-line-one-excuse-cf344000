// test.mjs — TDD-lite for One Line, One Excuse (u-gendhis-one-line-one-excuse-cf344000)
// Gate (competition.yaml): /output/entry.txt is UTF-8 text of 1 to 200 chars,
// not only whitespace, one funny sentence. Run with: node test.mjs
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const EXPECTED =
  "We delayed the game again because our testers beat it in four minutes, so the only fix everyone agreed on was 40 more hours of fishing, and the fish have unionized.";

let failures = 0;
function check(name, ok, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? " — " + detail : ""}`);
  if (!ok) failures++;
}

check("main.ts exists", existsSync("main.ts"));

function runOnce() {
  const dir = mkdtempSync(join(tmpdir(), "excuse-out-"));
  const r = spawnSync(process.execPath, ["main.ts"], {
    env: { ...process.env, MAKEFUN_OUTPUT_DIR: dir },
    encoding: "utf8",
  });
  const out = { dir, code: r.status, stderr: r.stderr || "" };
  const p = join(dir, "entry.txt");
  out.exists = existsSync(p);
  out.text = out.exists ? readFileSync(p, "utf8") : "";
  return out;
}

if (existsSync("main.ts")) {
  const a = runOnce();
  const b = runOnce();
  check("main.ts exits 0 (run 1)", a.code === 0, `code=${a.code} ${a.stderr}`);
  check("main.ts exits 0 (run 2)", b.code === 0, `code=${b.code} ${b.stderr}`);
  check("entry.txt written (run 1)", a.exists);
  check("entry.txt written (run 2)", b.exists);
  if (a.exists && b.exists) {
    check("entry.txt equals winning line", a.text === EXPECTED);
    check(
      "entry.txt 1-200 chars",
      a.text.length >= 1 && a.text.length <= 200,
      `${a.text.length} chars`
    );
    check("entry.txt is one line", !a.text.includes("\n"));
    check("entry.txt not only whitespace", a.text.trim().length > 0);
    const sha = (t) => createHash("sha256").update(t, "utf8").digest("hex");
    check("deterministic: two runs byte-identical", a.text === b.text);
    console.log(`sha256(entry.txt) = ${sha(a.text)}`);
    console.log(`chars = ${a.text.length}`);
  }
  rmSync(a.dir, { recursive: true, force: true });
  rmSync(b.dir, { recursive: true, force: true });
}

if (failures > 0) {
  console.log(`${failures} check(s) FAILED`);
  process.exit(1);
}
console.log("all checks passed");
