import path from 'node:path';
import { svgDocument, square, popAnimation, makeRng, seedFromString } from '../svg.mjs';
import { accentScale } from '../theme.mjs';
import { fontFaceFor } from '../font.mjs';
import { photoToGrid } from '../face.mjs';
import { textToGrid } from '../pixelfont.mjs';

const WIDTH = 1280;
const HEIGHT = 420;
const DURATION = 13;

export async function buildHeaderCard({ config, root }, theme) {
  const faceGrid = await photoToGrid(
    path.join(root, config.photo),
    40,
    7,
    { invert: theme.mode === 'dark' },
  );
  const faceShades = accentScale(theme, 7);

  const faceSize = 360;
  const faceX = 30;
  const faceY = 30;
  const faceCell = faceSize / 40;

  let faceBody = '';
  for (let r = 0; r < 40; r += 1) {
    for (let c = 0; c < 40; c += 1) {
      const level = faceGrid[r][c];
      faceBody += square({
        x: faceX + c * faceCell,
        y: faceY + r * faceCell,
        size: faceCell * 0.86,
        fill: faceShades[level],
      });
    }
  }

  // Right side: name grid. Background = quiet random noise, name cells light up over it.
  const panelX = 430;
  const panelW = WIDTH - panelX - 30;
  const cell = 15;
  const noiseCols = Math.floor(panelW / cell);
  const noiseRows = 13;
  const noiseY = 40;

  const rng = makeRng(seedFromString(config.name + '-noise'));
  const noiseShades = [theme.squares[0], theme.squares[1], theme.squares[0], theme.squares[2]];
  let noiseBody = '';
  for (let r = 0; r < noiseRows; r += 1) {
    for (let c = 0; c < noiseCols; c += 1) {
      if (rng() > 0.55) continue; // sparse, graph-like
      const shade = noiseShades[Math.floor(rng() * noiseShades.length)];
      noiseBody += square({
        x: panelX + c * cell,
        y: noiseY + r * cell,
        size: cell * 0.78,
        fill: shade,
      });
    }
  }

  const nameGrid = textToGrid(config.name);
  const nameCols = nameGrid[0].length;
  const nameRows = nameGrid.length;
  const nameW = nameCols * cell;
  const nameX = panelX + Math.max(0, Math.floor((panelW - nameW) / 2));
  const nameY = noiseY + Math.floor((noiseRows * cell - nameRows * cell) / 2);

  let nameBody = '';
  for (let r = 0; r < nameRows; r += 1) {
    for (let c = 0; c < nameCols; c += 1) {
      if (!nameGrid[r][c]) continue;
      const bucket = c; // left-to-right stagger
      nameBody += square({
        x: nameX + c * cell,
        y: nameY + r * cell,
        size: cell * 0.82,
        fill: theme.squares[4],
        className: `sq nb${bucket}`,
      });
    }
  }

  const sweepW = nameW * 0.4;
  const sweepBody = `<clipPath id="nameClip"><rect x="${nameX}" y="${nameY - 2}" width="${nameW}" height="${nameRows * cell + 4}"/></clipPath>
<g clip-path="url(#nameClip)" class="sq sweep">
<rect x="${nameX - sweepW}" y="${nameY - 4}" width="${sweepW}" height="${nameRows * cell + 8}" fill="url(#sweepGrad)"/>
</g>
<defs>
<linearGradient id="sweepGrad" x1="0" y1="0" x2="1" y2="0">
<stop offset="0%" stop-color="${theme.text}" stop-opacity="0"/>
<stop offset="50%" stop-color="${theme.text}" stop-opacity="0.35"/>
<stop offset="100%" stop-color="${theme.text}" stop-opacity="0"/>
</linearGradient>
</defs>`;

  const roleY = noiseY + noiseRows * cell + 32;
  const roleFontSize = 20;
  const roleMaxChars = Math.floor(panelW / (roleFontSize * 0.6));
  const roleLines = wrapText(config.role, roleMaxChars);
  const roleBody = roleLines
    .map((line, i) => `<text x="${panelX}" y="${roleY + i * 26}" class="mono" font-size="${roleFontSize}" fill="${theme.text}">${escapeRole(line)}</text>`)
    .join('');
  const locationY = roleY + roleLines.length * 26 + 6;
  const textBody = `${roleBody}<text x="${panelX}" y="${locationY}" class="mono" font-size="16" fill="${theme.textSecondary}">${escapeRole(config.location)}</text>`;

  const popCss = popAnimation('nb', nameCols, DURATION, { buildStart: 4, buildWindow: 50, holdEnd: 92, clearEnd: 98 });
  const sweepCss = `@keyframes sweepMove{0%,60%{transform:translateX(0)}78%{transform:translateX(${nameW + sweepW}px)}100%{transform:translateX(${nameW + sweepW}px)}}.sweep{animation:sweepMove ${DURATION}s infinite}`;

  const text = config.name + config.role + config.location + 'SATYAM0123456789';
  const fontFace = await fontFaceFor(text);

  const body = `${faceBody}${noiseBody}${sweepBody}${nameBody}${textBody}`;

  return svgDocument({
    width: WIDTH,
    height: HEIGHT,
    theme,
    title: `${config.name} — ${config.role}`,
    desc: `Pixel-mosaic portrait and animated name header for ${config.name}, ${config.role}, ${config.location}.`,
    fontFace,
    animatedCss: popCss + sweepCss,
    body,
  });
}

function escapeRole(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function wrapText(text, maxChars) {
  const words = text.split(' ');
  const lines = [];
  let current = '';
  words.forEach((word) => {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length > maxChars && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  });
  if (current) lines.push(current);
  return lines;
}
