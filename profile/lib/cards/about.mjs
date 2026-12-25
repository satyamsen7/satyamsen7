import { svgDocument, popAnimation, escapeXml } from '../svg.mjs';
import { fontFaceFor } from '../font.mjs';
import { shortHash } from '../hash.mjs';

const WIDTH = 1280;
const HEIGHT = 380;
const DURATION = 11;

export async function buildAboutCard({ config }, theme) {
  const commits = config.about;
  const rowH = 68;
  const startY = 56;
  const dotX = 54;
  const lastY = startY + (commits.length - 1) * rowH;

  const allText = commits.map((c) => `${shortHash(c.message + c.date)} ${c.message} ${c.date}`).join(' ') +
    ' (HEAD -> main) git log --graph --oneline';
  const fontFace = await fontFaceFor(allText + '0123456789abcdefghijklmnopqrstuvwxyz ');

  let rows = '';
  commits.forEach((commit, i) => {
    const y = startY + i * rowH;
    const hash = shortHash(commit.message + commit.date);
    const head = i === 0 ? ` <tspan fill="${theme.squares[4]}">(HEAD -&gt; main)</tspan>` : '';
    rows += `<g class="sq ab${i}">
<circle cx="${dotX}" cy="${y - 6}" r="7" fill="${theme.squares[4]}"/>
<text x="${dotX + 26}" y="${y}" class="mono" font-size="17" fill="${theme.squares[3]}">${hash}</text>
<text x="${dotX + 128}" y="${y}" class="mono" font-size="17" fill="${theme.text}">${escapeXml(commit.message)}${head}</text>
<text x="${WIDTH - 60}" y="${y}" text-anchor="end" class="mono" font-size="15" fill="${theme.textSecondary}">${commit.date}</text>
</g>`;
  });

  const branchLine = `<line x1="${dotX}" y1="${startY - 6}" x2="${dotX}" y2="${lastY - 6}" stroke="${theme.border}" stroke-width="3" class="branch-line"/>`;

  const popCss = popAnimation('ab', commits.length, DURATION, { buildStart: 4, buildWindow: 34, holdEnd: 86, clearEnd: 95 });
  const lineLen = lastY - startY;
  const lineCss = `.branch-line{stroke-dasharray:${lineLen};stroke-dashoffset:${lineLen};animation:branchDraw ${DURATION}s infinite}` +
    `@keyframes branchDraw{0%,4%{stroke-dashoffset:${lineLen}}38%,86%{stroke-dashoffset:0}95%,100%{stroke-dashoffset:${lineLen}}}`;

  const sampleLabel = config.aboutIsSample
    ? `<text x="${WIDTH - 60}" y="34" text-anchor="end" class="mono" font-size="13" fill="${theme.textSecondary}">Sample data</text>`
    : '';

  const heading = `<text x="${dotX}" y="28" class="mono" font-size="15" fill="${theme.textSecondary}">git log --graph --oneline</text>${sampleLabel}`;

  const body = `${heading}${branchLine}${rows}`;

  return svgDocument({
    width: WIDTH,
    height: HEIGHT,
    theme,
    title: `${config.name} — about, as a git log`,
    desc: 'A commit log of recent and historical milestones, newest first.',
    fontFace,
    animatedCss: popCss + lineCss,
    body,
  });
}
