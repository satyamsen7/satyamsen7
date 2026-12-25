import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import subsetFont from 'subset-font';

const require = createRequire(import.meta.url);

let fontBufferPromise;
function loadFontBuffer() {
  if (!fontBufferPromise) {
    const fontPath = require.resolve('@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2');
    fontBufferPromise = readFile(fontPath);
  }
  return fontBufferPromise;
}

// Subsets JetBrains Mono down to exactly the characters a card uses, embedded as base64 woff2.
export async function fontFaceFor(text) {
  const buffer = await loadFontBuffer();
  const uniqueChars = [...new Set(text)].join('');
  const subset = await subsetFont(buffer, uniqueChars, { targetFormat: 'woff2' });
  const b64 = subset.toString('base64');
  return `@font-face{font-family:'JBMono';src:url(data:font/woff2;base64,${b64}) format('woff2');font-weight:400;font-style:normal;}`;
}
