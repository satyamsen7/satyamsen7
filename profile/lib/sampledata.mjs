import { makeRng } from './svg.mjs';

// Builds a plausible one-year contribution calendar (53 weeks x 7 days) for sample mode.
function sampleCalendarWeeks() {
  const rng = makeRng(20261226);
  const weeks = [];
  const today = new Date('2026-12-26T00:00:00Z');
  const start = new Date(today);
  start.setUTCDate(start.getUTCDate() - 370);
  // align to a Sunday
  start.setUTCDate(start.getUTCDate() - start.getUTCDay());

  let cursor = new Date(start);
  for (let w = 0; w < 54; w += 1) {
    const days = [];
    for (let d = 0; d < 7; d += 1) {
      const active = cursor <= today;
      const count = active ? Math.max(0, Math.round(rng() * rng() * 10 - 1.5)) : 0;
      days.push({ date: cursor.toISOString().slice(0, 10), contributionCount: count });
      cursor = new Date(cursor.getTime() + 86400000);
    }
    weeks.push({ contributionDays: days });
  }
  // Carve out one clean 11-day streak near the middle so the streak card has something to light up.
  const flat = weeks.flatMap((w) => w.contributionDays);
  const streakStart = flat.length - 120;
  for (let i = 0; i < 11; i += 1) {
    flat[streakStart + i].contributionCount = 2 + (i % 4);
  }
  return weeks;
}

export function sampleGithubData(config) {
  const weeks = sampleCalendarWeeks();
  const flat = weeks.flatMap((w) => w.contributionDays);
  const total = flat.reduce((s, d) => s + d.contributionCount, 0);

  return {
    isSample: true,
    username: config.username,
    followers: 42,
    repoCount: 18,
    totalStars: 23,
    commits: 612,
    pullRequests: 34,
    issues: 19,
    contributions: {
      total,
      weeks,
      longestStreak: {
        longest: 11,
        longestStart: flat[flat.length - 120].date,
        longestEnd: flat[flat.length - 110].date,
        current: 3,
        currentStart: flat[flat.length - 3].date,
        currentEnd: flat[flat.length - 1].date,
      },
    },
    languages: [
      { name: 'JavaScript', color: '#f1e05a', percent: 38 },
      { name: 'TypeScript', color: '#3178c6', percent: 22 },
      { name: 'Python', color: '#3572A5', percent: 14 },
      { name: 'PHP', color: '#4F5D95', percent: 10 },
      { name: 'CSS', color: '#563d7c', percent: 9 },
      { name: 'HTML', color: '#e34c26', percent: 7 },
    ],
    topRepos: [
      {
        name: 'cinematic-portfolio',
        url: `https://github.com/${config.username}`,
        description: 'A scroll-driven, cinematic portfolio site built with React and GSAP.',
        language: 'JavaScript',
        languageColor: '#f1e05a',
        tags: ['react', 'gsap', 'portfolio'],
      },
      {
        name: 'mern-commerce',
        url: `https://github.com/${config.username}`,
        description: 'Full-stack e-commerce starter on the MERN stack with Stripe checkout.',
        language: 'TypeScript',
        languageColor: '#3178c6',
        tags: ['mern', 'stripe', 'ecommerce'],
      },
      {
        name: 'pg-row-level-lab',
        url: `https://github.com/${config.username}`,
        description: 'Worked examples of Postgres row-level security patterns and pitfalls.',
        language: 'PLpgSQL',
        languageColor: '#336790',
        tags: ['postgres', 'security'],
      },
      {
        name: 'cli-toolbox',
        url: `https://github.com/${config.username}`,
        description: 'A grab-bag of small Node.js CLI utilities for everyday scripting.',
        language: 'JavaScript',
        languageColor: '#f1e05a',
        tags: ['cli', 'nodejs'],
      },
    ],
  };
}
