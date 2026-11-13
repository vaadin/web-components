import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renderResults } from '../report.js';
import { BUILDS, checkReleaseNotes, runReleases, TIMEOUTS } from '../run.js';
import { commit, createDeps, createWorld, notes } from './fakes.js';

function setup() {
  const world = createWorld({ '24.10': '24.10.10', 25.3: '25.3.5', main: '25.4.0-alpha6' });
  return { world, deps: createDeps(world) };
}

const addCommit = (world, ...branches) => branches.forEach((branch) => world.branches[branch].commits.push(commit()));
const buildTypes = (world) => world.builds.map((build) => build.buildType);
const stepNames = (result) => result.steps.map((step) => (step.failed ? `${step.name}:failed` : step.name));
const release = (world, version) => world.releases.find((candidate) => candidate.tag_name === `v${version}`);
const fail = (message) => () => {
  throw new Error(message);
};

test('checkReleaseNotes accepts notes with the docs link and changes', () => {
  assert.deepEqual(checkReleaseNotes(notes('25.3.6'), 'https://cdn.vaadin.com/vaadin-web-components/25.3.6/'), []);
});

test('checkReleaseNotes rejects empty notes', () => {
  assert.deepEqual(checkReleaseNotes('  \n', 'https://docs/'), ['the release notes are empty']);
  assert.deepEqual(checkReleaseNotes(null, 'https://docs/'), ['the release notes are empty']);
});

test('checkReleaseNotes rejects notes without the docs link or without changes', () => {
  const body = '[API Documentation →](https://docs/25.3.5/)\n\n### No Changes Since [v25.3.5](https://x)';
  assert.deepEqual(checkReleaseNotes(body, 'https://docs/25.3.6/'), [
    'the release notes do not link to the API docs',
    'the release notes list no changes',
  ]);
});

test('releases a branch through all steps', async () => {
  const { world, deps } = setup();
  addCommit(world, '25.3');
  const { results, distTag } = await runReleases(['25.3'], deps);

  assert.equal(results[0].status, 'done');
  assert.equal(results[0].version, '25.3.6');
  assert.deepEqual(stepNames(results[0]), ['release', 'registry', 'docs', 'github-release', 'flow']);
  assert.deepEqual(world.builds, [
    {
      buildType: BUILDS.release,
      properties: { CheckoutBranch: '25.3', version: '25.3.6' },
      comment: 'Started by a test',
      timeoutMinutes: TIMEOUTS.release,
    },
    {
      buildType: BUILDS.docs,
      properties: { CheckoutBranch: '25.3', version: '25.3.6', tag: 'v25.3.6' },
      comment: 'Started by a test',
      timeoutMinutes: TIMEOUTS.docs,
    },
    { buildType: BUILDS.flow, branch: '25.3', comment: 'Started by a test', timeoutMinutes: TIMEOUTS.flow },
  ]);
  assert.equal(release(world, '25.3.6').draft, false);
  assert.equal(release(world, '25.3.6').makeLatest, true);
  assert.equal(results[0].steps.at(-1).url, 'https://github.com/vaadin/flow-components/pull/25.3');
  assert.equal(distTag, null);
});

test('releases the branches one after the other', async () => {
  const { world, deps } = setup();
  addCommit(world, '24.10', '25.3');
  const { results } = await runReleases(['24.10', '25.3'], deps);
  assert.deepEqual(
    results.map((result) => `${result.branch} ${result.status} ${result.version}`),
    ['24.10 done 24.10.11', '25.3 done 25.3.6'],
  );
  // No step of a branch starts before the previous branch is complete
  const { release: releaseBuild, docs, flow, distTag } = BUILDS;
  assert.deepEqual(buildTypes(world), [releaseBuild, docs, flow, releaseBuild, docs, flow]);
  assert.ok(!buildTypes(world).includes(distTag));
});

test('does nothing for a selected branch without changes', async () => {
  const { world, deps } = setup();
  const { results } = await runReleases(['24.10', '25.3'], deps);
  assert.deepEqual(
    results.map((result) => result.status),
    ['nothing to do', 'nothing to do'],
  );
  assert.deepEqual(world.builds, []);
});

test('a failed branch does not stop the other branches', async () => {
  const { world, deps } = setup();
  addCommit(world, '24.10', '25.3');
  const releaseEffect = world.buildEffects[BUILDS.release];
  world.buildEffects[BUILDS.release] = (build) =>
    build.properties.CheckoutBranch === '24.10' ? fail('Exit code 1')() : releaseEffect(build);

  const { results } = await runReleases(['24.10', '25.3'], deps);
  assert.equal(results[0].status, 'failed');
  assert.equal(results[0].failedStep, 'release');
  assert.equal(results[0].detail, 'TeamCity build failed: Exit code 1');
  assert.equal(results[0].steps[0].url, 'https://bender/build/1');
  assert.equal(results[1].status, 'done');
});

test('a branch whose state cannot be read fails alone', async () => {
  const { world, deps } = setup();
  addCommit(world, '25.3');
  const { readJson } = deps.git;
  deps.git.readJson = (branch) => (branch === '24.10' ? Promise.reject(new Error('network down')) : readJson(branch));
  const { results } = await runReleases(['24.10', '25.3'], deps);
  assert.equal(results[0].failedStep, 'plan');
  assert.equal(results[0].detail, 'network down');
  assert.equal(results[1].status, 'done');
});

test('a second run continues where the first one stopped', async () => {
  const { world, deps } = setup();
  addCommit(world, '25.3');
  const docsEffect = world.buildEffects[BUILDS.docs];
  world.buildEffects[BUILDS.docs] = fail('scp failed');

  const first = await runReleases(['25.3'], deps);
  assert.deepEqual(stepNames(first.results[0]), ['release', 'registry', 'docs:failed']);
  assert.equal(release(world, '25.3.6').draft, true);

  world.buildEffects[BUILDS.docs] = docsEffect;
  world.builds.length = 0;
  const second = await runReleases(['25.3'], deps);
  assert.equal(second.results[0].status, 'done');
  assert.equal(second.results[0].version, '25.3.6');
  assert.deepEqual(stepNames(second.results[0]), ['docs', 'github-release', 'flow']);
  assert.deepEqual(buildTypes(world), [BUILDS.docs, BUILDS.flow]);
  assert.equal(release(world, '25.3.6').draft, false);
  // The CDN was never asked before the docs existed
  assert.deepEqual([...world.cdnMissing], []);

  world.builds.length = 0;
  const third = await runReleases(['25.3'], deps);
  assert.equal(third.results[0].status, 'nothing to do');
  assert.deepEqual(world.builds, []);
});

test('a run after a failed publish releases a new version', async () => {
  const { world, deps } = setup();
  addCommit(world, '25.3');
  const releaseEffect = world.buildEffects[BUILDS.release];
  world.buildEffects[BUILDS.release] = ({ properties: { CheckoutBranch: branch, version } }) => {
    world.release(branch, version, { draft: true, packages: ['@vaadin/button'] });
    throw new Error('publish failed');
  };
  const first = await runReleases(['25.3'], deps);
  assert.equal(first.results[0].failedStep, 'release');

  world.buildEffects[BUILDS.release] = releaseEffect;
  const second = await runReleases(['25.3'], deps);
  assert.equal(second.results[0].status, 'done');
  assert.equal(second.results[0].version, '25.3.7');
  assert.equal(release(world, '25.3.7').draft, false);
});

test('stops a branch when the registry does not show all packages in time', async () => {
  const { world, deps } = setup();
  addCommit(world, '25.3');
  world.buildEffects[BUILDS.release] = ({ properties: { CheckoutBranch: branch, version } }) => {
    world.release(branch, version, { draft: true, packages: ['@vaadin/button'] });
  };
  const { results } = await runReleases(['25.3'], deps);
  assert.equal(results[0].failedStep, 'registry');
  assert.match(results[0].detail, /2 of 3 packages are not on NPM after 15 min: @vaadin\/grid, @vaadin\/text-field/u);
  assert.ok(world.clock >= TIMEOUTS.registry * 60000);
  assert.deepEqual(buildTypes(world), [BUILDS.release]);
});

test('waits until the registry shows all packages', async () => {
  const { world, deps } = setup();
  addCommit(world, '25.3');
  world.buildEffects[BUILDS.release] = ({ properties: { CheckoutBranch: branch, version } }) => {
    world.release(branch, version, { draft: true, packages: ['@vaadin/button'] });
  };
  const { sleep } = deps;
  deps.sleep = (ms) => {
    world.npm.add('@vaadin/grid@25.3.6').add('@vaadin/text-field@25.3.6');
    return sleep(ms);
  };
  const { results } = await runReleases(['25.3'], deps);
  assert.equal(results[0].status, 'done');
});

test('leaves the GitHub release a draft when the notes are empty', async () => {
  const { world, deps } = setup();
  addCommit(world, '25.3');
  const releaseEffect = world.buildEffects[BUILDS.release];
  world.buildEffects[BUILDS.release] = (build) => {
    releaseEffect(build);
    release(world, '25.3.6').body = '';
  };
  const { results } = await runReleases(['25.3'], deps);
  assert.equal(results[0].failedStep, 'github-release');
  assert.match(results[0].detail, /The draft release was not published: the release notes are empty/u);
  assert.equal(release(world, '25.3.6').draft, true);
});

test('leaves the GitHub release a draft when the CDN does not show the docs', async () => {
  const { world, deps } = setup();
  addCommit(world, '25.3');
  // Somebody opened the docs link of the draft before the docs were published
  world.cdnMissing.add('25.3.6');
  const { results } = await runReleases(['25.3'], deps);
  assert.equal(results[0].failedStep, 'github-release');
  assert.match(results[0].detail, /vaadin-web-components\/25\.3\.6\/ does not respond/u);
  assert.equal(release(world, '25.3.6').draft, true);
});

test('stops a branch when the release build created no GitHub release', async () => {
  const { world, deps } = setup();
  addCommit(world, '25.3');
  const releaseEffect = world.buildEffects[BUILDS.release];
  world.buildEffects[BUILDS.release] = (build) => {
    releaseEffect(build);
    world.releases.pop();
  };
  const { results } = await runReleases(['25.3'], deps);
  assert.equal(results[0].failedStep, 'github-release');
  assert.equal(results[0].detail, 'Found no GitHub release for v25.3.6');
});

test('reports the Flow build result when it opens no pull request', async () => {
  const { world, deps } = setup();
  addCommit(world, '25.3');
  world.buildEffects[BUILDS.flow] = () => {};
  const { results } = await runReleases(['25.3'], deps);
  assert.equal(results[0].status, 'done');
  assert.equal(results[0].steps.at(-1).detail, 'TeamCity build #3: Success');
});

test('only a release of the newest stable branch becomes the latest GitHub release', async () => {
  const { world, deps } = setup();
  addCommit(world, '24.10', 'main');
  await runReleases(['24.10', 'main'], deps);
  assert.equal(release(world, '24.10.11').makeLatest, false);
  assert.equal(release(world, '25.4.0-alpha7').makeLatest, false);
});

test('moves the latest dist-tag back after the release of an older branch', async () => {
  const { world, deps } = setup();
  addCommit(world, '24.10');
  const { distTag } = await runReleases(['24.10', '25.3'], deps);
  assert.deepEqual(distTag, { detail: 'latest moved back to 25.3', url: 'https://bender/build/4' });
  assert.deepEqual(world.builds.at(-1), {
    buildType: BUILDS.distTag,
    properties: { CheckoutBranch: '25.3' },
    comment: 'Started by a test',
    timeoutMinutes: TIMEOUTS.distTag,
  });
});

test('moves the latest dist-tag back when the release of the newest stable branch failed', async () => {
  const { world, deps } = setup();
  addCommit(world, '24.10', '25.3');
  const releaseEffect = world.buildEffects[BUILDS.release];
  world.buildEffects[BUILDS.release] = (build) =>
    build.properties.CheckoutBranch === '25.3' ? fail('install failed')() : releaseEffect(build);
  const { distTag } = await runReleases(['24.10', '25.3'], deps);
  assert.equal(distTag.detail, 'latest moved back to 25.3');
});

test('does not touch the latest dist-tag after a release of main only', async () => {
  const { world, deps } = setup();
  addCommit(world, 'main');
  const { results, distTag } = await runReleases(['main'], deps);
  assert.equal(results[0].version, '25.4.0-alpha7');
  assert.equal(distTag, null);
});

test('reports a failed dist-tag build', async () => {
  const { world, deps } = setup();
  addCommit(world, '24.10');
  world.buildEffects[BUILDS.distTag] = fail('npm error');
  const { distTag } = await runReleases(['24.10'], deps);
  assert.equal(distTag.failed, true);
  assert.equal(distTag.detail, 'TeamCity build failed: npm error');
});

test('the summary states the result and the failed step of every branch', async () => {
  const { world, deps } = setup();
  addCommit(world, '24.10', '25.3');
  world.buildEffects[BUILDS.docs] = ({ properties: { version } }) =>
    version === '24.10.11' ? fail('scp failed')() : world.docs.add(version);
  const summary = renderResults(await runReleases(['24.10', '25.3', 'main'], deps));
  assert.match(summary, /^\| 24\.10 \| 24\.10\.11 \| ❌ failed \| docs \| TeamCity build failed: scp failed \|$/mu);
  assert.match(
    summary,
    /^\| 25\.3 \| 25\.3\.6 \| ✅ done \| {2}\| 1 of 1 unreleased commits change shipped files \|$/mu,
  );
  assert.match(summary, /^\| main \| 25\.4\.0-alpha6 \| ✅ nothing to do \| {2}\| nothing to do \|$/mu);
  assert.match(summary, /^- ❌ docs: \[TeamCity build failed: scp failed\]\(https:\/\/bender\/build\/2\)$/mu);
  assert.match(summary, /^- ✅ github-release: \[published as latest\]/mu);
  assert.doesNotMatch(summary, /dist-tag/u);
});
