#!/usr/bin/env node
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

import { getTheme } from './lib/theme.mjs';
import { sampleGithubData } from './lib/sampledata.mjs';
import { buildHeaderCard } from './lib/cards/header.mjs';
import { buildAboutCard } from './lib/cards/about.mjs';
import { buildStackCard } from './lib/cards/stack.mjs';
import { buildStatsCard } from './lib/cards/stats.mjs';
import { buildLanguagesCard } from './lib/cards/languages.mjs';
import { buildStreakCard } from './lib/cards/streak.mjs';
import { buildProjectsHeadingCard, buildProjectCard } from './lib/cards/projects.mjs';
import { buildLinkCard, LINK_KEYS } from './lib/cards/links.mjs';
import { buildFooterCard } from './lib/cards/footer.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CARDS_DIR = path.join(__dirname, 'cards');

const MODES = ['light', 'dark'];

async function loadJsonIfExists(file) {
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch {
    return null;
  }
}

async function writeCard(name, mode, svg) {
  validateSvg(svg, name, mode);
  await writeFile(path.join(CARDS_DIR, `${name}-${mode}.svg`), svg);
}

function validateSvg(svg, name, mode) {
  if (!svg.startsWith('<svg')) {
    throw new Error(`Card ${name}-${mode} did not produce a valid SVG root element`);
  }
  const opens = (svg.match(/<svg[\s>]/g) || []).length;
  const closes = (svg.match(/<\/svg>/g) || []).length;
  if (opens !== 1 || closes !== 1) {
    throw new Error(`Card ${name}-${mode} has malformed <svg> tags`);
  }
}

async function main() {
  const config = JSON.parse(await readFile(path.join(__dirname, 'config.json'), 'utf8'));
  const fetched = await loadJsonIfExists(path.join(__dirname, 'data', 'github.json'));
  const data = fetched ?? sampleGithubData(config);
  if (!fetched) data.isSample = true;

  await mkdir(CARDS_DIR, { recursive: true });

  // config.projects, if filled in, overrides the auto-picked pinned/top repos below —
  // config.json is meant to stay the one file you edit later.
  const projects = config.projects && config.projects.length ? config.projects : data.topRepos;
  const ctx = { config, data: { ...data, topRepos: projects }, root: ROOT };

  for (const mode of MODES) {
    const theme = getTheme(config, mode);

    await writeCard('header', mode, await buildHeaderCard(ctx, theme));
    await writeCard('about', mode, await buildAboutCard(ctx, theme));
    await writeCard('stack', mode, await buildStackCard(ctx, theme));
    await writeCard('stats', mode, await buildStatsCard(ctx, theme));
    await writeCard('languages', mode, await buildLanguagesCard(ctx, theme));
    await writeCard('streak', mode, await buildStreakCard(ctx, theme));
    await writeCard('projects-heading', mode, await buildProjectsHeadingCard(ctx, theme));

    const repos = projects.slice(0, 4);
    for (let i = 0; i < repos.length; i += 1) {
      await writeCard(`project-${i + 1}`, mode, await buildProjectCard(ctx, theme, repos[i]));
    }

    for (const key of LINK_KEYS) {
      await writeCard(`link-${key}`, mode, await buildLinkCard(ctx, theme, key));
    }

    await writeCard('footer', mode, await buildFooterCard(ctx, theme));
  }

  await writeReadme(config, { ...data, topRepos: projects });
  console.log('Rendered all cards and README.md');
}

function picture(name, alt, widthPercent) {
  const style = widthPercent ? ` width="${widthPercent}%"` : ' width="100%"';
  return `  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="profile/cards/${name}-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="profile/cards/${name}-light.svg">
    <img alt="${alt}" src="profile/cards/${name}-light.svg"${style}>
  </picture>`;
}

function linkedPicture(href, name, alt, widthPercent) {
  return `<a href="${href}">\n${picture(name, alt, widthPercent)}\n</a>`;
}

async function writeReadme(config, data) {
  const repos = data.topRepos.slice(0, 4);

  const projectRow = (a, b) => `<p>\n${a}\n${b}\n</p>`;
  const projectCards = repos.map((repo, i) =>
    linkedPicture(repo.url, `project-${i + 1}`, `${repo.name} project card`, 49),
  );
  while (projectCards.length < 4) projectCards.push('');

  const readme = `<div align="center">

${picture('header', `${config.name} — ${config.role}`)}

${picture('about', `${config.name} — about, as a git log`)}

${picture('stack', `${config.name} — tech stack`)}

<p>
${picture('stats', 'GitHub stats: commits, pull requests, issues, stars, repos', 49)}
${picture('languages', 'Most-used languages', 49)}
</p>

${picture('streak', 'Contribution streak and yearly activity')}

${picture('projects-heading', 'Projects')}

${projectRow(projectCards[0], projectCards[1])}
${projectRow(projectCards[2], projectCards[3])}

<p>
${linkedPicture(config.links.github, 'link-github', 'GitHub profile link', 23)}
${linkedPicture(config.links.instagram, 'link-instagram', 'Instagram link', 23)}
${linkedPicture(config.links.linkedin, 'link-linkedin', 'LinkedIn link', 23)}
${linkedPicture(config.links.email, 'link-email', 'Email link', 23)}
</p>

${picture('footer', 'git push origin main — up to date')}

</div>
`;

  await writeFile(path.join(ROOT, 'README.md'), readme);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
