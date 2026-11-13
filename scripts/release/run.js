import { DOCS_ORIGIN_URL, DOCS_URL, isStable, planBranch } from './plan.js';

/** Ids of the TeamCity build configurations. */
export const BUILDS = {
  release: 'VaadinWebComponents_ReleaseVaadinWebComponents',
  docs: 'VaadinWebComponents_PublishWebComponentsApiDocs',
  flow: 'VaadinFlowComponents_FlowComponentsUpdateNpmPackagesWebjarsVersions',
  distTag: 'VaadinWebComponents_FixDistTag',
};

/** How long to wait for a build or a page, in minutes. A build can wait in the TeamCity queue. */
export const TIMEOUTS = { release: 45, registry: 15, docs: 30, docsUrl: 10, flow: 90, distTag: 30 };

const FLOW_REPOSITORY = 'vaadin/flow-components';
const POLL_SECONDS = 20;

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

/** Calls `check` until it returns true. Returns false after the timeout. */
async function poll(check, timeoutMinutes, { sleep, now }) {
  const deadline = now() + timeoutMinutes * 60000;
  while (!(await check())) {
    if (now() >= deadline) {
      return false;
    }
    await sleep(POLL_SECONDS * 1000);
  }
  return true;
}

/**
 * The steps of a branch release. Each one returns what it did as
 * `{ detail, url }`, and throws when the branch cannot continue.
 */
function createSteps(deps) {
  const { teamcity, registry, github, urlExists, latestBranch, comment } = deps;

  return {
    async release({ branch, version }) {
      const build = await teamcity.runBuild({
        buildType: BUILDS.release,
        properties: { CheckoutBranch: branch, version },
        comment,
        timeoutMinutes: TIMEOUTS.release,
      });
      return { detail: `TeamCity build #${build.number}`, url: build.webUrl };
    },

    async registry({ version, packages }) {
      let missing;
      const complete = await poll(
        async () => {
          missing = await registry.getMissing(packages, version);
          return missing.length === 0;
        },
        TIMEOUTS.registry,
        deps,
      );
      if (!complete) {
        throw new Error(
          `${missing.length} of ${packages.length} packages are not on NPM after ${TIMEOUTS.registry} min: ${missing.join(', ')}`,
        );
      }
      return { detail: `${packages.length} packages on NPM` };
    },

    async docs({ branch, version }) {
      const url = `${DOCS_URL}/${version}/`;
      const originUrl = `${DOCS_ORIGIN_URL}/${version}/`;
      if (await urlExists(originUrl)) {
        return { detail: 'already published', url };
      }
      const build = await teamcity.runBuild({
        buildType: BUILDS.docs,
        properties: { CheckoutBranch: branch, version, tag: `v${version}` },
        comment,
        timeoutMinutes: TIMEOUTS.docs,
      });
      if (!(await poll(() => urlExists(originUrl), TIMEOUTS.docsUrl, deps))) {
        throw new Error(`TeamCity build #${build.number} passed, but ${originUrl} does not respond`);
      }
      return { detail: `TeamCity build #${build.number}`, url };
    },

    async 'github-release'({ branch, version }) {
      const release = await github.findRelease(`v${version}`);
      if (!release) {
        throw new Error(`Found no GitHub release for v${version}`);
      }
      if (!release.draft) {
        return { detail: 'already published', url: release.html_url };
      }
      const docsUrl = `${DOCS_URL}/${version}/`;
      const problems = checkReleaseNotes(release.body, docsUrl);
      // Ask the CDN only when the docs exist, because it caches a missing page.
      if (!(await urlExists(`${DOCS_ORIGIN_URL}/${version}/`))) {
        problems.push('the API docs are not published');
      } else if (!(await poll(() => urlExists(docsUrl), TIMEOUTS.docsUrl, deps))) {
        problems.push(`${docsUrl} does not respond`);
      }
      if (problems.length > 0) {
        throw new Error(`The draft release was not published: ${problems.join('; ')}. See ${release.html_url}`);
      }
      const makeLatest = branch === latestBranch && isStable(version);
      const published = await github.publishRelease(release.id, { makeLatest });
      return { detail: makeLatest ? 'published as latest' : 'published', url: published.html_url };
    },

    /**
     * The TeamCity build opens the pull request. It does nothing when one is
     * already open, and it also runs every day, so a failure here repairs
     * itself.
     */
    async flow({ branch }) {
      const build = await teamcity.runBuild({ buildType: BUILDS.flow, branch, comment, timeoutMinutes: TIMEOUTS.flow });
      const title = `chore: Update NpmPackages Webjars versions (${branch})`;
      const pull = await github.findOpenPull(FLOW_REPOSITORY, branch, title);
      return pull
        ? { detail: 'pull request is open; review and merge it', url: pull.html_url }
        : { detail: `TeamCity build #${build.number}: ${build.statusText}`, url: build.webUrl };
    },
  };
}

/**
 * Releases one branch. Never throws: a failure ends the branch and is part of
 * the result, so that the other branches still run.
 *
 * @returns {Promise<{ branch: string, version?: string, status: 'done' | 'nothing to do' | 'failed', failedStep?: string, detail?: string, steps: object[] }>}
 */
async function runBranch(branch, steps, deps) {
  const result = { branch, status: 'failed', steps: [] };
  let name = 'plan';
  try {
    // Plan when the turn of the branch comes, not at the start of the run
    const plan = await planBranch(branch, deps);
    result.version = plan.version;
    result.detail = plan.reason;
    for (name of plan.steps) {
      deps.log(`[${branch}] ${name}`);
      result.steps.push({ name, ...(await steps[name](plan)) });
    }
    result.status = plan.steps.length > 0 ? 'done' : 'nothing to do';
  } catch (error) {
    result.steps.push({ name, failed: true, detail: error.message, url: error.build?.webUrl });
    result.failedStep = name;
    result.detail = error.message;
  }
  return result;
}

/**
 * Every stable release moves the `latest` dist-tag of NPM to its version.
 * After the release of an older branch, the fix build moves it back to the
 * version of the newest stable branch.
 */
async function fixDistTag(results, { teamcity, latestBranch, comment }) {
  const ranRelease = (result) => result.steps.some((step) => step.name === 'release');
  const movedLatest = results.some(
    (result) => ranRelease(result) && result.branch !== latestBranch && isStable(result.version),
  );
  const latestReleasedLast = results.some(
    (result) => result.branch === latestBranch && ranRelease(result) && result.status === 'done',
  );
  if (!movedLatest || latestReleasedLast) {
    return null;
  }
  try {
    const build = await teamcity.runBuild({
      buildType: BUILDS.distTag,
      properties: { CheckoutBranch: latestBranch },
      comment,
      timeoutMinutes: TIMEOUTS.distTag,
    });
    return { detail: `latest moved back to ${latestBranch}`, url: build.webUrl };
  } catch (error) {
    return { failed: true, detail: error.message, url: error.build?.webUrl };
  }
}

/**
 * Releases the branches one after the other, in the given order, then fixes
 * the `latest` dist-tag if needed.
 *
 * @param {string[]} branches
 * @param {object} deps sources, TeamCity client, `latestBranch`, `sleep`, `now`, `log`
 * @returns {Promise<{ results: object[], distTag: object | null }>}
 */
export async function runReleases(branches, deps) {
  const steps = createSteps(deps);
  const results = [];
  for (const branch of branches) {
    const result = await runBranch(branch, steps, deps);
    deps.log(`[${branch}] ${result.status}: ${result.detail}`);
    results.push(result);
  }
  return { results, distTag: await fixDistTag(results, deps) };
}
