import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkReadiness, evaluateChecks, getShippedCommits, isShippedFile } from '../readiness.js';

const run = (name, conclusion, { id = 1, status = 'completed' } = {}) => ({ id, name, status, conclusion });

/** Input of a branch that is ready. */
function input(overrides = {}) {
  return {
    commits: [{ files: ['packages/button/src/vaadin-button.js'] }],
    ci: { state: 'green', failed: [], pending: [] },
    openPulls: [],
    pendingPicks: [],
    manualPicks: [],
    headDate: '2026-11-13T10:00:00Z',
    now: new Date('2026-11-13T12:00:00Z'),
    ...overrides,
  };
}

test('isShippedFile accepts package files outside of test folders', () => {
  for (const file of [
    'packages/button/src/vaadin-button.js',
    'packages/button/vaadin-button.d.ts',
    'packages/button/package.json',
    'packages/vaadin-lumo-styles/components/button.css',
    'packages/react-components/src/Button.tsx',
  ]) {
    assert.equal(isShippedFile(file), true, file);
  }
});

test('isShippedFile rejects tests and files outside of packages', () => {
  for (const file of [
    'packages/button/test/button.test.js',
    'packages/button/test/visual/lumo/screenshots/button/baseline/basic.png',
    'packages/vaadin-lumo-styles/test/fixtures/button.css',
    'test/integration/dialog-button.test.js',
    'dev/button.html',
    'scripts/release/release.js',
    '.github/workflows/release.yml',
    'package.json',
    'yarn.lock',
    'packages',
  ]) {
    assert.equal(isShippedFile(file), false, file);
  }
});

test('getShippedCommits keeps commits with at least one shipped file', () => {
  const shipped = { files: ['packages/button/test/button.test.js', 'packages/button/src/vaadin-button.js'] };
  const testOnly = { files: ['packages/button/test/button.test.js'] };
  const chore = { files: ['package.json', 'yarn.lock'] };
  assert.deepEqual(getShippedCommits([shipped, testOnly, chore]), [shipped]);
});

test('evaluateChecks is green when all checks passed or were skipped', () => {
  const result = evaluateChecks([run('Chrome', 'success'), run('claude', 'skipped'), run('Sonar', 'neutral')]);
  assert.deepEqual(result, { state: 'green', failed: [], pending: [] });
});

test('evaluateChecks reports failed checks', () => {
  const result = evaluateChecks([run('Chrome', 'success'), run('Firefox', 'failure'), run('Lumo', 'cancelled')]);
  assert.equal(result.state, 'failed');
  assert.deepEqual(result.failed, ['Firefox', 'Lumo']);
});

test('evaluateChecks reports running checks', () => {
  const result = evaluateChecks([run('Chrome', 'success'), run('Firefox', null, { status: 'in_progress' })]);
  assert.equal(result.state, 'pending');
  assert.deepEqual(result.pending, ['Firefox']);
});

test('evaluateChecks reports a failure even when other checks still run', () => {
  const result = evaluateChecks([run('Chrome', 'failure'), run('Firefox', null, { status: 'queued' })]);
  assert.equal(result.state, 'failed');
});

test('evaluateChecks only counts the newest run of a check', () => {
  const passedRerun = evaluateChecks([run('Chrome', 'failure', { id: 1 }), run('Chrome', 'success', { id: 2 })]);
  assert.equal(passedRerun.state, 'green');
  const failedRerun = evaluateChecks([run('Chrome', 'failure', { id: 2 }), run('Chrome', 'success', { id: 1 })]);
  assert.equal(failedRerun.state, 'failed');
});

test('evaluateChecks includes commit statuses', () => {
  assert.equal(evaluateChecks([], [{ context: 'ci', state: 'success' }]).state, 'green');
  assert.equal(evaluateChecks([run('Chrome', 'success')], [{ context: 'ci', state: 'failure' }]).state, 'failed');
  assert.equal(evaluateChecks([run('Chrome', 'success')], [{ context: 'ci', state: 'pending' }]).state, 'pending');
});

test('evaluateChecks reports a commit without any check', () => {
  assert.equal(evaluateChecks([], []).state, 'none');
});

test('checkReadiness accepts a branch that meets all criteria', () => {
  assert.deepEqual(checkReadiness(input()), { ready: true, reasons: [] });
});

test('checkReadiness needs a commit that changes shipped files', () => {
  const result = checkReadiness(input({ commits: [{ files: ['packages/button/test/button.test.js'] }] }));
  assert.deepEqual(result, { ready: false, reasons: ['no unreleased commit changes shipped files'] });
});

test('checkReadiness needs green CI', () => {
  const failed = checkReadiness(input({ ci: { state: 'failed', failed: ['Firefox'], pending: [] } }));
  assert.deepEqual(failed.reasons, ['CI failed: Firefox']);
  const pending = checkReadiness(input({ ci: { state: 'pending', failed: [], pending: ['Lumo'] } }));
  assert.deepEqual(pending.reasons, ['CI is still running: Lumo']);
  const none = checkReadiness(input({ ci: { state: 'none', failed: [], pending: [] } }));
  assert.deepEqual(none.reasons, ['no CI result for the newest commit']);
});

test('checkReadiness needs no open pull request on the branch', () => {
  const result = checkReadiness(input({ openPulls: [{ number: 1 }, { number: 2 }, { number: 3 }, { number: 4 }] }));
  assert.deepEqual(result.reasons, ['open pull requests: #1, #2, #3 and 1 more']);
});

test('checkReadiness needs all cherry-picks done', () => {
  const result = checkReadiness(input({ pendingPicks: [{ number: 7 }] }));
  assert.deepEqual(result, { ready: false, reasons: ['cherry-picks not done: #7'] });
});

test('checkReadiness needs no cherry-pick that waits for a person', () => {
  const result = checkReadiness(
    input({ pendingPicks: [{ number: 7 }, { number: 8 }], manualPicks: [{ number: 8 }, { number: 9 }] }),
  );
  assert.deepEqual(result.reasons, ['cherry-picks not done: #7', 'cherry-picks to do manually: #8, #9']);
});

test('checkReadiness ignores the soak time by default', () => {
  assert.equal(checkReadiness(input({ headDate: '2026-11-13T11:59:00Z' })).ready, true);
});

test('checkReadiness waits for the soak time', () => {
  const tooNew = checkReadiness(input({ headDate: '2026-11-13T11:30:00Z', soakMinutes: 60 }));
  assert.deepEqual(tooNew.reasons, ['newest commit is 30 min old, soak time is 60 min']);
  const oldEnough = checkReadiness(input({ headDate: '2026-11-13T10:59:00Z', soakMinutes: 60 }));
  assert.equal(oldEnough.ready, true);
});

test('checkReadiness lists every reason', () => {
  const result = checkReadiness(
    input({
      commits: [],
      ci: { state: 'failed', failed: ['Lint'], pending: [] },
      openPulls: [{ number: 1 }],
      manualPicks: [{ number: 2 }],
      headDate: '2026-11-13T11:59:00Z',
      soakMinutes: 30,
    }),
  );
  assert.equal(result.ready, false);
  assert.equal(result.reasons.length, 5);
});
