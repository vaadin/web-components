const PASSED_CONCLUSIONS = ['success', 'skipped', 'neutral'];

/**
 * Whether a changed file ends up in a published package: any file of a
 * package, except its tests.
 */
export function isShippedFile(path) {
  const segments = path.split('/');
  return segments[0] === 'packages' && segments.length > 2 && !segments.slice(2).includes('test');
}

/** Returns the commits that change at least one shipped file. */
export function getShippedCommits(commits) {
  return commits.filter((commit) => commit.files.some(isShippedFile));
}

/**
 * Reduces the check runs and commit statuses of one commit to a single CI
 * state. A check that ran more than once counts with its newest run only.
 *
 * @param {Array<{ name: string, status: string, conclusion: string | null, id: number }>} checkRuns
 * @param {Array<{ context: string, state: string }>} [statuses] newest status per context
 * @returns {{ state: 'green' | 'pending' | 'failed' | 'none', failed: string[], pending: string[] }}
 */
export function evaluateChecks(checkRuns, statuses = []) {
  const newestRuns = new Map();
  for (const run of checkRuns) {
    const known = newestRuns.get(run.name);
    if (!known || run.id > known.id) {
      newestRuns.set(run.name, run);
    }
  }

  const failed = [];
  const pending = [];
  for (const run of newestRuns.values()) {
    if (run.status !== 'completed') {
      pending.push(run.name);
    } else if (!PASSED_CONCLUSIONS.includes(run.conclusion)) {
      failed.push(run.name);
    }
  }
  for (const status of statuses) {
    if (status.state === 'pending') {
      pending.push(status.context);
    } else if (status.state !== 'success') {
      failed.push(status.context);
    }
  }

  let state = 'green';
  if (newestRuns.size === 0 && statuses.length === 0) {
    state = 'none';
  } else if (failed.length > 0) {
    state = 'failed';
  } else if (pending.length > 0) {
    state = 'pending';
  }
  return { state, failed, pending };
}

function formatPulls(pulls) {
  const shown = pulls.slice(0, 3).map((pull) => `#${pull.number}`);
  return pulls.length > 3 ? `${shown.join(', ')} and ${pulls.length - 3} more` : shown.join(', ');
}

/**
 * Checks whether a release candidate can be released without a person looking
 * at it first. Returns every reason that holds it back, not only the first.
 *
 * @param {object} input
 * @param {Array<{ files: string[] }>} input.commits unreleased commits
 * @param {{ state: string, failed?: string[], pending?: string[] }} input.ci CI state of the branch head
 * @param {Array<{ number: number }>} input.openPulls open pull requests with the branch as base
 * @param {Array<{ number: number }>} input.pendingPicks merged pull requests with `target/<branch>` but no `cherry-picked-<branch>`
 * @param {Array<{ number: number }>} input.manualPicks merged pull requests with `need to pick manually <branch>`
 * @param {string} input.headDate date of the newest commit
 * @param {number} [input.soakMinutes] minimum age of the newest commit; 0 turns the check off
 * @param {Date} [input.now]
 * @returns {{ ready: boolean, reasons: string[] }}
 */
export function checkReadiness({
  commits,
  ci,
  openPulls,
  pendingPicks,
  manualPicks,
  headDate,
  soakMinutes = 0,
  now = new Date(),
}) {
  const reasons = [];

  if (getShippedCommits(commits).length === 0) {
    reasons.push('no unreleased commit changes shipped files');
  }

  if (ci.state === 'failed') {
    reasons.push(`CI failed: ${ci.failed.join(', ')}`);
  } else if (ci.state === 'pending') {
    reasons.push(`CI is still running: ${ci.pending.join(', ')}`);
  } else if (ci.state !== 'green') {
    reasons.push('no CI result for the newest commit');
  }

  if (openPulls.length > 0) {
    reasons.push(`open pull requests: ${formatPulls(openPulls)}`);
  }

  // A pull request with the manual label usually also has no cherry-picked
  // label, so report it once, under the more specific reason.
  const manualNumbers = new Set(manualPicks.map((pull) => pull.number));
  const waitingPicks = pendingPicks.filter((pull) => !manualNumbers.has(pull.number));
  if (waitingPicks.length > 0) {
    reasons.push(`cherry-picks not done: ${formatPulls(waitingPicks)}`);
  }
  if (manualPicks.length > 0) {
    reasons.push(`cherry-picks to do manually: ${formatPulls(manualPicks)}`);
  }

  if (soakMinutes > 0) {
    const ageMinutes = (now.getTime() - new Date(headDate).getTime()) / 60000;
    if (ageMinutes < soakMinutes) {
      reasons.push(`newest commit is ${Math.floor(ageMinutes)} min old, soak time is ${soakMinutes} min`);
    }
  }

  return { ready: reasons.length === 0, reasons };
}
