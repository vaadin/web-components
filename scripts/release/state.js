import { highestVersion, isInLine, isStable, nextPatchVersion, parseBranch, tagToVersion } from './version.js';

/**
 * The steps of one branch release, in the order they run. A new release starts
 * at `release`. A release that stopped part-way starts at the first step whose
 * result is missing; `publish` is the variant of `release` that only publishes
 * the packages missing from the registry.
 */
export const STEPS = ['release', 'publish', 'registry', 'docs', 'github-release', 'flow'];

/**
 * Derives the released version of a branch and the next one from the two Git
 * sources: `lerna.json` on the branch head and the release tags of the version
 * line. Returns a `problem` instead when they do not describe one stable
 * version, because every later decision depends on it.
 */
export function deriveVersions({ branch, lernaVersion, tags }) {
  if (!parseBranch(branch)) {
    return { problem: `${branch} is not a maintenance branch` };
  }
  if (!isInLine(lernaVersion, branch)) {
    return { problem: `lerna.json has version ${lernaVersion}, which is not in the ${branch} line` };
  }
  const highestTag = highestVersion(tags.map(tagToVersion).filter((version) => isInLine(version, branch)));
  if (highestTag === null) {
    return { problem: `no release tag exists for the ${branch} line` };
  }
  if (highestTag !== lernaVersion) {
    return { problem: `lerna.json has version ${lernaVersion}, but the highest tag is v${highestTag}` };
  }
  if (!isStable(lernaVersion)) {
    return { problem: `${lernaVersion} is a pre-release; only patch releases are automated` };
  }
  return { current: lernaVersion, next: nextPatchVersion(lernaVersion) };
}

/**
 * Derives what to do with a branch from the collected facts.
 *
 * - `up-to-date`: everything is released, nothing to do.
 * - `candidate`: the last release is complete and there are unreleased
 *   commits; `version` is the next version.
 * - `incomplete`: a release of `version` stopped part-way; `resumeFrom` is the
 *   step to continue with. The version is never bumped in this state.
 * - `blocked`: the sources contradict each other in a way that needs a person.
 *
 * @param {object} facts
 * @param {string} facts.branch
 * @param {string} facts.lernaVersion version in `lerna.json` on the branch head
 * @param {string[]} facts.tags all release tags of the repository
 * @param {boolean} [facts.tagOnBranch] whether the tag of the released version is part of the branch
 * @param {{ published: string[], missing: string[] }} [facts.npmCurrent] registry state of the released version
 * @param {{ published: string[], missing: string[] }} [facts.npmNext] registry state of the next version
 * @param {boolean} [facts.docsPublished]
 * @param {'published' | 'draft' | 'missing'} [facts.githubRelease]
 * @param {'updated' | 'pr-open' | 'outdated' | 'unknown'} [facts.flow]
 * @param {object[]} [facts.unreleasedCommits]
 */
export function deriveState(facts) {
  const { current, next, problem } = deriveVersions(facts);
  if (problem) {
    return { state: 'blocked', reason: problem };
  }
  const base = { current, next };

  if (facts.tagOnBranch === false) {
    return { ...base, state: 'blocked', reason: `tag v${current} is not part of the ${facts.branch} branch` };
  }

  const { published, missing } = facts.npmCurrent;
  if (missing.length > 0) {
    const total = published.length + missing.length;
    return {
      ...base,
      state: 'incomplete',
      version: current,
      resumeFrom: 'publish',
      reason:
        published.length === 0
          ? `tag v${current} exists, but no package is on NPM`
          : `only ${published.length} of ${total} packages are on NPM`,
    };
  }
  if (!facts.docsPublished) {
    return { ...base, state: 'incomplete', version: current, resumeFrom: 'docs', reason: 'API docs are missing' };
  }
  if (facts.githubRelease !== 'published') {
    return {
      ...base,
      state: 'incomplete',
      version: current,
      resumeFrom: 'github-release',
      reason: facts.githubRelease === 'draft' ? 'GitHub release is a draft' : 'GitHub release is missing',
    };
  }

  if (facts.unreleasedCommits.length > 0) {
    // The tag of the next version cannot exist here: the released version is
    // the highest tag of the line. The registry is a separate source.
    if (facts.npmNext.published.length > 0) {
      return {
        ...base,
        state: 'blocked',
        reason: `${facts.npmNext.published.length} packages already exist on NPM with version ${next}`,
      };
    }
    // An outdated Flow version does not hold back a new release: the Flow
    // update of the new release replaces it.
    return { ...base, state: 'candidate', version: next };
  }

  if (facts.flow === 'outdated') {
    return {
      ...base,
      state: 'incomplete',
      version: current,
      resumeFrom: 'flow',
      reason: 'Flow components do not use this version',
    };
  }
  return { ...base, state: 'up-to-date' };
}
