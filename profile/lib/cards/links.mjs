import { svgDocument, square, popAnimation, escapeXml } from '../svg.mjs';
import { fontFaceFor } from '../font.mjs';
import { getIcon, fallbackIconMarkup } from '../icons.mjs';

const WIDTH = 294;
const HEIGHT = 120;
const DURATION = 12;

const LINK_META = {
  instagram: { slug: 'instagram', label: 'Instagram' },
  github: { slug: 'github', label: 'GitHub' },
  linkedin: { slug: 'linkedin', label: 'LinkedIn' },
  email: { slug: 'gmail', label: 'Email' },
};

export async function buildLinkCard({ config }, theme, key) {
  const meta = LINK_META[key] ?? { slug: key, label: key };
  const icon = getIcon(meta.slug, meta.label);
  const label = icon.title ?? meta.label;

  const fontFace = await fontFaceFor(label);

  const cx = WIDTH / 2;
  const cy = 46;
  const iconSize = 32;

  const iconMarkup = icon.fallback
    ? fallbackIconMarkup(cx, cy, iconSize / 2, theme.squares[3], icon.shape)
    : `<path d="${icon.path}" fill="${icon.color}" transform="translate(${cx - iconSize / 2},${cy - iconSize / 2}) scale(${iconSize / 24})"/>`;

  const dotsCount = 8;
  let dots = '';
  const dotsStartX = cx - (dotsCount * 12) / 2;
  for (let i = 0; i < dotsCount; i += 1) {
    dots += square({ x: dotsStartX + i * 12, y: 86, size: 6, fill: theme.squares[1], className: `sq lk${i}` });
  }
  const css = popAnimation('lk', dotsCount, DURATION, { buildStart: 2, buildWindow: 40, holdEnd: 85, clearEnd: 95 });

  const body = `<g class="sq lkicon">${iconMarkup}</g>
<text x="${cx}" y="${cy + 38}" text-anchor="middle" class="mono" font-size="14" fill="${theme.text}">${escapeXml(label)}</text>
${dots}`;

  const iconCss = `.lkicon{animation:lkIconPop ${DURATION}s infinite}@keyframes lkIconPop{0%,95%,100%{opacity:0;transform:scale(0.6)}6%,85%{opacity:1;transform:scale(1)}}`;

  return svgDocument({
    width: WIDTH,
    height: HEIGHT,
    theme,
    title: `${label} — ${config.name}`,
    desc: `Link to ${label}.`,
    fontFace,
    animatedCss: css + iconCss,
    body,
  });
}

export const LINK_KEYS = Object.keys(LINK_META);
