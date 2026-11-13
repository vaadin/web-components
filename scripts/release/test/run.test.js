import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createPlan, selectBranches } from '../plan.js';
import { renderResults } from '../report.js';
import { checkReleaseNotes, isHighestStable, runReleases } from '../run.js';
import { commit, config, createDeps, createWorld, notes } from './fakes.js';

const BRANCHES = ['24.9', '24.10', '25.3'];
const { releaseBuild, apiDocsBuild, flowUpdateBuild, fixDistTagBuild } = config.teamcity;

function setup(configOverrides) {
  const world = createWorld({ 24.9: '24.9.22', '24.10': '24.10.10', 25.3: '25.3.5' });
  return { world, deps: createDeps(world, configOverrides) };
}

/** Plans and runs like the command line entry does. */
async function run(deps, requested) {
  const plan = await createPlan(BRANCHES, deps);
  const selection = selectBranches(plan, requested);
  return runReleases(plan, selection.selected, deps);
}

const buildTypes = (world) => world.builds.map((build) => build.buildType);
const stepNames = (result) => result.steps.map((step) => `${step.name}:${step.status}`);
const release = (world, version) => world.releases.find((candidate) => candidate.tag_name === `v${version}`);
const fail = (message) => () => {
  throw new Error(message);
};

test('checkReleaseNotes accepts notes with the docs link and changes', () => {
  const docsUrl = 'https://cdn.vaadin.com/vaadin-web-components/25.3.6/';
  assert.deepEqual(checkReleaseNotes(notes('25.3.6'), docsUrl), []);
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

test('isHighestStable compares with all stable release tags', () => {
  const tags = ['v24.10.10', 'v25.3.5', 'v25.3.6', 'v25.4.0-alpha6', 'not-a-version'];
  assert.equal(isHighestStable('25.3.6', tags), true);
  assert.equal(isHighestStable('25.3.5', tags), false);
  assert.equal(isHighestStable('24.10.11', tags), false);
  assert.equal(isHighestStable('25.4.0-alpha7', tags), false);
});

test('releases a ready branch through all steps', async () => {
  const { world, deps } = setup();
  world.addCommits('25.3', commit());
  const { results, distTag } = await run(deps);

  assert.equal(results.length, 1);
  assert.equal(results[0].status, 'released');
  assert.equal(results[0].version, '25.3.6');
  assert.deepEqual(stepNames(results[0]), [
    'release:done',
    'registry:done',
    'docs:done',
    'github-release:done',
    'flow:done',
  ]);
  assert.deepEqual(world.builds, [
    {
      buildType: releaseBuild,
      properties: { CheckoutBranch: '25.3', version: '25.3.6' },
      comment: 'Started by the release workflow',
      timeoutMinutes: config.timeouts.releaseBuild,
    },
    {
      buildType: apiDocsBuild,
      properties: { CheckoutBranch: '25.3', version: '25.3.6', tag: 'v25.3.6' },
      comment: 'Started by the release workflow',
      timeoutMinutes: config.timeouts.apiDocsBuild,
    },
    {
      buildType: flowUpdateBuild,
      branch: '25.3',
      comment: 'Started by the release workflow',
      timeoutMinutes: config.timeouts.flowUpdateBuild,
    },
  ]);
  assert.equal(release(world, '25.3.6').draft, false);
  assert.equal(release(world, '25.3.6').makeLatest, true);
  assert.equal(results[0].steps.at(-1).url, 'https://github.com/vaadin/flow-components/pull/25.3');
  assert.equal(distTag.status, 'skipped');
});

test('releases the branches one after the other, oldest version line first', async () => {
  const { world, deps } = setup();
  for (const branch of BRANCHES) {
    world.addCommits(branch, commit());
  }
  const { results } = await run(deps);
  assert.deepEqual(
    results.map((result) => `${result.branch} ${result.status} ${result.version}`),
    ['24.9 released 24.9.23', '24.10 released 24.10.11', '25.3 released 25.3.6'],
  );
  // No step of a branch starts before the previous branch is complete.
  assert.deepEqual(buildTypes(world), [
    releaseBuild,
    apiDocsBuild,
    flowUpdateBuild,
    releaseBuild,
    apiDocsBuild,
    flowUpdateBuild,
    releaseBuild,
    apiDocsBuild,
    flowUpdateBuild,
  ]);
});

test('a failed branch does not stop the other branches', async () => {
  const { world, deps } = setup();
  world.addCommits('24.10', commit());
  world.addCommits('25.3', commit());
  const releaseEffect = world.buildEffects[releaseBuild];
  world.buildEffects[releaseBuild] = (build) =>
    build.properties.CheckoutBranch === '24.10'
      ? fail('Exit code 1 (Step: run release script)')()
      : releaseEffect(build);

  const { results } = await run(deps);
  assert.equal(results[0].branch, '24.10');
  assert.equal(results[0].status, 'failed');
  assert.equal(results[0].failedStep, 'release');
  assert.match(results[0].detail, /Exit code 1/u);
  assert.equal(results[0].steps[0].url, 'https://bender/build/1');
  assert.equal(results[1].branch, '25.3');
  assert.equal(results[1].status, 'released');
});

test('marks only the highest stable version as the latest GitHub release', async () => {
  const { world, deps } = setup();
  world.addCommits('24.10', commit());
  await run(deps);
  assert.equal(release(world, '24.10.11').draft, false);
  assert.equal(release(world, '24.10.11').makeLatest, false);
});

test('a second run after a failure continues where the first one stopped', async () => {
  const { world, deps } = setup();
  world.addCommits('25.3', commit());
  const docsEffect = world.buildEffects[apiDocsBuild];
  world.buildEffects[apiDocsBuild] = fail('scp failed');

  const first = await run(deps);
  assert.equal(first.results[0].failedStep, 'docs');
  assert.deepEqual(stepNames(first.results[0]), ['release:done', 'registry:done', 'docs:failed']);
  assert.equal(release(world, '25.3.6').draft, true);

  world.buildEffects[apiDocsBuild] = docsEffect;
  world.builds.length = 0;
  const second = await run(deps);
  assert.equal(second.results[0].status, 'continued');
  assert.equal(second.results[0].version, '25.3.6');
  assert.deepEqual(stepNames(second.results[0]), ['docs:done', 'github-release:done', 'flow:done']);
  assert.deepEqual(buildTypes(world), [apiDocsBuild, flowUpdateBuild]);
  assert.equal(release(world, '25.3.6').draft, false);

  world.builds.length = 0;
  const third = await run(deps);
  assert.deepEqual(third.results, []);
  assert.deepEqual(world.builds, []);
});

test('skips the steps whose result already exists', async () => {
  const { world, deps } = setup();
  world.release('24.10', '24.10.11', { draft: true });
  world.docs.add('24.10.11');
  world.flowVersions['24.10'] = '24.10.11';
  const { results } = await run(deps);
  assert.deepEqual(stepNames(results[0]), ['github-release:done', 'flow:skipped']);
  assert.deepEqual(world.builds, []);
});

test('does not continue a partial publish without a TeamCity build for it', async () => {
  const { world, deps } = setup();
  world.release('24.10', '24.10.11', { draft: true, packages: ['@vaadin/button'] });
  const { results, distTag } = await run(deps);
  assert.equal(results[0].status, 'failed');
  assert.equal(results[0].failedStep, 'publish');
  assert.equal(results[0].version, '24.10.11');
  assert.match(results[0].detail, /no build that publishes only the missing packages/u);
  assert.deepEqual(world.builds, []);
  assert.equal(distTag.status, 'skipped');
});

test('continues a partial publish with the configured TeamCity build', async () => {
  const { world, deps } = setup({ teamcity: { ...config.teamcity, resumeBuild: 'Resume' } });
  world.release('24.10', '24.10.11', { draft: true, packages: ['@vaadin/button'] });
  world.buildEffects.Resume = ({ properties: { version } }) => {
    world.branches['24.10'].packages.forEach((name) => world.npm.add(`${name}@${version}`));
  };
  const { results } = await run(deps);
  assert.equal(results[0].status, 'continued');
  assert.deepEqual(stepNames(results[0]), [
    'publish:done',
    'registry:done',
    'docs:done',
    'github-release:done',
    'flow:done',
  ]);
  assert.deepEqual(world.builds[0].properties, { CheckoutBranch: '24.10', version: '24.10.11' });
  assert.equal(world.builds[0].buildType, 'Resume');
});

test('stops a branch when the registry does not show all packages in time', async () => {
  const { world, deps } = setup();
  world.addCommits('25.3', commit());
  world.buildEffects[releaseBuild] = ({ properties: { CheckoutBranch: branch, version } }) => {
    world.release(branch, version, { draft: true, packages: ['@vaadin/button'] });
  };
  const start = world.clock;
  const { results } = await run(deps);
  assert.equal(results[0].failedStep, 'registry');
  assert.match(results[0].detail, /2 of 3 packages are not on NPM after 15 min: @vaadin\/grid, @vaadin\/text-field/u);
  assert.ok(world.clock - start >= config.timeouts.registry * 60000);
  assert.deepEqual(buildTypes(world), [releaseBuild]);
});

test('waits until the registry shows all packages', async () => {
  const { world, deps } = setup();
  world.addCommits('25.3', commit());
  world.buildEffects[releaseBuild] = ({ properties: { CheckoutBranch: branch, version } }) => {
    world.release(branch, version, { draft: true, packages: ['@vaadin/button'] });
  };
  const { sleep } = deps;
  deps.sleep = (ms) => {
    world.branches['25.3'].packages.forEach((name) => world.npm.add(`${name}@25.3.6`));
    return sleep(ms);
  };
  const { results } = await run(deps);
  assert.equal(results[0].status, 'released');
});

test('leaves the GitHub release a draft when the notes are empty', async () => {
  const { world, deps } = setup();
  world.addCommits('25.3', commit());
  const releaseEffect = world.buildEffects[releaseBuild];
  world.buildEffects[releaseBuild] = (build) => {
    releaseEffect(build);
    release(world, '25.3.6').body = '';
  };
  const { results } = await run(deps);
  assert.equal(results[0].failedStep, 'github-release');
  assert.match(results[0].detail, /The draft release was not published: the release notes are empty/u);
  assert.equal(release(world, '25.3.6').draft, true);
  assert.deepEqual(buildTypes(world), [releaseBuild, apiDocsBuild]);
});

test('asks the CDN for the docs only after they are published', async () => {
  const { world, deps } = setup();
  world.addCommits('25.3', commit());
  const docsEffect = world.buildEffects[apiDocsBuild];
  world.buildEffects[apiDocsBuild] = fail('scp failed');
  await run(deps);
  world.buildEffects[apiDocsBuild] = docsEffect;
  const { results } = await run(deps);
  assert.equal(results[0].status, 'continued');
  assert.deepEqual([...world.cdnMissing], []);
});

test('leaves the GitHub release a draft when the CDN does not show the docs', async () => {
  const { world, deps } = setup();
  world.addCommits('25.3', commit());
  // Somebody opened the docs link of the draft before the docs were published.
  world.cdnMissing.add('25.3.6');
  const { results } = await run(deps);
  assert.equal(results[0].failedStep, 'github-release');
  assert.match(results[0].detail, /https:\/\/cdn\.vaadin\.com\/vaadin-web-components\/25\.3\.6\/ does not respond/u);
  assert.equal(release(world, '25.3.6').draft, true);
});

test('stops a branch when the release build created no GitHub release', async () => {
  const { world, deps } = setup();
  world.addCommits('25.3', commit());
  const releaseEffect = world.buildEffects[releaseBuild];
  world.buildEffects[releaseBuild] = (build) => {
    releaseEffect(build);
    world.releases.pop();
  };
  const { results } = await run(deps);
  assert.equal(results[0].failedStep, 'github-release');
  assert.match(results[0].detail, /Found no GitHub release for v25\.3\.6/u);
});

test('does not start the Flow build when its pull request is already open', async () => {
  const { world, deps } = setup();
  world.addCommits('25.3', commit());
  world.buildEffects[flowUpdateBuild]({ branch: '25.3' });
  const { results } = await run(deps);
  assert.equal(results[0].status, 'released');
  assert.equal(results[0].steps.at(-1).status, 'skipped');
  assert.equal(results[0].steps.at(-1).url, 'https://github.com/vaadin/flow-components/pull/25.3');
  assert.deepEqual(buildTypes(world), [releaseBuild, apiDocsBuild]);
});

test('starts the Flow build again when the first one opened no pull request', async () => {
  const { world, deps } = setup();
  world.addCommits('25.3', commit());
  const flowEffect = world.buildEffects[flowUpdateBuild];
  let attempts = 0;
  world.buildEffects[flowUpdateBuild] = (build) => {
    attempts += 1;
    if (attempts === 2) {
      flowEffect(build);
    }
  };
  const { results } = await run(deps);
  assert.equal(results[0].status, 'released');
  assert.equal(attempts, 2);
});

test('starts the Flow build again when the first one failed', async () => {
  const { world, deps } = setup();
  world.addCommits('25.3', commit());
  const flowEffect = world.buildEffects[flowUpdateBuild];
  let attempts = 0;
  world.buildEffects[flowUpdateBuild] = (build) => {
    attempts += 1;
    return attempts === 1 ? fail('Version 25.3.6 is not yet available in npm')() : flowEffect(build);
  };
  const { results } = await run(deps);
  assert.equal(results[0].status, 'released');
  assert.equal(attempts, 2);
});

test('reports a Flow build that fails every time', async () => {
  const { world, deps } = setup();
  world.addCommits('25.3', commit());
  world.buildEffects[flowUpdateBuild] = fail('Version 25.3.6 is not yet available in npm');
  const { results } = await run(deps);
  assert.equal(results[0].failedStep, 'flow');
  assert.match(results[0].detail, /not yet available in npm/u);
  assert.equal(release(world, '25.3.6').draft, false);
});

test('reports a Flow build that never opens a pull request', async () => {
  const { world, deps } = setup();
  world.addCommits('25.3', commit());
  world.buildEffects[flowUpdateBuild] = () => {};
  const { results } = await run(deps);
  assert.equal(results[0].status, 'failed');
  assert.equal(results[0].failedStep, 'flow');
  assert.equal(buildTypes(world).filter((type) => type === flowUpdateBuild).length, config.flow.attempts);
});

test('skips a branch whose state changed after the plan', async () => {
  const { world, deps } = setup();
  world.addCommits('25.3', commit());
  const plan = await createPlan(BRANCHES, deps);
  const { selected } = selectBranches(plan);
  // Somebody released the branch manually in the meantime.
  world.release('25.3', '25.3.6');
  world.docs.add('25.3.6');
  world.flowVersions['25.3'] = '25.3.6';

  const { results } = await runReleases(plan, selected, deps);
  assert.equal(results[0].status, 'skipped');
  assert.match(results[0].detail, /The state changed since the plan: nothing to release/u);
  assert.deepEqual(world.builds, []);
});

test('skips a branch that is no longer ready when its turn comes', async () => {
  const { world, deps } = setup();
  world.addCommits('25.3', commit());
  const plan = await createPlan(BRANCHES, deps);
  const { selected } = selectBranches(plan);
  world.openPulls['25.3'] = [{ number: 9 }];

  const { results } = await runReleases(plan, selected, deps);
  assert.equal(results[0].status, 'skipped');
  assert.match(results[0].detail, /not ready: open pull requests: #9/u);
  assert.deepEqual(world.builds, []);
});

test('moves the latest dist-tag back after the release of an older version line', async () => {
  const { world, deps } = setup();
  world.addCommits('24.10', commit());
  const { distTag } = await run(deps);
  assert.equal(distTag.status, 'done');
  assert.equal(distTag.detail, 'latest moved to 25.3.5 (25.3)');
  assert.deepEqual(world.builds.at(-1), {
    buildType: fixDistTagBuild,
    properties: { CheckoutBranch: '25.3' },
    comment: 'Started by the release workflow',
    timeoutMinutes: config.timeouts.fixDistTagBuild,
  });
  assert.equal(world.latest.get('@vaadin/button'), '25.3.5');
});

test('does not fix the dist-tag when the newest version line was published last', async () => {
  const { world, deps } = setup();
  world.addCommits('24.10', commit());
  world.addCommits('25.3', commit());
  const { distTag } = await run(deps);
  assert.equal(distTag.status, 'skipped');
  assert.equal(distTag.detail, '25.3, the newest version line, was published last');
  assert.ok(!buildTypes(world).includes(fixDistTagBuild));
  assert.equal(world.latest.get('@vaadin/button'), '25.3.6');
});

test('fixes the dist-tag after an older release that failed during the publish', async () => {
  const { world, deps } = setup();
  world.addCommits('24.10', commit());
  world.buildEffects[releaseBuild] = ({ properties: { CheckoutBranch: branch, version } }) => {
    world.release(branch, version, { draft: true, packages: ['@vaadin/button'] });
    throw new Error('publish failed');
  };
  const { results, distTag } = await run(deps);
  assert.equal(results[0].failedStep, 'release');
  assert.equal(distTag.status, 'done');
  assert.equal(world.latest.get('@vaadin/button'), '25.3.5');
});

test('fixes the dist-tag when the release of the newest version line failed before the push', async () => {
  const { world, deps } = setup();
  world.addCommits('24.10', commit());
  world.addCommits('25.3', commit());
  const releaseEffect = world.buildEffects[releaseBuild];
  world.buildEffects[releaseBuild] = (build) =>
    build.properties.CheckoutBranch === '25.3' ? fail('install failed')() : releaseEffect(build);
  const { results, distTag } = await run(deps);
  assert.equal(results[1].failedStep, 'release');
  assert.equal(distTag.status, 'done');
  assert.equal(distTag.detail, 'latest moved to 25.3.5 (25.3)');
  assert.equal(world.latest.get('@vaadin/button'), '25.3.5');
});

test('does not fix the dist-tag when the newest version line is not complete on NPM', async () => {
  const { world, deps } = setup();
  world.addCommits('24.10', commit());
  world.addCommits('25.3', commit());
  const releaseEffect = world.buildEffects[releaseBuild];
  world.buildEffects[releaseBuild] = (build) => {
    if (build.properties.CheckoutBranch !== '25.3') {
      return releaseEffect(build);
    }
    // The release commit and the tag are pushed, then the build fails.
    world.release('25.3', '25.3.6', { draft: true, packages: [] });
    throw new Error('build failed');
  };
  const { distTag } = await run(deps);
  assert.equal(distTag.status, 'failed');
  assert.match(distTag.detail, /The release of 25\.3 is not complete on NPM \(continue from publish/u);
  assert.match(distTag.detail, /Run the Fix npm dist-tag build manually/u);
  assert.ok(!buildTypes(world).includes(fixDistTagBuild));
});

test('does not fix the dist-tag when the state of the newest version line is unknown', async () => {
  const { world, deps } = setup();
  world.addCommits('24.10', commit());
  const plan = await createPlan(BRANCHES, deps);
  const { selected } = selectBranches(plan);
  plan.find((entry) => entry.branch === '25.3').current = undefined;
  const { distTag } = await runReleases(plan, selected, deps);
  assert.equal(distTag.status, 'failed');
  assert.match(distTag.detail, /Could not find the newest stable version line/u);
  assert.ok(!buildTypes(world).includes(fixDistTagBuild));
});

test('ignores a newer version line that is still a pre-release', async () => {
  const { world, deps } = setup();
  world.addCommits('24.10', commit());
  const plan = await createPlan(BRANCHES, deps);
  const { selected } = selectBranches(plan);
  plan.push({ branch: '25.4', state: 'blocked', lernaVersion: '25.4.0-rc1', commits: [] });
  const { distTag } = await runReleases(plan, selected, deps);
  assert.equal(distTag.detail, 'latest moved to 25.3.5 (25.3)');
});

test('reports a failed dist-tag build', async () => {
  const { world, deps } = setup();
  world.addCommits('24.10', commit());
  world.buildEffects[fixDistTagBuild] = fail('npm error');
  const { distTag } = await run(deps);
  assert.equal(distTag.status, 'failed');
  assert.match(distTag.detail, /npm error/u);
});

test('renderResults states the result and the failed step of every branch', async () => {
  const { world, deps } = setup();
  world.addCommits('24.10', commit());
  world.addCommits('25.3', commit());
  world.buildEffects[apiDocsBuild] = ({ properties: { version } }) =>
    version === '24.10.11' ? fail('scp failed')() : world.docs.add(version);
  const outcome = await run(deps);
  const summary = renderResults(outcome, [{ branch: '24.7', reason: 'nothing to release' }]);
  assert.match(summary, /^\| 24\.10 \| 24\.10\.11 \| ❌ failed \| docs \| TeamCity build failed: scp failed \|$/mu);
  assert.match(summary, /^\| 25\.3 \| 25\.3\.6 \| ✅ released \| {2}\| {2}\|$/mu);
  assert.match(summary, /^\| 24\.7 \| {2}\| ➖ skipped \| {2}\| nothing to release \|$/mu);
  assert.match(summary, /^- ❌ docs: \[TeamCity build failed: scp failed\]\(https:\/\/bender\/build\/2\)$/mu);
  assert.match(summary, /^- ✅ github-release: \[published as latest\]/mu);
  assert.match(summary, /### NPM latest dist-tag\n\n- ➖ 25\.3, the newest version line, was published last/u);
});
