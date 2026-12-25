import { svgDocument, escapeXml } from '../svg.mjs';
import { fontFaceFor } from '../font.mjs';
import { getIcon, fallbackIconMarkup } from '../icons.mjs';

const WIDTH = 1280;
const HEIGHT = 300;
const DURATION = 12;
const PER_ROW = 8;

export async function buildStackCard({ config }, theme) {
  const tools = config.stack.slice(0, 16);
  const gap = 14;
  const tileW = 140;
  const tileH = 108;
  const startX = 30;
  const startY = 36;

  const resolved = tools.map((slug) => {
    const icon = getIcon(slug);
    return { slug, icon, label: icon.title ?? slug };
  });

  const labelsText = resolved.map((r) => r.label).join(' ');
  const fontFace = await fontFaceFor(`${labelsText}…`);

  let tiles = '';
  resolved.forEach((item, i) => {
    const row = Math.floor(i / PER_ROW);
    const col = i % PER_ROW;
    const x = startX + col * (tileW + gap);
    const y = startY + row * (tileH + gap);
    const cx = x + tileW / 2;
    const cy = y + tileH / 2 - 10;

    const iconSize = 40;
    const iconMarkup = item.icon.fallback
      ? fallbackIconMarkup(cx, cy, iconSize / 2, theme.squares[3], item.icon.shape)
      : `<path d="${item.icon.path}" fill="${item.icon.color}" transform="translate(${cx - iconSize / 2},${cy - iconSize / 2}) scale(${iconSize / 24})"/>`;

    tiles += `<g class="sq st${i}" style="transform-origin:${cx}px ${cy}px">
<rect x="${x}" y="${y}" width="${tileW}" height="${tileH}" rx="12" fill="${theme.squares[0]}" stroke="${theme.border}" stroke-width="1.5"/>
${iconMarkup}
<text x="${cx}" y="${y + tileH - 14}" text-anchor="middle" class="mono" font-size="13" fill="${theme.text}">${escapeXml(truncate(item.label, 16))}</text>
</g>`;
  });

  let keyframes = '';
  let classes = '';
  resolved.forEach((_, i) => {
    const t = resolved.length <= 1 ? 0 : i / (resolved.length - 1);
    const appear = Math.min(78, 4 + t * 50);
    const name = `stk${i}`;
    keyframes += `@keyframes ${name}{0%,92%,100%{opacity:0;transform:scaleY(0)}${appear.toFixed(2)}%,82%{opacity:1;transform:scaleY(1)}}`;
    classes += `.st${i}{opacity:0;animation:${name} ${DURATION}s infinite}`;
  });

  return svgDocument({
    width: WIDTH,
    height: HEIGHT,
    theme,
    title: `${config.name} — tech stack`,
    desc: `Tools and technologies: ${resolved.map((r) => r.label).join(', ')}.`,
    fontFace,
    animatedCss: keyframes + classes,
    body: tiles,
  });
}

function truncate(str, n) {
  return str.length > n ? `${str.slice(0, n - 1)}…` : str;
}
