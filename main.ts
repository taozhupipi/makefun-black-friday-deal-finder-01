// DealBeacon hand-in program (Node 22, standard library only).
// The site lives in app/ as plain static files and its screenshots in
// screenshots/. This program hands both in: it copies them into the
// grader's output directory and writes dossier.json there, the summary the
// judge reads, using the vendored make.fun library. The library file in
// vendor/ is the kit's copy, unchanged; the scorer rebuilds the dossier
// with its own copy and requires the two to match byte for byte.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The scorer's own caps for what lands in /output: at most 4 screenshots,
// each at most 256 KiB; app/ at most 993 files and directories and 16 MiB
// in all; dossier.json at most 1.5 MiB. Refuse early, with a plain
// message, rather than handing in an entry the gate would refuse.
const MAX_SCREENSHOTS = 4;
const MAX_SCREENSHOT_BYTES = 262144;
const MAX_APP_FILES = 993;
const MAX_APP_BYTES = 16777216;
const MAX_DOSSIER_BYTES = 1572864;
const DOSSIER_TEXT_MAX_BYTES = 163840;

// Walk a directory tree and count plain files and their bytes. A symbolic
// link or anything else is refused: the gate only accepts plain files.
function tally(dir) {
  let files = 0;
  let bytes = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      const sub = tally(path);
      files += sub.files + 1;
      bytes += sub.bytes;
    } else if (entry.isFile()) {
      files += 1;
      bytes += statSync(path).size;
    } else {
      throw new Error(`not a plain file or directory: ${path}`);
    }
  }
  return { files, bytes };
}

const appDir = join(repoRoot, "app");
const shotsDir = join(repoRoot, "screenshots");

if (!existsSync(appDir)) throw new Error("app/ is missing");
if (!existsSync(join(appDir, "index.html"))) throw new Error("app/index.html is missing");

const app = tally(appDir);
if (app.files > MAX_APP_FILES) throw new Error(`app/ holds ${app.files} files, over the cap of ${MAX_APP_FILES}`);
if (app.bytes > MAX_APP_BYTES) throw new Error(`app/ is ${app.bytes} bytes, over the cap of ${MAX_APP_BYTES}`);

const shots = readdirSync(shotsDir).filter((name) => !name.startsWith("."));
if (shots.length < 3 || shots.length > MAX_SCREENSHOTS) {
  throw new Error(`screenshots/ holds ${shots.length} images, need 3 or 4`);
}
for (const shot of shots) {
  const size = statSync(join(shotsDir, shot)).size;
  if (size > MAX_SCREENSHOT_BYTES) throw new Error(`screenshot ${shot} is ${size} bytes, over the cap of ${MAX_SCREENSHOT_BYTES}`);
}

// Never clear the output directory itself: the grader mounts /output as a
// volume, and removing a mount point throws EBUSY (Device or resource
// busy). Just make sure it exists; cpSync overwrites on a repeat run.
mkdirSync(outDir, { recursive: true });
cpSync(appDir, join(outDir, "app"), { recursive: true });
cpSync(shotsDir, join(outDir, "screenshots"), { recursive: true });

const dossier = buildDossier(outDir, {
  text_max_bytes: DOSSIER_TEXT_MAX_BYTES,
  screenshots: { max: MAX_SCREENSHOTS, max_bytes: MAX_SCREENSHOT_BYTES },
  app_max_files: MAX_APP_FILES,
  app_max_bytes: MAX_APP_BYTES,
});
const dossierPath = join(outDir, "dossier.json");
writeFileSync(dossierPath, dossier);
const dossierBytes = statSync(dossierPath).size;
if (dossierBytes > MAX_DOSSIER_BYTES) throw new Error(`dossier.json is ${dossierBytes} bytes, over the cap of ${MAX_DOSSIER_BYTES}`);

console.log(`handed in ${app.files} app files (${app.bytes} bytes), ${shots.length} screenshots, dossier.json ${dossierBytes} bytes`);

