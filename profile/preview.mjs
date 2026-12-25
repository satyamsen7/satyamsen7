#!/usr/bin/env node
// Builds profile/preview.html: every card, light and dark, at GitHub's rendered README width.
// Open it in a real browser to see the actual CSS-animation loops (static image viewers won't).
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CARDS_DIR = path.join(__dirname, 'cards');

const GITHUB_README_WIDTH = 1012; // github.com rendered content width

function cardBaseNames(files) {
  const bases = new Set();
  for (const f of files) {
    const m = f.match(/^(.*)-(light|dark)\.svg$/);
    if (m) bases.add(m[1]);
  }
  return [...bases].sort();
}

async function main() {
  const files = await readdir(CARDS_DIR);
  const bases = cardBaseNames(files);

  const rows = bases
    .map(
      (base) => `
      <section class="row">
        <h2>${base}</h2>
        <div class="pair">
          <figure>
            <figcaption>light</figcaption>
            <img src="cards/${base}-light.svg" alt="${base} light">
          </figure>
          <figure class="dark">
            <figcaption>dark</figcaption>
            <img src="cards/${base}-dark.svg" alt="${base} dark">
          </figure>
        </div>
      </section>`,
    )
    .join('\n');

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Profile cards preview</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
  :root { color-scheme: light dark; }
  body { font-family: -apple-system, Segoe UI, sans-serif; margin: 0; padding: 32px 16px 80px; background: #e9edf1; }
  h1 { max-width: ${GITHUB_README_WIDTH}px; margin: 0 auto 8px; font-size: 20px; }
  p.note { max-width: ${GITHUB_README_WIDTH}px; margin: 0 auto 32px; color: #555; font-size: 14px; }
  .row { max-width: ${GITHUB_README_WIDTH}px; margin: 0 auto 28px; }
  .row h2 { font-size: 14px; font-family: monospace; color: #666; margin: 0 0 8px; }
  .pair { display: flex; gap: 16px; flex-wrap: wrap; }
  figure { margin: 0; flex: 1 1 ${(GITHUB_README_WIDTH - 16) / 2}px; background: #fff; padding: 8px; border-radius: 8px; }
  figure.dark { background: #0d0d0d; }
  figcaption { font-size: 11px; color: #888; margin-bottom: 4px; font-family: monospace; }
  img { width: 100%; height: auto; display: block; }
</style>
</head>
<body>
  <h1>Profile cards — light / dark, at GitHub README width (${GITHUB_README_WIDTH}px)</h1>
  <p class="note">These are real &lt;img&gt; tags loading the generated SVGs, so the CSS keyframe loops animate exactly as they will on GitHub. Reduced-motion can be toggled via your OS/browser setting to see the static finished state.</p>
  ${rows}
</body>
</html>
`;

  await writeFile(path.join(__dirname, 'preview.html'), html);
  console.log(`Wrote profile/preview.html (${bases.length} cards)`);
}

main();
