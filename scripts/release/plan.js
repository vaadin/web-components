const VERSION_REGEX = /^(\d+)\.(\d+)\.(\d+)(?:-(alpha|beta|rc)(\d+))?$/u;
const PRE_RELEASES = ['alpha', 'beta', 'rc'];

export const DOCS_URL = 'https://cdn.vaadin.com/vaadin-web-components';
/**
 * The server behind the CDN. Ask it whether the docs of a version exist: the
 * CDN caches the answer for a missing page, so a request to the public URL
 * before the docs are published breaks that URL for some time.
 */
export const DOCS_ORIGIN_URL = 'https://cdn-origin.vaadin.com/vaadin-web-components';

function parse(version) {
  const match = VERSION_REGEX.exec(version ?? '');
  if (!match) {
    throw new Error(`Not a release version: ${version}`);
  }
  // A stable version sorts after its pre-releases
  const stage = match[4] ? PRE_RELEASES.indexOf(match[4]) : PRE_RELEASES.length;
  return {
    numbers: [Number(match[1]), Number(match[2]), Number(match[3]), stage, Number(match[5] ?? 0)],
    stage: match[4],
  };
}

export function isStable(version) {
  return parse(version).stage === undefined;
}

export function compareVersions(a, b) {
  const left = parse(a).numbers;
  const right = parse(b).numbers;
  const index = left.findIndex((number, i) => number !== right[i]);
  return index === -1 ? 0 : left[index] - right[index];
}

/**
 * The version that follows: the next patch of a stable version, the next
 * number of a pre-release (`25.4.0-alpha6` → `25.4.0-alpha7`). Any other
 * step, like the first beta or the stable version, is a decision of a person.
 */
export function nextVersion(version) {
  const { numbers, stage } = parse(version);
  const [major, minor, patch, , number] = numbers;
  return stage ? `${major}.${minor}.${patch}-${stage}${number + 1}` : `${major}.${minor}.${patch + 1}`;
}

/**
 * The newest version of the branch: the version in `lerna.json`, or a higher
 * release tag of the same version line. A release that failed after the push
 * leaves such a tag, and its version cannot be used again.
 */
export function currentVersion(lernaVersion, tagNames) {
  const line = parse(lernaVersion).numbers.slice(0, 2).join('.');
  return tagNames
    .filter((tag) => tag.startsWith(`v${line}.`) && VERSION_REGEX.test(tag.slice(1)))
    .map((tag) => tag.slice(1))
    .reduce((highest, version) => (compareVersions(version, highest) > 0 ? version : highest), lernaVersion);
}

/** Whether a changed file ends up in a published package: any file of a package, except its tests. */
export function isShippedFile(path) {
  const segments = path.split('/');
  return segments[0] === 'packages' && segments.length > 2 && !segments.slice(2).includes('test');
}

/**
 * The branch checkboxes of the release workflow are the list of branches. The
 * id of an input cannot contain a dot, so `v24_10` stands for `24.10`.
 */
export function inputToBranch(id) {
  return id === 'main' ? 'main' : id.slice(1).replace('_', '.');
}

/** Reads the branches from the text of the release workflow file. */
export function readWorkflowBranches(workflow) {
  return [...workflow.matchAll(/^ {6}(main|v\d+_\d+):$/gmu)].map((match) => inputToBranch(match[1]));
}

/** Orders branches oldest version line first, `main` last. */
export function compareBranches(a, b) {
  const key = (branch) => (branch === 'main' ? [Infinity, 0] : branch.split('.').map(Number));
  const [left, right] = [key(a), key(b)];
  return left[0] === right[0] ? left[1] - right[1] : left[0] - right[0];
}

/**
 * Reads what to do from the inputs of the workflow run and from the command
 * line. The run is a dry-run when either of them says so.
 *
 * @param {Record<string, boolean | string>} inputs the inputs of the workflow run: one per branch, and `dry-run`
 * @param {{ 'dry-run': boolean }} flags
 * @param {string[]} args branches given on the command line
 * @returns {{ dryRun: boolean, selected: string[] }}
 */
export function readSelection(inputs, flags, args) {
  const isTicked = (id) => String(inputs[id]) === 'true';
  const ticked = Object.keys(inputs).filter((id) => id !== 'dry-run' && isTicked(id));
  return {
    dryRun: flags['dry-run'] || isTicked('dry-run'),
    selected: [...ticked.map(inputToBranch), ...args].sort(compareBranches),
  };
}

/**
 * Finds out what a run does for a branch. There is no stored state: every
 * step is in the list when its result does not exist. That is also how a new
 * run continues a release that stopped part-way.
 *
 * A branch gets a new release when commits since the last release change
 * shipped files, or when the newest version is not complete on NPM. In the
 * second case the last release failed, and the fix is a new version.
 *
 * @returns {Promise<{ branch: string, current: string, version: string, steps: string[], reason: string, commits: object[], packages: string[] }>}
 */
export async function planBranch(branch, { git, registry, github, urlExists }) {
  await git.fetchBranch(branch);
  const tags = await git.listRemoteTags();
  const { version: lernaVersion } = await git.readJson(branch, 'lerna.json');
  const current = currentVersion(lernaVersion, [...tags.keys()]);
  const tagSha = tags.get(`v${current}`);
  const plan = { branch, current, version: current, steps: [], commits: [], packages: [] };

  let releaseReason;
  if (!tagSha) {
    releaseReason = `${current} has no release tag`;
  } else {
    plan.commits = await git.listCommits(tagSha, branch);
    const shipped = plan.commits.filter((commit) => commit.files.some(isShippedFile)).length;
    const missing = await registry.getMissing(await git.listPublicPackages(tagSha), current);
    if (missing.length > 0) {
      releaseReason = `${current} is not complete on NPM (${missing.length} packages missing)`;
    } else if (shipped > 0) {
      releaseReason = `${shipped} of ${plan.commits.length} unreleased commits change shipped files`;
    }
  }

  if (releaseReason) {
    return {
      ...plan,
      version: nextVersion(current),
      steps: ['release', 'registry', 'docs', 'github-release', 'flow'],
      reason: releaseReason,
      packages: await git.listPublicPackages(branch),
    };
  }

  // Nothing new to release. Complete what a previous run did not finish.
  plan.reason = plan.commits.length > 0 ? 'no unreleased commit changes shipped files' : 'nothing to do';
  if (!(await urlExists(`${DOCS_ORIGIN_URL}/${current}/`))) {
    plan.steps.push('docs');
  }
  if ((await github.findRelease(`v${current}`))?.draft) {
    plan.steps.push('github-release');
  }
  if (plan.steps.length > 0) {
    plan.steps.push('flow');
    plan.reason = `release of ${current} is not complete`;
  }
  return plan;
}
