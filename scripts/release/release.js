#!/usr/bin/env node
/**
 * Releases patch versions of the maintenance branches. See README.md in this
 * folder.
 *
 * Usage
 *   node scripts/release/release.js --dry-run
 *   node scripts/release/release.js --branches "25.3 24.10"
 *
 * Without --branches, every branch that is ready is released.
 * With --dry-run, the script prints the state of all branches and what a run
 * would do, and changes nothing.
 */
import { execFileSync } from 'node:child_process';
import { appendFileSync, readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { createPlan, selectBranches } from './plan.js';
import { renderPlan, renderResults, renderSelection } from './report.js';
import { runReleases } from './run.js';
import { createGit, createGitHub, createRegistry, createUrlChecker, sleep } from './sources.js';
import { createTeamCity } from './teamcity.js';

const config = JSON.parse(readFileSync(new URL('./config.json', import.meta.url), 'utf8'));

const { values: options } = parseArgs({
  options: {
    branches: { type: 'string', default: '' },
    'dry-run': { type: 'boolean', default: false },
  },
});
const dryRun = options['dry-run'];
const requested = options.branches.split(/[\s,]+/u).filter(Boolean);

function getGitHubToken() {
  const token = process.env.GITHUB_TOKEN ?? process.env.GH_TOKEN;
  if (token) {
    return token;
  }
  try {
    // For a local dry-run: use the login of the GitHub CLI.
    return execFileSync('gh', ['auth', 'token'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    console.warn('No GitHub token found. Draft releases are not visible and the API rate limit is low.');
    return undefined;
  }
}

function writeSummary(markdown) {
  if (process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${markdown}\n\n`);
  }
}

async function main() {
  if (!dryRun && !process.env.TEAMCITY_TOKEN) {
    throw new Error('TEAMCITY_TOKEN is not set. Use --dry-run to only show the state of the branches.');
  }

  const { GITHUB_SERVER_URL, GITHUB_REPOSITORY, GITHUB_RUN_ID } = process.env;
  const deps = {
    config,
    git: createGit(),
    registry: createRegistry(),
    urlExists: createUrlChecker(),
    github: createGitHub({ repository: config.repository, token: getGitHubToken(), readOnly: dryRun }),
    sleep,
    now: () => new Date(),
    log: (message) => console.log(message),
    runUrl: GITHUB_RUN_ID ? `${GITHUB_SERVER_URL}/${GITHUB_REPOSITORY}/actions/runs/${GITHUB_RUN_ID}` : undefined,
  };

  const plan = await createPlan(config.branches, deps);
  const selection = selectBranches(plan, requested);
  const title = dryRun ? 'Release plan (dry-run)' : 'Release plan';
  console.log(`\n${renderPlan(plan)}\n\n${renderSelection(selection)}\n`);
  writeSummary(`## ${title}\n\n${renderPlan(plan, { markdown: true })}\n\n${renderSelection(selection)}`);

  if (dryRun) {
    console.log('Dry-run: nothing was changed.');
    return;
  }

  if (selection.selected.length === 0 && selection.skipped.length === 0) {
    console.log('Nothing to release.');
    return;
  }

  deps.teamcity = createTeamCity({
    url: config.teamcity.url,
    token: process.env.TEAMCITY_TOKEN,
    log: deps.log,
    pollSeconds: config.pollSeconds,
  });
  const outcome = await runReleases(plan, selection.selected, deps);
  const summary = renderResults(outcome, selection.skipped);
  console.log(`\n${summary}\n`);
  writeSummary(`## Release result\n\n${summary}`);

  // A branch that the run did not complete needs a person, so the run fails
  // and GitHub notifies who started it.
  const incomplete = outcome.results.filter((result) => result.status === 'failed' || result.status === 'skipped');
  for (const result of incomplete) {
    const where = result.failedStep ? ` at ${result.failedStep}` : '';
    console.log(`::error title=Release of ${result.branch} ${result.status}${where}::${result.detail}`);
  }
  if (outcome.distTag.status === 'failed') {
    console.log(`::error title=NPM latest dist-tag::${outcome.distTag.detail}`);
  }
  if (incomplete.length > 0 || outcome.distTag.status === 'failed' || selection.skipped.length > 0) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error);
  writeSummary(`## Release failed\n\n${error.message}`);
  process.exitCode = 1;
});
