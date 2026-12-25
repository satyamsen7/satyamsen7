import * as simpleIcons from 'simple-icons';

const ALIASES = {
  nodedotjs: 'siNodedotjs',
  googlecloud: 'siGooglecloud',
  postgresql: 'siPostgresql',
  cloudflare: 'siCloudflare',
};

// simple-icons drops some brand marks (trademark takedowns); give those a readable
// label and a purpose-drawn line icon instead of a meaningless generic dot.
const FALLBACKS = {
  amazonaws: { label: 'AWS', shape: 'cloud' },
};

function toExportName(slug) {
  if (ALIASES[slug]) return ALIASES[slug];
  return `si${slug.charAt(0).toUpperCase()}${slug.slice(1)}`;
}

// Returns { path, color, title } for a simple-icons slug, or a drawn fallback line icon.
export function getIcon(slug, label) {
  const exportName = toExportName(slug);
  const icon = simpleIcons[exportName];
  if (icon) {
    return { path: icon.path, color: `#${icon.hex}`, title: icon.title, fallback: false };
  }
  const fb = FALLBACKS[slug];
  return { path: null, color: null, title: fb?.label ?? label ?? slug, shape: fb?.shape ?? 'dot', fallback: true };
}

// A drawn fallback line icon for tools simple-icons lacks a logo for.
export function fallbackIconMarkup(cx, cy, r, color, shape = 'dot') {
  if (shape === 'cloud') {
    const w = r * 2.1;
    const h = r * 1.3;
    const left = cx - w / 2;
    const top = cy - h / 2 + r * 0.25;
    const sw = r * 0.2;
    return `<path d="M${left + h * 0.55},${top + h}
      a${h * 0.55},${h * 0.55} 0 0 1 0,-${h}
      a${h * 0.4},${h * 0.4} 0 0 1 ${h * 0.75},-${h * 0.32}
      a${h * 0.5},${h * 0.5} 0 0 1 ${h * 0.95},${h * 0.32}
      a${h * 0.45},${h * 0.45} 0 0 1 -0.1,${h}
      z" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  }
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-width="${r * 0.22}"/>` +
    `<circle cx="${cx}" cy="${cy}" r="${r * 0.22}" fill="${color}"/>`;
}
