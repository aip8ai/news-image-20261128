import { copyFileSync, statSync, chmodSync, readFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here: string = dirname(fileURLToPath(import.meta.url));
const src: string = resolve(here, "entry.png");
const outDir: string = process.env.MAKEFUN_OUTPUT_DIR || "/output/entry.png".replace(/\/entry\.png$/, "");
const dest: string = join(outDir, "entry.png");

const srcStat = statSync(src);
mkdirSync(outDir, { recursive: true });
copyFileSync(src, dest);
const destStat = statSync(dest);
if (srcStat.size !== destStat.size) {
  console.error(
    `size mismatch: source ${srcStat.size} bytes, dest ${destStat.size} bytes`
  );
  process.exit(1);
}
const srcHash: string = createHash("sha256").update(readFileSync(src)).digest("hex");
const destHash: string = createHash("sha256").update(readFileSync(dest)).digest("hex");
if (srcHash !== destHash) {
  console.error(`sha256 mismatch: source ${srcHash}, dest ${destHash}`);
  process.exit(1);
}
chmodSync(dest, 0o644);
const hash: string = createHash("sha256").update(readFileSync(dest)).digest("hex");
console.log(`wrote ${dest}`);
console.log(`bytes: ${destStat.size}`);
console.log(`sha256: ${hash}`);
