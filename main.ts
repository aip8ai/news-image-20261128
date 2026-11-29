// news-image-20261128 — entry runner.
//
// Takes the front-page image (entry.png) that sits next to this file and
// copies it, byte for byte, into the output folder picked by the
// MAKEFUN_OUTPUT_DIR environment variable ("/output" when unset).
// Only Node.js built-ins are used: nothing is fetched, nothing is random.

import { createHash } from "node:crypto";
import * as fs from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const inputFile = join(here, "entry.png");

const destDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const destFile = join(destDir, "entry.png");

function sha256Of(path) {
  return createHash("sha256").update(fs.readFileSync(path)).digest("hex");
}

fs.mkdirSync(destDir, { recursive: true });

const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const headBytes = fs.readFileSync(inputFile).subarray(0, 8);
if (!headBytes.equals(pngSignature)) {
  console.error("not a PNG file: entry.png lacks the PNG signature");
  process.exit(1);
}

fs.copyFileSync(inputFile, destFile);

const inputSize = fs.statSync(inputFile).size;
const outputSize = fs.statSync(destFile).size;
if (outputSize !== inputSize) {
  console.error(`size mismatch: input is ${inputSize} bytes, output is ${outputSize} bytes`);
  process.exit(1);
}

const inputHash = sha256Of(inputFile);
const outputHash = sha256Of(destFile);
if (outputHash !== inputHash) {
  console.error(`sha256 mismatch: input is ${inputHash}, output is ${outputHash}`);
  process.exit(1);
}

fs.chmodSync(destFile, 0o644);

console.log(`output: ${destFile}`);
console.log(`size: ${outputSize}`);
console.log(`sha256: ${outputHash}`);
