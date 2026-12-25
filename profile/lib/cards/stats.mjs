import { svgDocument, escapeXml } from '../svg.mjs';
import { fontFaceFor } from '../font.mjs';

const WIDTH = 630;
const HEIGHT = 340;
const DURATION = 10;

export async function buildStatsCard({ config, data }, theme) {
  const metrics = [
    { label: 'Commits', value: data.commits },
    { label: 'PRs', value: data.pullRequests },
    { label: 'Issues', value: data.issues },
    { label: 'Stars', value: data.totalStars },
    { label: 'Repos', value: data.repoCount },
  ];

  const plotTop = 74;
  const baseline = HEIGHT - 50;
  const maxTowerH = baseline - plotTop;
  const maxLog = Math.log(Math.max(...metrics.map((m) => m.value)) + 1) || 1;

  const barGap = 20;
  const barW = (WIDTH - 60 - barGap * (metrics.length - 1)) / metrics.length;
  const segH = 16;
  const segGap = 4;

  let body = '';
  let keyframes = '';
  let classes = '';
  let bucketCounter = 0;

  metrics.forEach((m, i) => {
    const x = 30 + i * (barW + barGap);
    const towerH = Math.max(segH, (Math.log(m.value + 1) / maxLog) * maxTowerH);
    const segCount = Math.max(1, Math.round(towerH / (segH + segGap)));

    for (let s = 0; s < segCount; s += 1) {
      const segY = baseline - (s + 1) * (segH + segGap) + segGap;
      const name = `dr${bucketCounter}`;
      const delay = (i * 0.12 + s * 0.055).toFixed(3);
      keyframes += `@keyframes ${name}{0%,92%,100%{opacity:0;transform:translateY(-26px)}${pct(delay)}%,80%{opacity:1;transform:translateY(0)}}`;
      classes += `.b${bucketCounter}{animation:${name} ${DURATION}s infinite}`;
      body += `<rect class="sq b${bucketCounter}" x="${x}" y="${segY}" width="${barW}" height="${segH}" rx="3" fill="${theme.squares[Math.min(4, 1 + Math.floor((s / segCount) * 3))]}"/>`;
      bucketCounter += 1;
    }

    const numberDelay = (0.3 + i * 0.12 + segCount * 0.055).toFixed(3);
    const numName = `num${i}`;
    keyframes += `@keyframes ${numName}{0%,92%,100%{opacity:0}${pct(numberDelay)}%,88%{opacity:1}}`;
    classes += `.n${i}{animation:${numName} ${DURATION}s infinite}`;

    const topY = baseline - segCount * (segH + segGap) - 14;
    body += `<text class="sq n${i} mono" x="${x + barW / 2}" y="${Math.max(48, topY)}" text-anchor="middle" font-size="22" fill="${theme.text}">${formatValue(m.value)}</text>`;
    body += `<text class="mono" x="${x + barW / 2}" y="${HEIGHT - 22}" text-anchor="middle" font-size="14" fill="${theme.textSecondary}">${escapeXml(m.label)}</text>`;
  });

  const heading = `<text x="30" y="30" class="mono" font-size="15" fill="${theme.textSecondary}">GitHub stats${data.isSample ? ' · Sample data' : ''}</text>`;

  const allText = metrics.map((m) => `${m.label}${formatValue(m.value)}`).join('') + 'GitHub stats · Sample data';
  const fontFace = await fontFaceFor(allText);

  return svgDocument({
    width: WIDTH,
    height: HEIGHT,
    theme,
    title: `${config.name} — GitHub stats`,
    desc: `Commits ${data.commits}, pull requests ${data.pullRequests}, issues ${data.issues}, stars ${data.totalStars}, repositories ${data.repoCount}.`,
    fontFace,
    animatedCss: keyframes + classes,
    body: heading + body,
  });
}

function pct(fractionOfCycleSeconds) {
  return Math.min(78, Number(fractionOfCycleSeconds) * (100 / DURATION) + 4).toFixed(2);
}

function formatValue(n) {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}
