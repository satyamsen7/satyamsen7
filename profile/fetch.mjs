#!/usr/bin/env node
// Fetches public GitHub data via the GraphQL API and writes profile/data/github.json.
// Requires GITHUB_TOKEN in the environment. With no token, prints a message and exits 0.
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const token = process.env.GITHUB_TOKEN;
if (!token) {
  console.log('No GITHUB_TOKEN set — skipping GitHub data fetch. Cards will render with sample data.');
  process.exit(0);
}

const config = JSON.parse(await readFile(path.join(__dirname, 'config.json'), 'utf8'));
const username = config.username;

const QUERY = /* GraphQL */ `
  query ($login: String!, $prQuery: String!, $issueQuery: String!) {
    user(login: $login) {
      login
      name
      followers { totalCount }
      pinnedItems(first: 6, types: [REPOSITORY]) {
        nodes {
          ... on Repository {
            name
            url
            description
            stargazerCount
            primaryLanguage { name color }
            repositoryTopics(first: 5) { nodes { topic { name } } }
          }
        }
      }
      repositories(
        first: 100
        ownerAffiliations: OWNER
        isFork: false
        privacy: PUBLIC
        orderBy: { field: STARGAZERS, direction: DESC }
      ) {
        totalCount
        nodes {
          name
          url
          description
          stargazerCount
          pushedAt
          primaryLanguage { name color }
          languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
            edges { size node { name color } }
          }
          repositoryTopics(first: 5) { nodes { topic { name } } }
        }
      }
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays { date contributionCount }
          }
        }
        totalCommitContributions
        totalPullRequestContributions
        totalIssueContributions
        totalRepositoriesWithContributedCommits
      }
    }
    pulls: search(query: $prQuery, type: ISSUE) { issueCount }
    issues: search(query: $issueQuery, type: ISSUE) { issueCount }
  }
`;

async function graphql(query, variables) {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'profile-cards-fetch',
    },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) {
    throw new Error(`GitHub GraphQL request failed: ${res.status} ${await res.text()}`);
  }
  const json = await res.json();
  if (json.errors) {
    throw new Error(`GitHub GraphQL errors: ${JSON.stringify(json.errors)}`);
  }
  return json.data;
}

function longestAndCurrentStreak(weeks) {
  const days = weeks.flatMap((w) => w.contributionDays).sort((a, b) => (a.date < b.date ? -1 : 1));

  let longest = 0;
  let longestStart = null;
  let longestEnd = null;
  let run = 0;
  let runStart = null;

  for (const day of days) {
    if (day.contributionCount > 0) {
      if (run === 0) runStart = day.date;
      run += 1;
      if (run > longest) {
        longest = run;
        longestStart = runStart;
        longestEnd = day.date;
      }
    } else {
      run = 0;
      runStart = null;
    }
  }

  let current = 0;
  let currentEnd = days.length ? days[days.length - 1].date : null;
  for (let i = days.length - 1; i >= 0; i -= 1) {
    if (days[i].contributionCount > 0) {
      current += 1;
    } else {
      // allow today to be empty without breaking the streak
      if (i === days.length - 1) continue;
      break;
    }
  }
  let currentStart = null;
  if (current > 0) {
    currentStart = days[Math.max(0, days.length - current)].date;
  }

  return {
    longest,
    longestStart,
    longestEnd,
    current,
    currentStart,
    currentEnd,
  };
}

function languagePercentages(repos) {
  const totals = new Map();
  for (const repo of repos) {
    for (const edge of repo.languages?.edges ?? []) {
      const name = edge.node.name;
      const prev = totals.get(name) ?? { size: 0, color: edge.node.color };
      prev.size += edge.size;
      totals.set(name, prev);
    }
  }
  const grandTotal = [...totals.values()].reduce((sum, v) => sum + v.size, 0) || 1;
  return [...totals.entries()]
    .map(([name, v]) => ({ name, color: v.color, percent: (v.size / grandTotal) * 100 }))
    .sort((a, b) => b.percent - a.percent);
}

try {
  const data = await graphql(QUERY, {
    login: username,
    prQuery: `author:${username} type:pr`,
    issueQuery: `author:${username} type:issue`,
  });

  const user = data.user;
  const repos = user.repositories.nodes;
  const calendar = user.contributionsCollection.contributionCalendar;
  const streaks = longestAndCurrentStreak(calendar.weeks);
  const totalStars = repos.reduce((sum, r) => sum + r.stargazerCount, 0);

  const toCard = (r) => ({
    name: r.name,
    url: r.url,
    description: r.description ?? '',
    language: r.primaryLanguage?.name ?? null,
    languageColor: r.primaryLanguage?.color ?? null,
    tags: r.repositoryTopics.nodes.map((n) => n.topic.name).slice(0, 3),
  });

  const pinned = (user.pinnedItems.nodes ?? []).filter(Boolean).map(toCard);
  const byStars = [...repos]
    .sort((a, b) => b.stargazerCount - a.stargazerCount || new Date(b.pushedAt) - new Date(a.pushedAt))
    .map(toCard);

  const seen = new Set();
  const topRepos = [...pinned, ...byStars]
    .filter((r) => (seen.has(r.name) ? false : (seen.add(r.name), true)))
    .slice(0, 4);

  const output = {
    fetchedAt: new Date().toISOString(),
    username: user.login,
    name: user.name,
    followers: user.followers.totalCount,
    repoCount: user.repositories.totalCount,
    totalStars,
    commits: user.contributionsCollection.totalCommitContributions,
    pullRequests: data.pulls.issueCount,
    issues: data.issues.issueCount,
    contributions: {
      total: calendar.totalContributions,
      weeks: calendar.weeks,
      longestStreak: streaks,
    },
    languages: languagePercentages(repos),
    topRepos,
  };

  await mkdir(path.join(ROOT, 'profile', 'data'), { recursive: true });
  await writeFile(
    path.join(ROOT, 'profile', 'data', 'github.json'),
    JSON.stringify(output, null, 2),
  );
  console.log(`Wrote profile/data/github.json for ${username}`);
} catch (err) {
  console.error('Failed to fetch GitHub data:', err.message);
  process.exit(1);
}
