/* eslint-disable camelcase -- ids of the workflow inputs */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
  compareBranches,
  compareVersions,
  currentVersion,
  inputToBranch,
  isShippedFile,
  isStable,
  nextVersion,
  planBranch,
  readSelection,
  readWorkflowBranches,
} from '../plan.js';
import { renderPlan, renderPlanText } from '../report.js';
import { commit, createDeps, createWorld } from './fakes.js';

function setup() {
  const world = createWorld({ '24.10': '24.10.10', 25.3: '25.3.5', main: '25.4.0-alpha6' });
  return { world, deps: createDeps(world) };
}

test('nextVersion increments the patch of a stable version', () => {
  assert.equal(nextVersion('24.10.9'), '24.10.10');
  assert.equal(nextVersion('25.3.0'), '25.3.1');
});

test('nextVersion increments the number of a pre-release', () => {
  assert.equal(nextVersion('25.4.0-alpha6'), '25.4.0-alpha7');
  assert.equal(nextVersion('25.4.0-alpha0'), '25.4.0-alpha1');
  assert.equal(nextVersion('25.4.0-rc1'), '25.4.0-rc2');
});

test('nextVersion rejects everything that is not a release version', () => {
  for (const version of ['', undefined, '24.10', 'v24.10.3', '24.10.3-dev.4b20a0c55']) {
    assert.throws(() => nextVersion(version), /Not a release version/u, String(version));
  }
});

test('compareVersions orders by number, and pre-releases before the stable version', () => {
  const sorted = ['25.3.0', '25.3.0-rc1', '25.3.0-alpha14', '25.3.0-beta2', '25.3.0-alpha2', '25.3.10', '25.3.9'];
  assert.deepEqual(sorted.sort(compareVersions), [
    '25.3.0-alpha2',
    '25.3.0-alpha14',
    '25.3.0-beta2',
    '25.3.0-rc1',
    '25.3.0',
    '25.3.9',
    '25.3.10',
  ]);
});

test('isStable is false for a pre-release', () => {
  assert.equal(isStable('24.10.3'), true);
  assert.equal(isStable('25.4.0-rc1'), false);
});

test('currentVersion is the version of lerna.json when no tag is higher', () => {
  const tags = ['v24.10.9', 'v24.10.10', 'v24.1.99', 'v25.3.5', 'v24.10.11-dev', 'latest'];
  assert.equal(currentVersion('24.10.10', tags), '24.10.10');
});

test('currentVersion is a higher tag of the same version line', () => {
  assert.equal(currentVersion('24.10.10', ['v24.10.10', 'v24.10.11', 'v24.9.30', 'v25.3.5']), '24.10.11');
  assert.equal(currentVersion('25.4.0-alpha6', ['v25.4.0-alpha6', 'v25.4.0-alpha7']), '25.4.0-alpha7');
});

test('isShippedFile accepts package files outside of test folders', () => {
  for (const file of ['packages/button/src/vaadin-button.js', 'packages/button/package.json']) {
    assert.equal(isShippedFile(file), true, file);
  }
  for (const file of [
    'packages/button/test/button.test.js',
    'packages/button/test/visual/lumo/screenshots/button/baseline/basic.png',
    'test/integration/dialog-button.test.js',
    'dev/button.html',
    '.github/workflows/release.yml',
    'yarn.lock',
  ]) {
    assert.equal(isShippedFile(file), false, file);
  }
});

test('the checkboxes of the release workflow are the list of branches', () => {
  const workflow = readFileSync(new URL('../../../.github/workflows/release.yml', import.meta.url), 'utf8');
  const branches = readWorkflowBranches(workflow);
  assert.ok(branches.length > 1);
  assert.ok(branches.includes('main'));
  assert.ok(branches.every((branch) => branch === 'main' || /^\d+\.\d+$/u.test(branch)));
  // The newest stable branch must be one of them
  assert.ok(branches.includes(/LATEST_BRANCH: '(.+)'/u.exec(workflow)[1]));
});

test('inputToBranch converts the id of a checkbox to its branch', () => {
  assert.equal(inputToBranch('v24_10'), '24.10');
  assert.equal(inputToBranch('main'), 'main');
});

test('compareBranches orders by version, main last', () => {
  assert.deepEqual(['main', '25.3', '24.10', '24.9', '23.6'].sort(compareBranches), [
    '23.6',
    '24.9',
    '24.10',
    '25.3',
    'main',
  ]);
});

test('readSelection takes the ticked branches of the workflow run, oldest first', () => {
  const inputs = { v25_3: true, v24_10: true, v24_9: false, main: true, 'dry-run': false };
  assert.deepEqual(readSelection(inputs, { 'dry-run': false }, []), {
    dryRun: false,
    selected: ['24.10', '25.3', 'main'],
  });
});

test('readSelection makes a dry-run when the input or the flag says so', () => {
  assert.equal(readSelection({ v25_3: true, 'dry-run': true }, { 'dry-run': false }, []).dryRun, true);
  assert.equal(readSelection({ v25_3: 'true', 'dry-run': 'true' }, { 'dry-run': false }, []).dryRun, true);
  assert.equal(readSelection({}, { 'dry-run': true }, ['25.3']).dryRun, true);
  assert.deepEqual(readSelection({}, { 'dry-run': false }, ['25.3', '24.10']), {
    dryRun: false,
    selected: ['24.10', '25.3'],
  });
});

test('a released branch without new commits has nothing to do', async () => {
  const { deps } = setup();
  const plan = await planBranch('25.3', deps);
  assert.deepEqual(plan.steps, []);
  assert.equal(plan.current, '25.3.5');
  assert.equal(plan.reason, 'nothing to do');
});

test('commits that change shipped files get a new patch release', async () => {
  const { world, deps } = setup();
  world.branches['25.3'].commits = [commit(), commit('packages/grid/test/grid.test.js')];
  const plan = await planBranch('25.3', deps);
  assert.equal(plan.version, '25.3.6');
  assert.deepEqual(plan.steps, ['release', 'registry', 'docs', 'github-release', 'flow']);
  assert.equal(plan.reason, '1 of 2 unreleased commits change shipped files');
  assert.equal(plan.packages.length, 3);
});

test('commits that change no shipped file get no release', async () => {
  const { world, deps } = setup();
  world.branches['25.3'].commits = [commit('packages/grid/test/grid.test.js'), commit('.github/workflows/x.yml')];
  const plan = await planBranch('25.3', deps);
  assert.deepEqual(plan.steps, []);
  assert.equal(plan.reason, 'no unreleased commit changes shipped files');
});

test('main gets the next pre-release', async () => {
  const { world, deps } = setup();
  world.branches.main.commits = [commit()];
  const plan = await planBranch('main', deps);
  assert.equal(plan.version, '25.4.0-alpha7');
});

test('a release that failed during the publish is replaced by a new version', async () => {
  const { world, deps } = setup();
  world.release('25.3', '25.3.6', { draft: true, packages: ['@vaadin/button'] });
  const plan = await planBranch('25.3', deps);
  assert.equal(plan.version, '25.3.7');
  assert.equal(plan.steps[0], 'release');
  assert.equal(plan.reason, '25.3.6 is not complete on NPM (2 packages missing)');
});

test('a tag that a failed release left behind is not used again', async () => {
  const { world, deps } = setup();
  // Somebody removed the release commit, but not the tag
  world.tags.set('v25.3.6', 'sha-v25.3.6');
  const plan = await planBranch('25.3', deps);
  assert.equal(plan.current, '25.3.6');
  assert.equal(plan.version, '25.3.7');
});

test('a version without a tag, like after a bump of main, gets its first release', async () => {
  const { world, deps } = setup();
  world.branches.main.lernaVersion = '25.5.0-alpha0';
  const plan = await planBranch('main', deps);
  assert.equal(plan.version, '25.5.0-alpha1');
  assert.equal(plan.reason, '25.5.0-alpha0 has no release tag');
});

test('a release without API docs continues at the docs', async () => {
  const { world, deps } = setup();
  world.release('25.3', '25.3.6', { draft: true });
  const plan = await planBranch('25.3', deps);
  assert.equal(plan.version, '25.3.6');
  assert.deepEqual(plan.steps, ['docs', 'github-release', 'flow']);
  assert.equal(plan.reason, 'release of 25.3.6 is not complete');
});

test('a release with a draft GitHub release continues there', async () => {
  const { world, deps } = setup();
  world.release('25.3', '25.3.6', { draft: true });
  world.docs.add('25.3.6');
  const plan = await planBranch('25.3', deps);
  assert.deepEqual(plan.steps, ['github-release', 'flow']);
});

test('the plan does not ask the CDN for docs', async () => {
  const { world, deps } = setup();
  world.release('25.3', '25.3.6', { draft: true });
  await planBranch('25.3', deps);
  assert.deepEqual([...world.cdnMissing], []);
});

test('the overview shows what a run does for every branch', async () => {
  const { world, deps } = setup();
  world.branches['25.3'].commits = [commit()];
  const plans = [await planBranch('24.10', deps), await planBranch('25.3', deps)];
  plans.push({ branch: 'main', commits: [], steps: [], error: 'network down' });
  assert.equal(
    renderPlanText(plans),
    [
      'Branch  Current   Commits  A run does',
      '------  --------  -------  --------------------------------------------------------------',
      '24.10   24.10.10  0        nothing to do',
      '25.3    25.3.5    1        release 25.3.6: 1 of 1 unreleased commits change shipped files',
      'main              0        error: network down',
    ].join('\n'),
  );
  const markdown = renderPlan(plans);
  assert.match(markdown, /^\| 25\.3 \| 25\.3\.5 \| 1 \| release 25\.3\.6: 1 of 1 unreleased commits/mu);
  assert.match(
    markdown,
    /<summary>25\.3: 1 unreleased commits<\/summary>\n\n- \[sha-pac\]\(https:.*\) fix: something/u,
  );
});
