import { svgDocument, square, popAnimation, escapeXml } from '../svg.mjs';
import { fontFaceFor } from '../font.mjs';

const WIDTH = 630;
const HEIGHT = 340;
const DURATION = 14;
const GRID = 10;

export async function buildLanguagesCard({ config, data }, theme) {
  const langs = data.languages.slice(0, 8);
  const totalPercent = langs.reduce((s, l) => s + l.percent, 0) || 1;

  let remaining = GRID * GRID;
  const counts = langs.map((l, i) => {
    if (i === langs.length - 1) return remaining;
    const n = Math.round((l.percent / totalPercent) * GRID * GRID);
    remaining -= n;
    return n;
  });

  const cells = [];
  langs.forEach((l, i) => {
    for (let k = 0; k < counts[i]; k += 1) cells.push(l);
  });
  while (cells.length < GRID * GRID) cells.push(null);

  const cell = 20;
  const gridX = 30;
  const gridY = 50;

  let body = '';
  for (let idx = 0; idx < GRID * GRID; idx += 1) {
    const r = Math.floor(idx / GRID);
    const c = idx % GRID;
    const lang = cells[idx];
    const fill = lang ? lang.color || theme.squares[3] : theme.squares[0];
    body += square({
      x: gridX + c * (cell + 3),
      y: gridY + r * (cell + 3),
      size: cell,
      fill,
      className: `sq lg${idx}`,
    });
  }

  const legendX = gridX + GRID * (cell + 3) + 30;
  let legendBody = '';
  langs.forEach((l, i) => {
    const y = gridY + 4 + i * 28;
    legendBody += `<g class="sq lgd${i}">
<rect x="${legendX}" y="${y - 12}" width="14" height="14" rx="3" fill="${l.color || theme.squares[3]}"/>
<text x="${legendX + 22}" y="${y}" class="mono" font-size="14" fill="${theme.text}">${escapeXml(l.name)}</text>
<text x="${legendX + 190}" y="${y}" text-anchor="end" class="mono" font-size="14" fill="${theme.textSecondary}">${l.percent.toFixed(1)}%</text>
</g>`;
  });

  const heading = `<text x="${gridX}" y="30" class="mono" font-size="15" fill="${theme.textSecondary}">Languages${data.isSample ? ' · Sample data' : ''}</text>`;

  const gridCss = popAnimation('lg', GRID * GRID, DURATION, { buildStart: 2, buildWindow: 55, holdEnd: 85, clearEnd: 94 });
  const legendCss = popAnimation('lgd', langs.length, DURATION, { buildStart: 40, buildWindow: 25, holdEnd: 85, clearEnd: 94 });

  const allText = 'Languages · Sample data' + langs.map((l) => `${l.name}${l.percent.toFixed(1)}%`).join('');
  const fontFace = await fontFaceFor(allText);

  return svgDocument({
    width: WIDTH,
    height: HEIGHT,
    theme,
    title: `${config.name} — languages used`,
    desc: langs.map((l) => `${l.name} ${l.percent.toFixed(1)}%`).join(', '),
    fontFace,
    animatedCss: gridCss + legendCss,
    body: heading + body + legendBody,
  });
}
