export function getTheme(config, mode) {
  const c = config.colors[mode];
  return {
    mode,
    bg: c.bg,
    border: c.border,
    text: c.text,
    textSecondary: c.textSecondary,
    squares: c.squares, // 5 shades, empty -> full
  };
}

export function accentScale(theme, steps) {
  // Returns `steps` shades sampled across the 5-stop square palette (light->dark intensity).
  const stops = theme.squares;
  const out = [];
  for (let i = 0; i < steps; i += 1) {
    const t = steps === 1 ? 0 : i / (steps - 1);
    const pos = t * (stops.length - 1);
    const lo = Math.floor(pos);
    const hi = Math.min(stops.length - 1, lo + 1);
    out.push(mixHex(stops[lo], stops[hi], pos - lo));
  }
  return out;
}

function mixHex(a, b, t) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  const r = Math.round(ca.r + (cb.r - ca.r) * t);
  const g = Math.round(ca.g + (cb.g - ca.g) * t);
  const bl = Math.round(ca.b + (cb.b - ca.b) * t);
  return rgbToHex(r, g, bl);
}

export function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  };
}

function rgbToHex(r, g, b) {
  return `#${[r, g, b].map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('')}`;
}
