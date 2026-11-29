// news-image-20261128
//
// Copies the front-page image (entry.png, sitting next to this script)
// into the output directory chosen by MAKEFUN_OUTPUT_DIR.
// Pure Node.js built-ins: no network, no randomness, no dependencies.

import { chmodSync, copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const folderOfThisFile = dirname(fileURLToPath(import.meta.url));
const sourceImage = join(folderOfThisFile, "entry.png");

const outputFolder = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const outputImage = join(outputFolder, "entry.png");

mkdirSync(outputFolder, { recursive: true });
copyFileSync(sourceImage, outputImage);

const expectedBytes = statSync(sourceImage).size;
const actualBytes = statSync(outputImage).size;
if (actualBytes !== expectedBytes) {
  console.error(
    `copy failed size check: source is ${expectedBytes} bytes but output is ${actualBytes} bytes`,
  );
  process.exit(1);
}

const sourceHash = createHash("sha256").update(readFileSync(sourceImage)).digest("hex");
const fingerprint = createHash("sha256").update(readFileSync(outputImage)).digest("hex");
if (fingerprint !== sourceHash) {
  console.error(
    `copy failed sha256 check: source is ${sourceHash} but output is ${fingerprint}`,
  );
  process.exit(1);
}

chmodSync(outputImage, 0o644);

console.log(`wrote: ${outputImage}`);
console.log(`bytes: ${actualBytes}`);
console.log(`sha256: ${fingerprint}`);
