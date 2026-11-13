/* eslint-disable camelcase -- fields of the GitHub API */
/**
 * An in-memory model of everything a release touches: branches, tags, the NPM
 * registry, the API docs, GitHub releases, Flow components and TeamCity. The
 * fake TeamCity builds change the model the way the real builds change the
 * real systems, so that tests can follow a release from start to end.
 */
import { readFileSync } from 'node:fs';
import { BuildError } from '../teamcity.js';

export const config = JSON.parse(readFileSync(new URL('../config.json', import.meta.url), 'utf8'));

const PACKAGES = ['@vaadin/button', '@vaadin/grid', '@vaadin/text-field'];
const FLOW_FILE = config.flow.versionFiles[0];

export const notes = (version) =>
  `[API Documentation →](https://cdn.vaadin.com/vaadin-web-components/${version}/)\n\n#### Bug Fixes\n- \`button\`\n  - abc1234 Fix it`;

export const commit = (file = 'packages/button/src/vaadin-button.js') => ({
  sha: `sha-${file}`,
  date: '2026-11-10T10:00:00Z',
  subject: 'fix: something',
  files: [file],
});

/**
 * Creates a model in which every given branch is completely released.
 *
 * @param {Record<string, string>} versions released version per branch, e.g. `{ '25.3': '25.3.5' }`
 */
export function createWorld(versions) {
  const world = {
    clock: Date.parse('2026-11-13T12:00:00Z'),
    branches: {},
    tags: new Map(),
    npm: new Set(),
    latest: new Map(),
    docs: new Set(),
    /** Versions for which the CDN was asked before the docs existed. */
    cdnMissing: new Set(),
    releases: [],
    flowVersions: {},
    flowPulls: [],
    openPulls: {},
    checkRuns: [{ id: 1, name: 'Chrome', status: 'completed', conclusion: 'success' }],
    builds: [],
    /** Replace an entry to make a build fail or behave differently. */
    buildEffects: {
      [config.teamcity.releaseBuild]: ({ properties: { CheckoutBranch: branch, version } }) => {
        world.release(branch, version, { draft: true });
      },
      [config.teamcity.apiDocsBuild]: ({ properties: { version } }) => {
        world.docs.add(version);
      },
      [config.teamcity.flowUpdateBuild]: ({ branch }) => {
        world.flowPulls.push({
          title: config.flow.pullRequestTitle.replace('{branch}', branch),
          html_url: `https://github.com/vaadin/flow-components/pull/${branch}`,
          base: branch,
        });
      },
      [config.teamcity.fixDistTagBuild]: ({ properties: { CheckoutBranch: branch } }) => {
        PACKAGES.forEach((name) => world.latest.set(name, world.branches[branch].lernaVersion));
      },
    },

    /** Applies what the release build does: release commit, tag, packages and a GitHub release. */
    release(branch, version, { draft = false, packages = PACKAGES } = {}) {
      world.branches[branch] = {
        lernaVersion: version,
        head: { sha: `head-${version}`, date: '2026-11-10T10:00:00Z' },
        commits: [],
        packages: PACKAGES,
      };
      world.tags.set(`v${version}`, `head-${version}`);
      packages.forEach((name) => {
        world.npm.add(`${name}@${version}`);
        world.latest.set(name, version);
      });
      world.releases.push({
        id: world.releases.length + 1,
        tag_name: `v${version}`,
        draft,
        body: notes(version),
        html_url: `https://github.com/vaadin/web-components/releases/tag/v${version}`,
      });
    },

    /** Adds unreleased commits to a branch. */
    addCommits(branch, ...commits) {
      world.branches[branch].commits.unshift(...commits);
      world.branches[branch].head = { sha: `head-${branch}-${commits.length}`, date: commits[0].date };
    },
  };

  for (const [branch, version] of Object.entries(versions)) {
    world.release(branch, version);
    world.docs.add(version);
    world.flowVersions[branch] = version;
  }
  // Releases run oldest line first, so the newest line holds the dist-tag.
  const newest = Object.values(versions).at(-1);
  PACKAGES.forEach((name) => world.latest.set(name, newest));
  return world;
}

/** Creates the dependencies of the plan and the runner on top of a model. */
export function createDeps(world, configOverrides = {}) {
  const logs = [];
  return {
    logs,
    config: { ...config, ...configOverrides },
    log: (message) => logs.push(message),
    now: () => new Date(world.clock),
    sleep: (ms) => {
      world.clock += ms;
      return Promise.resolve();
    },
    urlExists: (url) => {
      const version = url.split('/').at(-2);
      if (url.startsWith('https://cdn.vaadin.com/')) {
        // Like the real CDN, remember the answer for a missing page.
        if (!world.docs.has(version)) {
          world.cdnMissing.add(version);
        }
        return Promise.resolve(!world.cdnMissing.has(version));
      }
      return Promise.resolve(world.docs.has(version));
    },

    git: {
      fetchBranches: () => Promise.resolve(),
      listRemoteTags: () => Promise.resolve(new Map(world.tags)),
      getHead: (branch) => Promise.resolve(world.branches[branch].head),
      readJson: (branch) => Promise.resolve({ version: world.branches[branch].lernaVersion }),
      isAncestor: (sha) => Promise.resolve(sha !== 'not-on-branch'),
      listCommits: (_, branch) => Promise.resolve(world.branches[branch].commits),
      listPublicPackages: (branch) => Promise.resolve(world.branches[branch].packages),
    },

    registry: {
      getPublishState: (names, version) =>
        Promise.resolve({
          published: names.filter((name) => world.npm.has(`${name}@${version}`)),
          missing: names.filter((name) => !world.npm.has(`${name}@${version}`)),
        }),
    },

    github: {
      getChecks: () => Promise.resolve({ checkRuns: world.checkRuns, statuses: [] }),
      getMergedPull: () => Promise.resolve(null),
      listOpenPulls: (base, repository) =>
        Promise.resolve(
          repository === config.flow.repository
            ? world.flowPulls.filter((pull) => pull.base === base)
            : (world.openPulls[base] ?? []),
        ),
      searchPulls: () => Promise.resolve([]),
      findRelease: (tag) => Promise.resolve(world.releases.find((release) => release.tag_name === tag) ?? null),
      publishRelease: (id, { makeLatest }) => {
        const release = world.releases.find((candidate) => candidate.id === id);
        Object.assign(release, { draft: false, makeLatest });
        return Promise.resolve(release);
      },
      readFile: (_, path, ref) =>
        Promise.resolve(
          path === FLOW_FILE && world.flowVersions[ref]
            ? `@NpmPackage(value = "@vaadin/button", version = "${world.flowVersions[ref]}")`
            : null,
        ),
    },

    teamcity: {
      runBuild: (build) => {
        const number = world.builds.push(build);
        const finished = { id: number, number, webUrl: `https://bender/build/${number}`, statusText: 'Success' };
        try {
          world.buildEffects[build.buildType](build);
        } catch (error) {
          return Promise.reject(new BuildError(`TeamCity build failed: ${error.message}`, finished));
        }
        return Promise.resolve(finished);
      },
    },
  };
}
