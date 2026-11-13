const VERSION_REGEX = /^(\d+)\.(\d+)\.(\d+)(?:-(alpha|beta|rc)(\d+))?$/u;
const BRANCH_REGEX = /^(\d+)\.(\d+)$/u;
const PRE_RELEASE_ORDER = ['alpha', 'beta', 'rc'];

/**
 * Parses a version like `24.10.3` or `25.4.0-alpha6`. Returns `null` for
 * anything else, so that an unexpected tag or `lerna.json` value is never
 * silently treated as a version.
 */
export function parseVersion(version) {
  const match = VERSION_REGEX.exec(version ?? '');
  if (!match) {
    return null;
  }
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    preRelease: match[4] ?? null,
    preReleaseNumber: match[5] === undefined ? null : Number(match[5]),
  };
}

/** Parses a maintenance branch name like `24.10`. Returns `null` for other branches. */
export function parseBranch(branch) {
  const match = BRANCH_REGEX.exec(branch ?? '');
  return match ? { major: Number(match[1]), minor: Number(match[2]) } : null;
}

export function isStable(version) {
  const parsed = parseVersion(version);
  return parsed !== null && parsed.preRelease === null;
}

/** Whether the version belongs to the version line of the branch, e.g. `24.10.3` to `24.10`. */
export function isInLine(version, branch) {
  const parsedVersion = parseVersion(version);
  const parsedBranch = parseBranch(branch);
  return (
    parsedVersion !== null &&
    parsedBranch !== null &&
    parsedVersion.major === parsedBranch.major &&
    parsedVersion.minor === parsedBranch.minor
  );
}

/**
 * Orders two versions. A pre-release sorts before the stable version with the
 * same numbers, and `alpha` < `beta` < `rc`.
 */
export function compareVersions(a, b) {
  const left = parseVersion(a);
  const right = parseVersion(b);
  if (!left || !right) {
    throw new Error(`Cannot compare versions: ${a}, ${b}`);
  }
  for (const key of ['major', 'minor', 'patch']) {
    if (left[key] !== right[key]) {
      return left[key] - right[key];
    }
  }
  if (left.preRelease === right.preRelease) {
    return (left.preReleaseNumber ?? 0) - (right.preReleaseNumber ?? 0);
  }
  if (left.preRelease === null) {
    return 1;
  }
  if (right.preRelease === null) {
    return -1;
  }
  return PRE_RELEASE_ORDER.indexOf(left.preRelease) - PRE_RELEASE_ORDER.indexOf(right.preRelease);
}

/** Orders two branch names like `24.9` and `24.10` by version, not by string. */
export function compareBranches(a, b) {
  const left = parseBranch(a);
  const right = parseBranch(b);
  if (!left || !right) {
    throw new Error(`Cannot compare branches: ${a}, ${b}`);
  }
  return left.major === right.major ? left.minor - right.minor : left.major - right.major;
}

/** Returns the highest of the given versions, or `null` for an empty list. Ignores invalid entries. */
export function highestVersion(versions) {
  return versions
    .filter((version) => parseVersion(version))
    .reduce((highest, version) => {
      return highest === null || compareVersions(version, highest) > 0 ? version : highest;
    }, null);
}

/** Converts a release tag like `v24.10.3` to its version. Returns `null` for other tags. */
export function tagToVersion(tag) {
  const version = tag?.startsWith('v') ? tag.slice(1) : null;
  return parseVersion(version) ? version : null;
}

/**
 * Returns the patch version that follows a stable version. Pre-releases are
 * not patch releases, so they throw.
 */
export function nextPatchVersion(version) {
  const parsed = parseVersion(version);
  if (!parsed || parsed.preRelease !== null) {
    throw new Error(`Cannot compute the next patch version of ${version}`);
  }
  return `${parsed.major}.${parsed.minor}.${parsed.patch + 1}`;
}
