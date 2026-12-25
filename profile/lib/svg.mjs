export function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Deterministic PRNG (mulberry32) so "random" layouts are stable across light/dark renders.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seedFromString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// A single square cell, used everywhere ("everything is made of squares").
export function square({ x, y, size, fill, rx, className, style, opacity }) {
  const attrs = [
    `x="${round(x)}"`,
    `y="${round(y)}"`,
    `width="${round(size)}"`,
    `height="${round(size)}"`,
    `rx="${rx ?? Math.max(1, size * 0.22)}"`,
  ];
  if (fill) attrs.push(`fill="${fill}"`);
  if (className) attrs.push(`class="${className}"`);
  if (opacity !== undefined) attrs.push(`opacity="${opacity}"`);
  if (style) attrs.push(`style="${style}"`);
  return `<rect ${attrs.join(' ')}/>`;
}

function round(n) {
  return Math.round(n * 100) / 100;
}

// Generates one @keyframes rule per stagger "bucket" so a grid of squares can pop in
// left-to-right (or by any bucket index) while all squares clear/rebuild in sync, plus the
// classes that attach each bucket's animation. Elements get class="sq {prefix}b{i}".
// Base rule (outside any media query) must set the element's resting opacity to 1 so
// reduced-motion users (and the pre-animation paint) always see the finished card.
export function popAnimation(prefix, buckets, duration, opts = {}) {
  const { buildStart = 2, buildWindow = 28, holdEnd = 82, clearEnd = 92 } = opts;
  let keyframes = '';
  let classes = '';
  for (let i = 0; i < buckets; i += 1) {
    const t = buckets === 1 ? 0 : i / (buckets - 1);
    const appear = Math.min(holdEnd - 1, buildStart + t * buildWindow);
    const name = `${prefix}k${i}`;
    keyframes += `@keyframes ${name}{` +
      `0%,${clearEnd}%,100%{opacity:0}` +
      `${appear.toFixed(2)}%,${holdEnd}%{opacity:1}` +
      `}`;
    classes += `.${prefix}b${i}{animation:${name} ${duration}s infinite}`;
  }
  return keyframes + classes;
}

export function svgDocument({ width, height, theme, title, desc, fontFace, animatedCss, body }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${escapeXml(title)}">
<title>${escapeXml(title)}</title>
${desc ? `<desc>${escapeXml(desc)}</desc>` : ''}
<style>
${fontFace ?? ''}
.mono{font-family:'JBMono','JetBrains Mono',ui-monospace,monospace;}
.sq{opacity:1}
@media (prefers-reduced-motion: no-preference){
${animatedCss ?? ''}
}
</style>
<rect width="100%" height="100%" rx="18" fill="${theme.bg}"/>
<rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="17" fill="none" stroke="${theme.border}" stroke-width="2"/>
${body}
</svg>`;
}
