import { collectBranch, describeEntry, getDocsOriginUrl, getDocsUrl, getFlowState, getSteps } from './plan.js';
import { compareBranches, compareVersions, highestVersion, isStable, parseVersion, tagToVersion } from './version.js';

/** A step result that is not a failure: the step had nothing to do. */
const skipped = (detail, url) => ({ status: 'skipped', detail, url });
const done = (detail, url) => ({ status: 'done', detail, url });

/**
 * Checks the notes of a draft release before it is published. Returns the
 * problems; an empty list means the notes are fine.
 */
export function checkReleaseNotes(body, docsUrl) {
  const text = (body ?? '').trim();
  if (text === '') {
    return ['the release notes are empty'];
  }
  const problems = [];
  if (!text.includes(docsUrl)) {
    problems.push('the release notes do not link to the API docs');
  }
  if (!/^\s*- \S/mu.test(text)) {
    problems.push('the release notes list no changes');
  }
  return problems;
}

/** Whether the version is the highest stable version among the release tags. */
export function isHighestStable(version, tagNames) {
  const stable = tagNames.map(tagToVersion).filter(isStable);
  return isStable(version) && compareVersions(version, highestVersion([...stable, version])) === 0;
}

/** Calls `check` until it returns a truthy value, and returns it; `null` after the timeout. */
async function poll(check, { timeoutMinutes, intervalSeconds, sleep, now }) {
  const deadline = now().getTime() + timeoutMinutes * 60000;
  for (;;) {
    const result = await check();
    if (result) {
      return result;
    }
    if (now().getTime() >= deadline) {
      return null;
    }
    await sleep(intervalSeconds * 1000);
  }
}

/**
 * Creates the functions that execute the steps of a branch release. Each one
 * checks first whether its result already exists, so that a run can start at
 * any step and a repeated run does nothing twice.
 */
function createSteps(deps) {
  const { teamcity, registry, github, urlExists, git, config, sleep, now, log } = deps;
  const { timeouts } = config;
  const comment = `Started by the release workflow${deps.runUrl ? `: ${deps.runUrl}` : ''}`;
  const pollOptions = { intervalSeconds: config.pollSeconds, sleep, now };

  return {
    async release({ branch, version }) {
      const build = await teamcity.runBuild({
        buildType: config.teamcity.releaseBuild,
        properties: { CheckoutBranch: branch, version },
        comment,
        timeoutMinutes: timeouts.releaseBuild,
      });
      return done(`TeamCity build #${build.number}`, build.webUrl);
    },

    async publish({ branch, version }) {
      if (!config.teamcity.resumeBuild) {
        throw new Error(
          'TeamCity has no build that publishes only the missing packages. Publish them manually, then start the workflow again',
        );
      }
      const build = await teamcity.runBuild({
        buildType: config.teamcity.resumeBuild,
        properties: { CheckoutBranch: branch, version },
        comment,
        timeoutMinutes: timeouts.releaseBuild,
      });
      return done(`TeamCity build #${build.number}`, build.webUrl);
    },

    async registry({ version, packages }) {
      let state;
      const complete = await poll(
        async () => {
          state = await registry.getPublishState(packages, version);
          log(`NPM registry has ${state.published.length} of ${packages.length} packages with version ${version}`);
          return state.missing.length === 0;
        },
        { ...pollOptions, timeoutMinutes: timeouts.registry },
      );
      if (!complete) {
        throw new Error(
          `${state.missing.length} of ${packages.length} packages are not on NPM after ${timeouts.registry} min: ${state.missing.join(', ')}`,
        );
      }
      return done(`${packages.length} packages on NPM`);
    },

    async docs({ branch, version }) {
      const originUrl = getDocsOriginUrl(config, version);
      if (await urlExists(originUrl)) {
        return skipped('already published', getDocsUrl(config, version));
      }
      const build = await teamcity.runBuild({
        buildType: config.teamcity.apiDocsBuild,
        properties: { CheckoutBranch: branch, version, tag: `v${version}` },
        comment,
        timeoutMinutes: timeouts.apiDocsBuild,
      });
      if (!(await poll(() => urlExists(originUrl), { ...pollOptions, timeoutMinutes: timeouts.docsUrl }))) {
        throw new Error(`TeamCity build #${build.number} passed, but ${originUrl} does not respond`);
      }
      return done(`TeamCity build #${build.number}`, getDocsUrl(config, version));
    },

    async 'github-release'({ version }) {
      const tag = `v${version}`;
      const release = await github.findRelease(tag);
      if (!release) {
        throw new Error(`Found no GitHub release for ${tag}. Create it manually`);
      }
      if (!release.draft) {
        return skipped('already published', release.html_url);
      }
      const docsUrl = getDocsUrl(config, version);
      const problems = checkReleaseNotes(release.body, docsUrl);
      // Ask the CDN only when the docs exist, because it caches a missing page.
      if (!(await urlExists(getDocsOriginUrl(config, version)))) {
        problems.push('the API docs are not published');
      } else if (!(await poll(() => urlExists(docsUrl), { ...pollOptions, timeoutMinutes: timeouts.docsUrl }))) {
        problems.push(`${docsUrl} does not respond`);
      }
      if (problems.length > 0) {
        throw new Error(`The draft release was not published: ${problems.join('; ')}. See ${release.html_url}`);
      }
      const makeLatest = isHighestStable(version, [...(await git.listRemoteTags()).keys()]);
      const published = await github.publishRelease(release.id, { makeLatest });
      return done(makeLatest ? 'published as latest' : 'published', published.html_url);
    },

    async flow({ branch, version }) {
      let flow = await getFlowState(branch, version, deps);
      if (flow.state === 'updated') {
        return skipped('Flow components already use this version');
      }
      if (flow.state === 'pr-open') {
        return skipped('a pull request is already open; the build does not change it', flow.url);
      }
      // The build reads the version list of NPM, which can lag behind the
      // registry entries of the single versions. It then fails, or finds
      // nothing to update, so start it again a bit later.
      let build;
      let failure;
      for (let attempt = 1; attempt <= config.flow.attempts && flow.state === 'outdated'; attempt++) {
        if (attempt > 1) {
          await sleep(config.flow.retryMinutes * 60000);
        }
        try {
          build = await teamcity.runBuild({
            buildType: config.teamcity.flowUpdateBuild,
            branch,
            comment,
            timeoutMinutes: timeouts.flowUpdateBuild,
          });
          failure = null;
          flow = await getFlowState(branch, version, deps);
        } catch (error) {
          if (!error.build) {
            throw error;
          }
          failure = error;
        }
      }
      if (failure) {
        throw failure;
      }
      if (flow.state === 'pr-open') {
        return done('pull request opened; review and merge it', flow.url);
      }
      if (flow.state === 'outdated') {
        throw new Error(`TeamCity build passed without a pull request (${build.statusText}). See ${build.webUrl}`);
      }
      return done(`TeamCity build #${build.number}: ${build.statusText}`, build.webUrl);
    },
  };
}

/**
 * Releases one branch. Never throws: a failure ends the branch and is part of
 * the result, so that the other branches still run.
 *
 * @returns {Promise<{ branch: string, version?: string, status: 'released' | 'continued' | 'failed' | 'skipped', failedStep?: string, detail?: string, published: boolean, steps: object[] }>}
 */
async function runBranch(planned, steps, deps) {
  const { log } = deps;
  const result = { branch: planned.branch, version: planned.version, status: 'skipped', published: false, steps: [] };

  // The plan can be an hour old when the turn of this branch comes.
  let entry;
  try {
    await deps.git.fetchBranches([planned.branch]);
    entry = await collectBranch(planned.branch, { ...deps, tags: await deps.git.listRemoteTags() });
  } catch (error) {
    return { ...result, status: 'failed', detail: `Could not read the state of the branch: ${error.message}` };
  }
  if (!entry.action || entry.state !== planned.state || entry.version !== planned.version) {
    return { ...result, detail: `The state changed since the plan: ${describeEntry(entry)}` };
  }

  for (const name of getSteps(entry)) {
    log(`[${entry.branch}] ${name}`);
    const publishes = name === 'release' || name === 'publish';
    try {
      const step = await steps[name](entry);
      result.steps.push({ name, ...step });
      result.published ||= publishes;
    } catch (error) {
      // A build that started can have published some packages before it failed.
      result.published ||= publishes && error.build !== undefined;
      result.steps.push({ name, status: 'failed', detail: error.message, url: error.build?.webUrl });
      return { ...result, status: 'failed', failedStep: name, detail: error.message };
    }
  }
  return { ...result, status: entry.state === 'candidate' ? 'released' : 'continued' };
}

/**
 * Finds the plan entry of the newest stable version line. Returns `null` when
 * the state of a newer line is not known, because a guess could move the
 * dist-tag to an older line.
 */
function findNewestStable(plan) {
  const newestFirst = [...plan].sort((a, b) => compareBranches(b.branch, a.branch));
  for (const entry of newestFirst) {
    if (entry.current) {
      return entry;
    }
    if (!parseVersion(entry.lernaVersion)?.preRelease) {
      return null;
    }
  }
  return null;
}

/**
 * Moves the `latest` dist-tag back to the newest stable version line, when
 * this run published an older line after it. Every publish moves the tag to
 * the version it publishes.
 */
async function fixDistTag(plan, results, deps) {
  const { teamcity, git, config } = deps;
  const published = results.filter((result) => result.published);
  if (published.length === 0) {
    return { status: 'skipped', detail: 'this run published nothing' };
  }
  const manual = 'Run the Fix npm dist-tag build manually on the newest stable branch';
  const newest = findNewestStable(plan);
  if (!newest) {
    return { status: 'failed', detail: `Could not find the newest stable version line. ${manual}` };
  }
  const last = published.at(-1);
  const lastPassed = last.steps.some((step) => step.name === 'registry' && step.status === 'done');
  if (last.branch === newest.branch && lastPassed) {
    return { status: 'skipped', detail: `${newest.branch}, the newest version line, was published last` };
  }

  try {
    // The fix build tags the version in `lerna.json` of the branch, which
    // must be complete on NPM for that. Read it again: this run can have
    // changed the branch.
    await git.fetchBranches([newest.branch]);
    const entry = await collectBranch(newest.branch, { ...deps, tags: await git.listRemoteTags() });
    if (!entry.current || (entry.state === 'incomplete' && entry.resumeFrom === 'publish')) {
      return {
        status: 'failed',
        detail: `The release of ${newest.branch} is not complete on NPM (${describeEntry(entry)}), so the latest dist-tag was not moved. ${manual} after you complete the release`,
      };
    }
    const build = await teamcity.runBuild({
      buildType: config.teamcity.fixDistTagBuild,
      properties: { CheckoutBranch: newest.branch },
      comment: `Started by the release workflow${deps.runUrl ? `: ${deps.runUrl}` : ''}`,
      timeoutMinutes: config.timeouts.fixDistTagBuild,
    });
    return { status: 'done', detail: `latest moved to ${entry.current} (${newest.branch})`, url: build.webUrl };
  } catch (error) {
    return { status: 'failed', detail: `${error.message}. ${manual}`, url: error.build?.webUrl };
  }
}

/**
 * Releases the selected branches one after the other, then fixes the `latest`
 * dist-tag if needed.
 *
 * @param {object[]} plan entries of all branches, from `createPlan`
 * @param {object[]} selected the entries to work on, in the order to run them
 * @param {object} deps sources, TeamCity client, configuration, `sleep`, `now`, `log`
 * @returns {Promise<{ results: object[], distTag: object }>}
 */
export async function runReleases(plan, selected, deps) {
  const steps = createSteps(deps);
  const results = [];
  for (const entry of selected) {
    const result = await runBranch(entry, steps, deps);
    deps.log(`[${result.branch}] ${result.status}${result.detail ? `: ${result.detail}` : ''}`);
    results.push(result);
  }
  const distTag = await fixDistTag(plan, results, deps);
  return { results, distTag };
}
