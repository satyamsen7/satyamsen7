import { svgDocument, square, popAnimation, escapeXml } from '../svg.mjs';
import { fontFaceFor } from '../font.mjs';

const HEADING_W = 1280;
const HEADING_H = 110;
const CARD_W = 630;
const CARD_H = 220;
const DURATION = 11;

export async function buildProjectsHeadingCard({ config }, theme) {
  const title = 'Projects';
  const fontFace = await fontFaceFor(title);
  const dotsCount = 24;
  let dots = '';
  for (let i = 0; i < dotsCount; i += 1) {
    dots += square({ x: 30 + i * 22, y: 70, size: 10, fill: theme.squares[1], className: `sq pj${i}` });
  }
  const css = popAnimation('pj', dotsCount, DURATION, { buildStart: 2, buildWindow: 50, holdEnd: 85, clearEnd: 95 });
  const body = `<text x="30" y="46" class="mono" font-size="28" fill="${theme.text}">${title}</text>${dots}`;
  return svgDocument({
    width: HEADING_W,
    height: HEADING_H,
    theme,
    title: `${config.name} — projects`,
    desc: 'Section heading for featured projects.',
    fontFace,
    animatedCss: css,
    body,
  });
}

export async function buildProjectCard({ config }, theme, repo) {
  const padding = 28;
  const titleText = repo.name;
  const descLines = wrap(repo.description || 'No description provided.', 46).slice(0, 3);
  const tags = (repo.tags && repo.tags.length ? repo.tags : [repo.language].filter(Boolean)).slice(0, 3);

  const allText = `${titleText}${descLines.join('')}${tags.join('')}${repo.language ?? ''}`;
  const fontFace = await fontFaceFor(allText);

  let body = `<text x="${padding}" y="48" class="mono" font-size="22" fill="${theme.text}">${escapeXml(titleText)}</text>`;

  if (repo.language) {
    body += `<circle cx="${padding + 6}" cy="68" r="6" fill="${repo.languageColor || theme.squares[3]}"/>`;
    body += `<text x="${padding + 20}" y="73" class="mono" font-size="13" fill="${theme.textSecondary}">${escapeXml(repo.language)}</text>`;
  }

  descLines.forEach((line, i) => {
    body += `<text class="sq pd${i} mono" x="${padding}" y="${104 + i * 22}" font-size="14" fill="${theme.textSecondary}">${escapeXml(line)}</text>`;
  });

  let tagX = padding;
  const tagY = CARD_H - 34;
  let tagBody = '';
  tags.forEach((tag, i) => {
    const w = Math.max(50, tag.length * 8 + 24);
    tagBody += `<g class="sq pt${i}">
<rect x="${tagX}" y="${tagY}" width="${w}" height="26" rx="13" fill="${theme.squares[0]}" stroke="${theme.border}"/>
<text x="${tagX + w / 2}" y="${tagY + 17}" text-anchor="middle" class="mono" font-size="12" fill="${theme.text}">${escapeXml(tag)}</text>
</g>`;
    tagX += w + 10;
  });

  const rowCss = popAnimation('pd', Math.max(1, descLines.length), DURATION, { buildStart: 20, buildWindow: 20, holdEnd: 85, clearEnd: 94 });
  const tagCss = popAnimation('pt', Math.max(1, tags.length), DURATION, { buildStart: 44, buildWindow: 20, holdEnd: 85, clearEnd: 94 });

  return svgDocument({
    width: CARD_W,
    height: CARD_H,
    theme,
    title: `${repo.name} — project`,
    desc: `${repo.name}: ${repo.description || ''} (${repo.language || 'n/a'}).`,
    fontFace,
    animatedCss: rowCss + tagCss,
    body: body + tagBody,
  });
}

function wrap(text, width) {
  const words = text.split(' ');
  const lines = [];
  let current = '';
  words.forEach((word) => {
    if ((current + ' ' + word).trim().length > width) {
      lines.push(current.trim());
      current = word;
    } else {
      current = `${current} ${word}`.trim();
    }
  });
  if (current) lines.push(current);
  return lines;
}
