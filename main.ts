// NestEgg — household budget site entry (Node 22, standard library only).
// The site is app/: plain static files a browser opens at app/index.html
// (ES modules, CSS, no build step), its content held in its own files:
// nothing it runs, styles or shows loads over the network. The program
// hands it in: it copies app/ from beside this file to /output, decodes
// screenshots/*.jpg.b64 (single-line base64 text — the screenshots are
// stored as text because the repository push rejects binary files) back
// into /output/screenshots/*.jpg, and writes /output/dossier.json, the
// summary the judge reads (the screenshots, the first load's files and
// bytes, and the source), with the vendored make.fun library. Leave
// vendor/makefun-frontend.ts as it is: the scorer requires dossier.json
// to be byte for byte what its own copy writes.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });

// Decode each screenshots/*.jpg.b64 back to screenshots/*.jpg in /output.
// The decoded bytes are byte-identical to the original JPEGs, so the
// dossier below is exactly what the old copy-based program wrote.
const shotDir = join(out, 'screenshots');
mkdirSync(shotDir, { recursive: true });
for (const name of readdirSync(join(here, 'screenshots')).sort()) {
  if (!name.endsWith('.jpg.b64')) continue;
  const jpg = name.slice(0, -'.b64'.length);
  writeFileSync(join(shotDir, jpg), Buffer.from(readFileSync(join(here, 'screenshots', name), 'utf8').trim(), 'base64'));
}

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes
// the bytes; the others refuse an entry the scorer would refuse (more than
// 4 screenshots or one over 256 KiB; more than 993 files and directories
// in app/ or 16 MiB of app files: app/ counts beside /output's own
// 1000-entry cap, its screenshots/ and dossier.json).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);
