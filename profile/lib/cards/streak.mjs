import { svgDocument, square, popAnimation, escapeXml } from '../svg.mjs';
import { fontFaceFor } from '../font.mjs';

const WIDTH = 1280;
const HEIGHT = 300;
const DURATION = 13;

export async function buildStreakCard({ config, data }, theme) {
  const weeks = data.contributions.weeks;
  const cell = 13;
  const gridX = 30;
  const gridY = 50;

  const counts = weeks.flatMap((w) => w.contributionDays.map((d) => d.contributionCount));
  const maxCount = Math.max(1, ...counts);

  function levelFor(count) {
    if (count <= 0) return 0;
    const ratio = count / maxCount;
    if (ratio > 0.75) return 4;
    if (ratio > 0.5) return 3;
    if (ratio > 0.25) return 2;
    return 1;
  }

  const streak = data.contributions.longestStreak;
  const streakDates = new Set();
  if (streak.longestStart && streak.longestEnd) {
    let d = new Date(`${streak.longestStart}T00:00:00Z`);
    const end = new Date(`${streak.longestEnd}T00:00:00Z`);
    while (d <= end) {
      streakDates.add(d.toISOString().slice(0, 10));
      d = new Date(d.getTime() + 86400000);
    }
  }

  let base = '';
  let highlight = '';
  let bucket = 0;
  weeks.forEach((w, wi) => {
    w.contributionDays.forEach((day, di) => {
      const x = gridX + wi * (cell + 3);
      const y = gridY + di * (cell + 3);
      const level = levelFor(day.contributionCount);
      base += square({ x, y, size: cell, fill: theme.squares[level] });
      if (streakDates.has(day.date)) {
        highlight += square({
          x,
          y,
          size: cell,
          fill: theme.squares[4],
          className: `sq sk${bucket}`,
        });
        bucket += 1;
      }
    });
  });

  const panelX = gridX + weeks.length * (cell + 3) + 40;
  const panelY = gridY + 10;
  const rows = [
    ['Total contributions', String(data.contributions.total)],
    ['Current streak', `${streak.current} day${streak.current === 1 ? '' : 's'}`],
    ['Longest streak', `${streak.longest} days`],
    ['Longest streak dates', streak.longestStart ? `${streak.longestStart} → ${streak.longestEnd}` : '—'],
  ];

  let panelBody = '';
  rows.forEach((row, i) => {
    const y = panelY + i * 44;
    panelBody += `<text x="${panelX}" y="${y}" class="mono" font-size="14" fill="${theme.textSecondary}">${escapeXml(row[0])}</text>`;
    panelBody += `<text x="${panelX}" y="${y + 20}" class="mono" font-size="19" fill="${theme.text}">${escapeXml(row[1])}</text>`;
  });

  const heading = `<text x="${gridX}" y="28" class="mono" font-size="15" fill="${theme.textSecondary}">Contribution streak${data.isSample ? ' · Sample data' : ''}</text>`;

  const css = popAnimation('sk', Math.max(1, bucket), DURATION, { buildStart: 10, buildWindow: 60, holdEnd: 88, clearEnd: 96 });

  const allText = rows.map((r) => r.join('')).join('') + (data.isSample ? 'Sample data' : '');
  const fontFace = await fontFaceFor(allText);

  return svgDocument({
    width: WIDTH,
    height: HEIGHT,
    theme,
    title: `${config.name} — contribution streak`,
    desc: `Total contributions ${data.contributions.total}, current streak ${streak.current} days, longest streak ${streak.longest} days (${streak.longestStart} to ${streak.longestEnd}).`,
    fontFace,
    animatedCss: css,
    body: heading + base + highlight + panelBody,
  });
}
