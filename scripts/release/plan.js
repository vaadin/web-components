import { checkReadiness, evaluateChecks, getShippedCommits } from './readiness.js';
import { deriveState, deriveVersions, STEPS } from './state.js';
import { compareBranches, compareVersions, parseVersion } from './version.js';

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&');
}

/** The public URL of the API docs, which the release notes link to. */
export function getDocsUrl(config, version) {
  return config.docsUrl.replace('{version}', version);
}

/**
 * The URL of the API docs on the server behind the CDN. Use it to find out
 * whether the docs exist: the CDN caches the answer for a missing page, so a
 * request to the public URL before the docs are published breaks that URL for
 * some time.
 */
export function getDocsOriginUrl(config, version) {
  return config.docsOriginUrl.replace('{version}', version);
}

/**
 * Finds out whether the Flow components of the branch use the version.
 *
 * - `updated`: they do.
 * - `pr-open`: the pull request of the update build is open. The build does
 *   nothing while that is the case, even when the pull request has an older
 *   version.
 * - `outdated`: they use an older version and no pull request is open.
 * - `unknown`: the version was not found in the configured files.
 */
export async function getFlowState(branch, version, { github, config }) {
  const { repository, versionFiles, versionPackage, pullRequestTitle } = config.flow;
  const pattern = new RegExp(`"${escapeRegExp(versionPackage)}",\\s*version\\s*=\\s*"([^"]+)"`, 'u');

  let flowVersion = null;
  for (const file of versionFiles) {
    const match = pattern.exec((await github.readFile(repository, file, branch)) ?? '');
    if (match) {
      flowVersion = match[1];
      break;
    }
  }
  if (parseVersion(flowVersion) && compareVersions(flowVersion, version) >= 0) {
    return { state: 'updated', version: flowVersion };
  }

  const title = pullRequestTitle.replace('{branch}', branch);
  const pull = (await github.listOpenPulls(branch, repository)).find((candidate) => candidate.title === title);
  if (pull) {
    return { state: 'pr-open', version: flowVersion, url: pull.html_url };
  }
  return { state: flowVersion ? 'outdated' : 'unknown', version: flowVersion };
}

/**
 * Reads the CI result of the branch head. The workflows of this repository
 * only run for pull requests, so a commit on a branch has no result of its
 * own; the result of the pull request it was merged from is used instead.
 */
async function getHeadCi(branch, sha, github) {
  let checks = await github.getChecks(sha);
  if (checks.checkRuns.length === 0 && checks.statuses.length === 0) {
    const pull = await github.getMergedPull(sha, branch);
    if (pull) {
      checks = await github.getChecks(pull.head.sha);
    }
  }
  return evaluateChecks(checks.checkRuns, checks.statuses);
}

async function getReadiness(branch, head, commits, { github, config, now }) {
  let mergedSince = '';
  if (config.pendingPickMaxAgeDays) {
    const since = new Date(now().getTime() - config.pendingPickMaxAgeDays * 24 * 60 * 60000);
    mergedSince = ` merged:>=${since.toISOString().slice(0, 10)}`;
  }
  const ci = await getHeadCi(branch, head.sha, github);
  const openPulls = await github.listOpenPulls(branch);
  const pendingPicks = await github.searchPulls(
    `is:merged label:"target/${branch}" -label:"cherry-picked-${branch}"${mergedSince}`,
  );
  const manualPicks = await github.searchPulls(`is:merged label:"need to pick manually ${branch}"${mergedSince}`);
  return checkReadiness({
    commits,
    ci,
    openPulls,
    pendingPicks,
    manualPicks,
    headDate: head.date,
    soakMinutes: config.soakMinutes,
    now: now(),
  });
}

/**
 * Collects the facts of one branch and derives its state from them.
 *
 * @param {string} branch
 * @param {object} deps
 * @param {Map<string, string>} deps.tags release tags of the remote, from `git.listRemoteTags()`
 * @returns the plan entry of the branch
 */
export async function collectBranch(branch, deps) {
  const { git, registry, github, urlExists, config, tags } = deps;
  const head = await git.getHead(branch);
  const { version: lernaVersion } = await git.readJson(branch, 'lerna.json');
  const tagNames = [...tags.keys()];
  const entry = {
    branch,
    headSha: head.sha,
    headDate: head.date,
    lernaVersion,
    commits: [],
    shippedCommits: 0,
    packages: [],
    readiness: null,
    flow: null,
    action: null,
  };

  const { current, next, problem } = deriveVersions({ branch, lernaVersion, tags: tagNames });
  if (problem) {
    return { ...entry, ...deriveState({ branch, lernaVersion, tags: tagNames }) };
  }

  const tagSha = tags.get(`v${current}`);
  const packages = await git.listPublicPackages(branch);
  if (packages.length === 0) {
    throw new Error(`Found no public package on ${branch}`);
  }
  const facts = {
    branch,
    lernaVersion,
    tags: tagNames,
    tagOnBranch: await git.isAncestor(tagSha, branch),
    npmCurrent: await registry.getPublishState(packages, current),
    npmNext: { published: [], missing: packages },
    docsPublished: await urlExists(getDocsOriginUrl(config, current)),
    githubRelease: 'missing',
    flow: 'unknown',
    unreleasedCommits: [],
  };
  const release = await github.findRelease(`v${current}`);
  if (release) {
    facts.githubRelease = release.draft ? 'draft' : 'published';
  }
  if (facts.tagOnBranch) {
    facts.unreleasedCommits = await git.listCommits(tagSha, branch);
  }
  if (facts.unreleasedCommits.length > 0) {
    facts.npmNext = await registry.getPublishState(packages, next);
  } else {
    entry.flow = await getFlowState(branch, current, deps);
    facts.flow = entry.flow.state;
  }

  const result = {
    ...entry,
    ...deriveState(facts),
    commits: facts.unreleasedCommits,
    shippedCommits: getShippedCommits(facts.unreleasedCommits).length,
    packages,
  };
  if (result.state === 'candidate') {
    result.readiness = await getReadiness(branch, head, result.commits, deps);
    result.action = result.readiness.ready ? 'release' : null;
  } else if (result.state === 'incomplete') {
    result.action = 'continue';
  }
  return result;
}

/**
 * Collects the state of every branch. A branch whose facts cannot be read gets
 * the state `error`, so that it does not hide the other branches.
 */
export async function createPlan(branches, deps) {
  const ordered = [...branches].sort(compareBranches);
  await deps.git.fetchBranches(ordered);
  const tags = await deps.git.listRemoteTags();
  const plan = [];
  for (const branch of ordered) {
    try {
      plan.push(await collectBranch(branch, { ...deps, tags }));
    } catch (error) {
      plan.push({ branch, state: 'error', reason: error.message, commits: [], shippedCommits: 0, action: null });
    }
  }
  return plan;
}

/** One sentence that says whether the branch is released, and why not. */
export function describeEntry(entry) {
  switch (entry.state) {
    case 'up-to-date':
      return 'nothing to release';
    case 'candidate':
      return entry.readiness.ready ? 'ready' : `not ready: ${entry.readiness.reasons.join('; ')}`;
    case 'incomplete':
      return `continue from ${entry.resumeFrom}: ${entry.reason}`;
    default:
      return entry.reason;
  }
}

/**
 * Picks the branches that a run works on: every branch with an action, or
 * only the requested ones among them. Returns them oldest version line first,
 * so that the newest line is published last and keeps the `latest` dist-tag.
 *
 * @returns {{ selected: object[], skipped: Array<{ branch: string, reason: string }> }}
 */
export function selectBranches(plan, requested = []) {
  const skipped = [];
  for (const branch of requested) {
    const entry = plan.find((candidate) => candidate.branch === branch);
    if (!entry) {
      skipped.push({ branch, reason: 'not in the branch list of the configuration' });
    } else if (!entry.action) {
      skipped.push({ branch, reason: describeEntry(entry) });
    }
  }
  const selected = plan.filter((entry) => entry.action && (requested.length === 0 || requested.includes(entry.branch)));
  return { selected, skipped };
}

/** The steps that a run executes for the entry, in order. */
export function getSteps(entry) {
  const first = entry.state === 'candidate' ? 'release' : entry.resumeFrom;
  return STEPS.slice(STEPS.indexOf(first)).filter((step) => step !== 'publish' || first === 'publish');
}
