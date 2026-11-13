import assert from 'node:assert/strict';
import { test } from 'node:test';
import { deriveState, deriveVersions } from '../state.js';

const PACKAGES = ['@vaadin/button', '@vaadin/grid'];

/** Facts of a branch on which everything of 24.10.3 is released. */
function facts(overrides = {}) {
  return {
    branch: '24.10',
    lernaVersion: '24.10.3',
    tags: ['v24.10.0-rc1', 'v24.10.0', 'v24.10.2', 'v24.10.3', 'v24.9.30', 'v25.3.5'],
    tagOnBranch: true,
    npmCurrent: { published: PACKAGES, missing: [] },
    npmNext: { published: [], missing: PACKAGES },
    docsPublished: true,
    githubRelease: 'published',
    flow: 'updated',
    unreleasedCommits: [],
    ...overrides,
  };
}

test('deriveVersions takes the next version from the highest tag of the line', () => {
  assert.deepEqual(deriveVersions(facts()), { current: '24.10.3', next: '24.10.4' });
});

test('deriveVersions ignores tags of other version lines', () => {
  const { current } = deriveVersions(facts({ branch: '24.9', lernaVersion: '24.9.30' }));
  assert.equal(current, '24.9.30');
});

test('deriveVersions reports lerna.json behind the highest tag', () => {
  const { problem } = deriveVersions(facts({ lernaVersion: '24.10.2' }));
  assert.match(problem, /lerna\.json has version 24\.10\.2, but the highest tag is v24\.10\.3/u);
});

test('deriveVersions reports lerna.json ahead of the highest tag', () => {
  const { problem } = deriveVersions(facts({ lernaVersion: '24.10.4' }));
  assert.match(problem, /highest tag is v24\.10\.3/u);
});

test('deriveVersions reports a version of another line', () => {
  const { problem } = deriveVersions(facts({ lernaVersion: '25.3.5' }));
  assert.match(problem, /not in the 24\.10 line/u);
});

test('deriveVersions reports a line without tags', () => {
  const { problem } = deriveVersions(facts({ tags: ['v24.9.30'] }));
  assert.match(problem, /no release tag/u);
});

test('deriveVersions does not automate pre-releases', () => {
  const { problem } = deriveVersions(
    facts({ branch: '25.4', lernaVersion: '25.4.0-rc1', tags: ['v25.4.0-beta1', 'v25.4.0-rc1'] }),
  );
  assert.match(problem, /pre-release/u);
});

test('deriveVersions does not accept main', () => {
  const { problem } = deriveVersions(facts({ branch: 'main', lernaVersion: '25.4.0-alpha6' }));
  assert.match(problem, /not a maintenance branch/u);
});

test('all sources agree, no unreleased commits: up-to-date', () => {
  assert.deepEqual(deriveState(facts()), { state: 'up-to-date', current: '24.10.3', next: '24.10.4' });
});

test('all sources agree, unreleased commits: candidate for the next version', () => {
  const result = deriveState(facts({ unreleasedCommits: [{ sha: 'a' }] }));
  assert.deepEqual(result, { state: 'candidate', current: '24.10.3', next: '24.10.4', version: '24.10.4' });
});

test('tag without packages on NPM: incomplete, continues the same version', () => {
  const result = deriveState(
    facts({ npmCurrent: { published: [], missing: PACKAGES }, unreleasedCommits: [{ sha: 'a' }] }),
  );
  assert.equal(result.state, 'incomplete');
  assert.equal(result.version, '24.10.3');
  assert.equal(result.resumeFrom, 'publish');
  assert.match(result.reason, /no package is on NPM/u);
});

test('only some packages on NPM: incomplete, continues the same version', () => {
  const result = deriveState(facts({ npmCurrent: { published: ['@vaadin/button'], missing: ['@vaadin/grid'] } }));
  assert.equal(result.state, 'incomplete');
  assert.equal(result.version, '24.10.3');
  assert.equal(result.resumeFrom, 'publish');
  assert.match(result.reason, /only 1 of 2 packages/u);
});

test('NPM complete, API docs missing: continues from docs', () => {
  const result = deriveState(facts({ docsPublished: false, githubRelease: 'draft', flow: 'outdated' }));
  assert.equal(result.state, 'incomplete');
  assert.equal(result.version, '24.10.3');
  assert.equal(result.resumeFrom, 'docs');
});

test('docs published, GitHub release still a draft: continues from github-release', () => {
  const result = deriveState(facts({ githubRelease: 'draft', flow: 'outdated' }));
  assert.equal(result.state, 'incomplete');
  assert.equal(result.resumeFrom, 'github-release');
  assert.match(result.reason, /draft/u);
});

test('GitHub release missing: continues from github-release', () => {
  const result = deriveState(facts({ githubRelease: 'missing' }));
  assert.equal(result.resumeFrom, 'github-release');
  assert.match(result.reason, /missing/u);
});

test('an incomplete release comes before new commits', () => {
  const result = deriveState(facts({ githubRelease: 'draft', unreleasedCommits: [{ sha: 'a' }] }));
  assert.equal(result.state, 'incomplete');
  assert.equal(result.version, '24.10.3');
});

test('Flow components outdated, nothing else to do: continues from flow', () => {
  const result = deriveState(facts({ flow: 'outdated' }));
  assert.equal(result.state, 'incomplete');
  assert.equal(result.resumeFrom, 'flow');
});

test('Flow pull request open or version unknown: up-to-date', () => {
  assert.equal(deriveState(facts({ flow: 'pr-open' })).state, 'up-to-date');
  assert.equal(deriveState(facts({ flow: 'unknown' })).state, 'up-to-date');
});

test('Flow components outdated but new commits exist: candidate', () => {
  const result = deriveState(facts({ flow: 'outdated', unreleasedCommits: [{ sha: 'a' }] }));
  assert.equal(result.state, 'candidate');
  assert.equal(result.version, '24.10.4');
});

test('next version already on NPM: blocked', () => {
  const result = deriveState(
    facts({ npmNext: { published: ['@vaadin/grid'], missing: ['@vaadin/button'] }, unreleasedCommits: [{ sha: 'a' }] }),
  );
  assert.equal(result.state, 'blocked');
  assert.match(result.reason, /1 packages already exist on NPM with version 24\.10\.4/u);
});

test('tag of the next version exists: blocked, because lerna.json is behind', () => {
  const result = deriveState(facts({ tags: ['v24.10.3', 'v24.10.4'], unreleasedCommits: [{ sha: 'a' }] }));
  assert.equal(result.state, 'blocked');
  assert.match(result.reason, /highest tag is v24\.10\.4/u);
});

test('tag not on the branch: blocked', () => {
  const result = deriveState(facts({ tagOnBranch: false }));
  assert.equal(result.state, 'blocked');
  assert.match(result.reason, /v24\.10\.3 is not part of the 24\.10 branch/u);
});

test('version problem: blocked without versions', () => {
  const result = deriveState(facts({ lernaVersion: '24.10.0-rc1', tags: ['v24.10.0-rc1'] }));
  assert.deepEqual(Object.keys(result), ['state', 'reason']);
  assert.equal(result.state, 'blocked');
});
