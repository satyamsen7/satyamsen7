import { svgDocument, escapeXml } from '../svg.mjs';
import { fontFaceFor } from '../font.mjs';

const WIDTH = 630;
const HEIGHT = 340;
const DURATION = 14;
const MONTH_ABBR = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function monthlyTotals(weeks) {
  const byMonth = new Map(); // "YYYY-MM" -> total
  weeks.forEach((w) => {
    w.contributionDays.forEach((d) => {
      const key = d.date.slice(0, 7);
      byMonth.set(key, (byMonth.get(key) ?? 0) + d.contributionCount);
    });
  });
  const keys = [...byMonth.keys()].sort();
  const last12 = keys.slice(-12);
  return last12.map((key) => ({
    key,
    label: MONTH_ABBR[Number(key.slice(5, 7)) - 1],
    total: byMonth.get(key),
  }));
}

export async function buildMonthlyCard({ config, data }, theme) {
  const months = monthlyTotals(data.contributions.weeks);

  const plotTop = 54;
  const baseline = HEIGHT - 54;
  const maxTowerH = baseline - plotTop;
  const maxTotal = Math.max(1, ...months.map((m) => m.total));

  const barGap = 10;
  const barW = (WIDTH - 60 - barGap * (months.length - 1)) / months.length;
  const segH = 10;
  const segGap = 3;

  let body = '';
  let keyframes = '';
  let classes = '';
  let bucketCounter = 0;

  months.forEach((m, i) => {
    const x = 30 + i * (barW + barGap);
    const towerH = m.total === 0 ? 0 : Math.max(segH, (m.total / maxTotal) * maxTowerH);
    const segCount = Math.max(m.total === 0 ? 0 : 1, Math.round(towerH / (segH + segGap)));
    const isCurrent = i === months.length - 1;

    for (let s = 0; s < segCount; s += 1) {
      const segY = baseline - (s + 1) * (segH + segGap) + segGap;
      const name = `mtk${bucketCounter}`;
      const delay = (i * 0.045 + s * 0.03).toFixed(3);
      const appear = Math.min(76, 4 + Number(delay) * (100 / DURATION));
      keyframes += `@keyframes ${name}{0%,92%,100%{opacity:0;transform:translateY(-18px)}${appear.toFixed(2)}%,80%{opacity:1;transform:translateY(0)}}`;
      classes += `.mb${bucketCounter}{animation:${name} ${DURATION}s infinite}`;
      const shade = isCurrent ? theme.squares[4] : theme.squares[Math.min(4, 1 + Math.floor((s / Math.max(1, segCount)) * 3))];
      body += `<rect class="sq mb${bucketCounter}" x="${x}" y="${segY}" width="${barW}" height="${segH}" rx="2.5" fill="${shade}"/>`;
      bucketCounter += 1;
    }

    body += `<text class="mono" x="${x + barW / 2}" y="${HEIGHT - 26}" text-anchor="middle" font-size="12" fill="${isCurrent ? theme.text : theme.textSecondary}">${m.label}</text>`;
  });

  const heading = `<text x="30" y="30" class="mono" font-size="15" fill="${theme.textSecondary}">Monthly trend${data.isSample ? ' · Sample data' : ''}</text>`;

  const allText = 'Monthly trend · Sample data' + months.map((m) => m.label).join('');
  const fontFace = await fontFaceFor(allText);

  return svgDocument({
    width: WIDTH,
    height: HEIGHT,
    theme,
    title: `${config.name} — monthly contribution trend`,
    desc: months.map((m) => `${m.label}: ${m.total}`).join(', '),
    fontFace,
    animatedCss: keyframes + classes,
    body: heading + body,
  });
}
