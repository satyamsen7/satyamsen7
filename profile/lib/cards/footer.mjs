import { svgDocument, square } from '../svg.mjs';
import { fontFaceFor } from '../font.mjs';

const WIDTH = 1280;
const HEIGHT = 170;
const DURATION = 10;

export async function buildFooterCard({ config }, theme) {
  const cmdText = '$ git push origin main';
  const doneText = 'Everything up-to-date';
  const fontFace = await fontFaceFor(cmdText + doneText);

  const barX = 30;
  const barY = 90;
  const barW = WIDTH - 60;
  const cellCount = 60;
  const cellW = (barW - (cellCount - 1) * 4) / cellCount;

  let bar = '';
  for (let i = 0; i < cellCount; i += 1) {
    bar += square({
      x: barX + i * (cellW + 4),
      y: barY,
      size: cellW,
      fill: theme.squares[3],
      className: `sq ft${i}`,
    });
  }

  let keyframes = '';
  let classes = '';
  for (let i = 0; i < cellCount; i += 1) {
    const t = i / (cellCount - 1);
    const appear = Math.min(68, 4 + t * 60);
    const name = `ftk${i}`;
    keyframes += `@keyframes ${name}{0%,92%,100%{opacity:0}${appear.toFixed(2)}%,78%{opacity:1}}`;
    classes += `.ft${i}{animation:${name} ${DURATION}s infinite}`;
  }

  const doneCss = `.ftdone{animation:ftDonePop ${DURATION}s infinite}@keyframes ftDonePop{0%,74%,96%,100%{opacity:0}80%,90%{opacity:1}}`;

  const body = `<text x="${barX}" y="50" class="mono" font-size="20" fill="${theme.text}">${cmdText}</text>
${bar}
<text class="sq ftdone mono" x="${barX}" y="${barY + cellW + 34}" font-size="16" fill="${theme.squares[4]}">${doneText}</text>`;

  return svgDocument({
    width: WIDTH,
    height: HEIGHT,
    theme,
    title: `${config.name} — git push origin main`,
    desc: 'Footer: a push to the main branch finishing up to date.',
    fontFace,
    animatedCss: keyframes + classes + doneCss,
    body,
  });
}
