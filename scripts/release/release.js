#!/usr/bin/env node
/**
 * Releases the branches of this repository through the TeamCity builds. See
 * README.md in this folder.
 *
 * Usage
 *   node scripts/release/release.js --dry-run     Show what a run does, for all branches
 *   node scripts/release/release.js 24.10 25.3    Release the given branches
 *
 * The release workflow passes its inputs in RELEASE_INPUTS instead.
 */
import { execFileSync } from 'node:child_process';
import { appendFileSync, readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { compareBranches, planBranch, readSelection, readWorkflowBranches } from './plan.js';
import { renderPlan, renderPlanText, renderResults } from './report.js';
import { runReleases } from './run.js';
import { createGit, createGitHub, createRegistry, createUrlChecker, sleep } from './sources.js';
import { createTeamCity } from './teamcity.js';

const WORKFLOW = new URL('../../.github/workflows/release.yml', import.meta.url);
const { GITHUB_SERVER_URL, GITHUB_REPOSITORY, GITHUB_RUN_ID, GITHUB_STEP_SUMMARY } = process.env;

function getGitHubToken() {
  const token = process.env.GITHUB_TOKEN ?? process.env.GH_TOKEN;
  if (token) {
    return token;
  }
  try {
    // For a local dry-run: use the login of the GitHub CLI.
    return execFileSync('gh', ['auth', 'token'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return undefined;
  }
}

function writeSummary(markdown) {
  if (GITHUB_STEP_SUMMARY) {
    appendFileSync(GITHUB_STEP_SUMMARY, `${markdown}\n\n`);
  }
}

async function main() {
  const { values, positionals } = parseArgs({
    options: { 'dry-run': { type: 'boolean', default: false } },
    allowPositionals: true,
  });
  const allBranches = readWorkflowBranches(readFileSync(WORKFLOW, 'utf8')).sort(compareBranches);
  const { dryRun, selected } = readSelection(JSON.parse(process.env.RELEASE_INPUTS ?? '{}'), values, positionals);
  const unknown = selected.filter((branch) => !allBranches.includes(branch));
  if (unknown.length > 0) {
    throw new Error(`Not a branch of the release workflow: ${unknown.join(', ')}`);
  }

  const deps = {
    git: createGit(),
    registry: createRegistry(),
    urlExists: createUrlChecker(),
    github: createGitHub({ repository: 'vaadin/web-components', token: getGitHubToken(), readOnly: dryRun }),
    sleep,
    now: () => Date.now(),
    log: (message) => console.log(message),
  };

  if (dryRun) {
    const plans = [];
    for (const branch of allBranches) {
      plans.push(
        await planBranch(branch, deps).catch((error) => ({ branch, commits: [], steps: [], error: error.message })),
      );
    }
    console.log(`\n${renderPlanText(plans)}\n\nDry-run: nothing was changed.`);
    writeSummary(`## Release plan (dry-run)\n\n${renderPlan(plans)}`);
    return;
  }

  if (selected.length === 0) {
    console.log('No branch is selected.');
    return;
  }
  if (!process.env.TEAMCITY_TOKEN || !allBranches.includes(process.env.LATEST_BRANCH)) {
    throw new Error('A release needs TEAMCITY_TOKEN, and LATEST_BRANCH set to the newest stable branch.');
  }
  const outcome = await runReleases(selected, {
    ...deps,
    latestBranch: process.env.LATEST_BRANCH,
    comment: `Started by the release workflow: ${GITHUB_SERVER_URL}/${GITHUB_REPOSITORY}/actions/runs/${GITHUB_RUN_ID}`,
    teamcity: createTeamCity({ url: 'https://bender.vaadin.com', token: process.env.TEAMCITY_TOKEN, log: deps.log }),
  });
  const summary = renderResults(outcome);
  console.log(`\n${summary}\n`);
  writeSummary(`## Release result\n\n${summary}`);

  // A failure needs a person, so the run fails and GitHub notifies who started it
  const failures = [...outcome.results, { ...outcome.distTag, branch: 'NPM latest dist-tag' }].filter(
    (result) => result.status === 'failed' || result.failed,
  );
  for (const failure of failures) {
    console.log(`::error title=${failure.branch}::${failure.detail}`);
  }
  process.exitCode = failures.length > 0 ? 1 : 0;
}

main().catch((error) => {
  console.error(error);
  writeSummary(`## Release failed\n\n${error.message}`);
  process.exitCode = 1;
});
