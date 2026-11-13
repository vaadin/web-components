import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  compareBranches,
  compareVersions,
  highestVersion,
  isInLine,
  isStable,
  nextPatchVersion,
  parseBranch,
  parseVersion,
  tagToVersion,
} from '../version.js';

test('parseVersion reads stable versions and pre-releases', () => {
  assert.deepEqual(parseVersion('24.10.3'), {
    major: 24,
    minor: 10,
    patch: 3,
    preRelease: null,
    preReleaseNumber: null,
  });
  assert.deepEqual(parseVersion('25.4.0-alpha6'), {
    major: 25,
    minor: 4,
    patch: 0,
    preRelease: 'alpha',
    preReleaseNumber: 6,
  });
});

test('parseVersion rejects everything that is not a release version', () => {
  for (const version of ['', undefined, '24.10', 'v24.10.3', '24.10.3-dev.4b20a0c55', '24.10.3-rc', '24.10.3.1']) {
    assert.equal(parseVersion(version), null, String(version));
  }
});

test('parseBranch only accepts maintenance branches', () => {
  assert.deepEqual(parseBranch('24.10'), { major: 24, minor: 10 });
  for (const branch of ['main', '24', '24.10.1', 'v24.10', undefined]) {
    assert.equal(parseBranch(branch), null, String(branch));
  }
});

test('isStable is false for pre-releases and invalid versions', () => {
  assert.equal(isStable('24.10.3'), true);
  assert.equal(isStable('24.10.0-rc1'), false);
  assert.equal(isStable('latest'), false);
});

test('isInLine matches major and minor of the branch', () => {
  assert.equal(isInLine('24.10.3', '24.10'), true);
  assert.equal(isInLine('24.10.0-beta2', '24.10'), true);
  assert.equal(isInLine('24.1.3', '24.10'), false);
  assert.equal(isInLine('25.10.3', '24.10'), false);
  assert.equal(isInLine('24.10.3', 'main'), false);
});

test('compareVersions orders by number, not by string', () => {
  assert.ok(compareVersions('24.10.0', '24.9.22') > 0);
  assert.ok(compareVersions('24.9.9', '24.9.10') < 0);
  assert.equal(compareVersions('24.9.9', '24.9.9'), 0);
});

test('compareVersions sorts pre-releases before the stable version', () => {
  const sorted = ['25.3.0', '25.3.0-rc1', '25.3.0-alpha14', '25.3.0-beta2', '25.3.0-alpha2', '25.3.1'].sort(
    compareVersions,
  );
  assert.deepEqual(sorted, ['25.3.0-alpha2', '25.3.0-alpha14', '25.3.0-beta2', '25.3.0-rc1', '25.3.0', '25.3.1']);
});

test('compareVersions throws for an invalid version', () => {
  assert.throws(() => compareVersions('24.10.3', 'latest'));
});

test('compareBranches orders 24.9 before 24.10', () => {
  assert.deepEqual(['25.3', '24.10', '24.9', '23.6'].sort(compareBranches), ['23.6', '24.9', '24.10', '25.3']);
});

test('highestVersion ignores invalid entries', () => {
  assert.equal(highestVersion(['24.9.9', '24.9.10', null, 'nightly', '24.9.10-rc1']), '24.9.10');
  assert.equal(highestVersion([]), null);
});

test('tagToVersion only accepts release tags', () => {
  assert.equal(tagToVersion('v24.10.3'), '24.10.3');
  assert.equal(tagToVersion('24.10.3'), null);
  assert.equal(tagToVersion('v24.10'), null);
  assert.equal(tagToVersion(undefined), null);
});

test('nextPatchVersion increments the patch number', () => {
  assert.equal(nextPatchVersion('24.10.9'), '24.10.10');
  assert.equal(nextPatchVersion('25.3.0'), '25.3.1');
});

test('nextPatchVersion refuses pre-releases', () => {
  assert.throws(() => nextPatchVersion('25.4.0-alpha6'));
  assert.throws(() => nextPatchVersion('main'));
});
