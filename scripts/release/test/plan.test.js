/* eslint-disable camelcase -- fields of the GitHub API */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createPlan, getFlowState, getSteps, selectBranches } from '../plan.js';
import { renderPlan, renderSelection } from '../report.js';
import { commit, createDeps, createWorld } from './fakes.js';

const BRANCHES = ['25.3', '24.9', '24.10'];

function setup() {
  const world = createWorld({ 24.9: '24.9.22', '24.10': '24.10.10', 25.3: '25.3.5' });
  return { world, deps: createDeps(world) };
}

const byBranch = (plan, branch) => plan.find((entry) => entry.branch === branch);

test('createPlan orders the branches oldest version line first', async () => {
  const { deps } = setup();
  const plan = await createPlan(BRANCHES, deps);
  assert.deepEqual(
    plan.map((entry) => entry.branch),
    ['24.9', '24.10', '25.3'],
  );
});

test('createPlan reports released branches as up-to-date, without an action', async () => {
  const { deps } = setup();
  const plan = await createPlan(BRANCHES, deps);
  for (const entry of plan) {
    assert.equal(entry.state, 'up-to-date');
    assert.equal(entry.action, null);
  }
});

test('createPlan makes a branch with shipped commits and green CI a ready candidate', async () => {
  const { world, deps } = setup();
  world.addCommits('25.3', commit(), commit('packages/grid/test/grid.test.js'));
  const entry = byBranch(await createPlan(BRANCHES, deps), '25.3');
  assert.equal(entry.state, 'candidate');
  assert.equal(entry.version, '25.3.6');
  assert.equal(entry.commits.length, 2);
  assert.equal(entry.shippedCommits, 1);
  assert.deepEqual(entry.readiness, { ready: true, reasons: [] });
  assert.equal(entry.action, 'release');
});

test('createPlan gives a candidate that is not ready no action', async () => {
  const { world, deps } = setup();
  world.addCommits('24.10', commit());
  world.openPulls['24.10'] = [{ number: 5 }];
  const entry = byBranch(await createPlan(BRANCHES, deps), '24.10');
  assert.equal(entry.state, 'candidate');
  assert.deepEqual(entry.readiness.reasons, ['open pull requests: #5']);
  assert.equal(entry.action, null);
});

test('createPlan uses the CI result of the merged pull request when the commit has none', async () => {
  const { world, deps } = setup();
  world.addCommits('25.3', commit());
  const headSha = world.branches['25.3'].head.sha;
  deps.github.getChecks = (sha) =>
    Promise.resolve({
      checkRuns: sha === 'pull-head' ? [{ id: 1, name: 'Chrome', status: 'completed', conclusion: 'failure' }] : [],
      statuses: [],
    });
  deps.github.getMergedPull = (sha, branch) =>
    Promise.resolve(sha === headSha && branch === '25.3' ? { head: { sha: 'pull-head' } } : null);
  const entry = byBranch(await createPlan(BRANCHES, deps), '25.3');
  assert.deepEqual(entry.readiness.reasons, ['CI failed: Chrome']);
});

test('createPlan limits the cherry-pick search to the configured age', async () => {
  const { world } = setup();
  const deps = createDeps(world, { pendingPickMaxAgeDays: 30 });
  world.addCommits('25.3', commit());
  const queries = [];
  deps.github.searchPulls = (query) => {
    queries.push(query);
    return Promise.resolve([]);
  };
  await createPlan(BRANCHES, deps);
  assert.deepEqual(queries, [
    'is:merged label:"target/25.3" -label:"cherry-picked-25.3" merged:>=2026-10-14',
    'is:merged label:"need to pick manually 25.3" merged:>=2026-10-14',
  ]);
});

test('createPlan continues a release with packages missing on NPM, and does not bump the version', async () => {
  const { world, deps } = setup();
  world.release('24.10', '24.10.11', { draft: true, packages: ['@vaadin/button'] });
  world.addCommits('24.10', commit());
  const entry = byBranch(await createPlan(BRANCHES, deps), '24.10');
  assert.equal(entry.state, 'incomplete');
  assert.equal(entry.version, '24.10.11');
  assert.equal(entry.resumeFrom, 'publish');
  assert.equal(entry.action, 'continue');
});

test('createPlan continues from the GitHub release when it is still a draft', async () => {
  const { world, deps } = setup();
  world.release('24.10', '24.10.11', { draft: true });
  world.docs.add('24.10.11');
  const entry = byBranch(await createPlan(BRANCHES, deps), '24.10');
  assert.equal(entry.resumeFrom, 'github-release');
  assert.equal(entry.action, 'continue');
});

test('createPlan blocks a branch whose lerna.json and tags disagree', async () => {
  const { world, deps } = setup();
  world.tags.set('v24.10.11', 'not-on-branch');
  const entry = byBranch(await createPlan(BRANCHES, deps), '24.10');
  assert.equal(entry.state, 'blocked');
  assert.equal(entry.action, null);
});

test('createPlan keeps the other branches when one cannot be read', async () => {
  const { deps } = setup();
  const { readJson } = deps.git;
  deps.git.readJson = (branch, path) =>
    branch === '24.10' ? Promise.reject(new Error('network down')) : readJson(branch, path);
  const plan = await createPlan(BRANCHES, deps);
  assert.deepEqual(
    plan.map((entry) => entry.state),
    ['up-to-date', 'error', 'up-to-date'],
  );
  assert.equal(byBranch(plan, '24.10').reason, 'network down');
  assert.match(renderPlan(plan), /24\.10\s+error\s+0\s+network down/u);
});

test('getFlowState compares the version in the Flow components with the release', async () => {
  const { world, deps } = setup();
  assert.deepEqual(await getFlowState('25.3', '25.3.5', deps), { state: 'updated', version: '25.3.5' });
  assert.deepEqual(await getFlowState('25.3', '25.3.6', deps), { state: 'outdated', version: '25.3.5' });
  world.flowVersions['25.3'] = undefined;
  assert.deepEqual(await getFlowState('25.3', '25.3.6', deps), { state: 'unknown', version: null });
});

test('getFlowState finds the open pull request of the update build', async () => {
  const { world, deps } = setup();
  world.flowPulls.push(
    { base: '25.3', title: 'fix: something else', html_url: 'other' },
    { base: '25.3', title: 'chore: Update NpmPackages Webjars versions (25.3)', html_url: 'update' },
  );
  assert.deepEqual(await getFlowState('25.3', '25.3.6', deps), { state: 'pr-open', version: '25.3.5', url: 'update' });
});

test('selectBranches takes every branch with an action by default', async () => {
  const { world, deps } = setup();
  world.addCommits('25.3', commit());
  world.addCommits('24.9', commit());
  world.release('24.10', '24.10.11', { draft: true });
  const { selected, skipped } = selectBranches(await createPlan(BRANCHES, deps));
  assert.deepEqual(
    selected.map((entry) => `${entry.branch} ${entry.action} ${entry.version}`),
    ['24.9 release 24.9.23', '24.10 continue 24.10.11', '25.3 release 25.3.6'],
  );
  assert.deepEqual(skipped, []);
});

test('selectBranches limits the run to the requested branches', async () => {
  const { world, deps } = setup();
  world.addCommits('25.3', commit());
  world.addCommits('24.9', commit());
  const { selected, skipped } = selectBranches(await createPlan(BRANCHES, deps), ['24.9']);
  assert.deepEqual(
    selected.map((entry) => entry.branch),
    ['24.9'],
  );
  assert.deepEqual(skipped, []);
});

test('selectBranches does not release a requested branch that is not ready', async () => {
  const { world, deps } = setup();
  world.addCommits('25.3', commit('packages/button/test/button.test.js'));
  const selection = selectBranches(await createPlan(BRANCHES, deps), ['25.3', '24.10', '22.0']);
  assert.deepEqual(selection.selected, []);
  assert.deepEqual(selection.skipped, [
    { branch: '25.3', reason: 'not ready: no unreleased commit changes shipped files' },
    { branch: '24.10', reason: 'nothing to release' },
    { branch: '22.0', reason: 'not in the branch list of the configuration' },
  ]);
  assert.match(renderSelection(selection), /- 25\.3: skipped, not ready/u);
});

test('getSteps starts a new release at the release build', () => {
  assert.deepEqual(getSteps({ state: 'candidate' }), ['release', 'registry', 'docs', 'github-release', 'flow']);
});

test('getSteps starts an incomplete release at the missing step', () => {
  const steps = (resumeFrom) => getSteps({ state: 'incomplete', resumeFrom });
  assert.deepEqual(steps('publish'), ['publish', 'registry', 'docs', 'github-release', 'flow']);
  assert.deepEqual(steps('docs'), ['docs', 'github-release', 'flow']);
  assert.deepEqual(steps('github-release'), ['github-release', 'flow']);
  assert.deepEqual(steps('flow'), ['flow']);
});

test('renderPlan prints one row per branch', async () => {
  const { world, deps } = setup();
  world.addCommits('25.3', commit());
  const plan = await createPlan(BRANCHES, deps);
  assert.equal(
    renderPlan(plan),
    [
      'Branch  State       Current   Next    Unreleased commits  Ready',
      '------  ----------  --------  ------  ------------------  ------------------',
      '24.9    up-to-date  24.9.22           0                   nothing to release',
      '24.10   up-to-date  24.10.10          0                   nothing to release',
      '25.3    candidate   25.3.5    25.3.6  1 (1 shipped)       yes',
    ].join('\n'),
  );
  assert.match(
    renderPlan(plan, { markdown: true }),
    /^\| 25\.3 \| candidate \| 25\.3\.5 \| 25\.3\.6 \| 1 \(1 shipped\) \| yes \|$/mu,
  );
});
