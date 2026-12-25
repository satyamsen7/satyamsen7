import * as simpleIcons from 'simple-icons';

const ALIASES = {
  nodedotjs: 'siNodedotjs',
  googlecloud: 'siGooglecloud',
  postgresql: 'siPostgresql',
  cloudflare: 'siCloudflare',
};

// simple-icons drops some brand marks (trademark takedowns); give those a readable label.
const FALLBACK_LABELS = {
  amazonaws: 'AWS',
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
  return { path: null, color: null, title: FALLBACK_LABELS[slug] ?? label ?? slug, fallback: true };
}

// A simple generic line-icon path (rounded square with a dot) for tools simple-icons lacks.
export function fallbackIconMarkup(cx, cy, r, color) {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-width="${r * 0.22}"/>` +
    `<circle cx="${cx}" cy="${cy}" r="${r * 0.22}" fill="${color}"/>`;
}
