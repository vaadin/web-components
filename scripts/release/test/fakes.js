/* eslint-disable camelcase -- fields of the GitHub API */
/**
 * An in-memory model of what a release touches: branches, tags, the NPM
 * registry, the API docs, GitHub releases, Flow components and TeamCity. The
 * fake TeamCity builds change the model the way the real builds change the
 * real systems, so that tests can follow a release from start to end.
 */
import { BUILDS } from '../run.js';
import { BuildError } from '../teamcity.js';

const PACKAGES = ['@vaadin/button', '@vaadin/grid', '@vaadin/text-field'];

export const notes = (version) =>
  `[API Documentation →](https://cdn.vaadin.com/vaadin-web-components/${version}/)\n\n#### Bug Fixes\n- \`button\`\n  - abc1234 Fix it`;

export const commit = (file = 'packages/button/src/vaadin-button.js') => ({
  sha: `sha-${file}`,
  subject: 'fix: something',
  files: [file],
});

/**
 * Creates a model in which every given branch is completely released.
 *
 * @param {Record<string, string>} versions released version per branch, e.g. `{ 25.3: '25.3.5' }`
 */
export function createWorld(versions) {
  const world = {
    clock: 0,
    branches: {},
    tags: new Map(),
    npm: new Set(),
    docs: new Set(),
    /** Versions for which the CDN was asked before the docs existed. */
    cdnMissing: new Set(),
    releases: [],
    flowPulls: [],
    builds: [],
    /** Replace an entry to make a build fail or behave differently. */
    buildEffects: {
      [BUILDS.release]: ({ properties: { CheckoutBranch: branch, version } }) => {
        world.release(branch, version, { draft: true });
      },
      [BUILDS.docs]: ({ properties: { version } }) => {
        world.docs.add(version);
      },
      [BUILDS.flow]: ({ branch }) => {
        world.flowPulls.push({
          base: branch,
          title: `chore: Update NpmPackages Webjars versions (${branch})`,
          html_url: `https://github.com/vaadin/flow-components/pull/${branch}`,
        });
      },
      [BUILDS.distTag]: () => {},
    },

    /** Applies what the release build does: release commit, tag, packages and a GitHub release. */
    release(branch, version, { draft = false, packages = PACKAGES } = {}) {
      world.branches[branch] = { lernaVersion: version, commits: [] };
      world.tags.set(`v${version}`, `sha-v${version}`);
      packages.forEach((name) => world.npm.add(`${name}@${version}`));
      world.releases.push({
        id: world.releases.length + 1,
        tag_name: `v${version}`,
        draft,
        body: notes(version),
        html_url: `https://github.com/vaadin/web-components/releases/tag/v${version}`,
      });
    },
  };

  for (const [branch, version] of Object.entries(versions)) {
    world.release(branch, version);
    world.docs.add(version);
  }
  return world;
}

/** Creates the dependencies of the plan and the runner on top of a model. */
export function createDeps(world) {
  return {
    latestBranch: '25.3',
    comment: 'Started by a test',
    log: () => {},
    now: () => world.clock,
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
      fetchBranch: () => Promise.resolve(),
      listRemoteTags: () => Promise.resolve(new Map(world.tags)),
      readJson: (branch) => Promise.resolve({ version: world.branches[branch].lernaVersion }),
      listCommits: (_, branch) => Promise.resolve(world.branches[branch].commits),
      listPublicPackages: () => Promise.resolve(PACKAGES),
    },

    registry: {
      getMissing: (names, version) => Promise.resolve(names.filter((name) => !world.npm.has(`${name}@${version}`))),
    },

    github: {
      findRelease: (tag) => Promise.resolve(world.releases.find((release) => release.tag_name === tag) ?? null),
      publishRelease: (id, { makeLatest }) => {
        const release = world.releases.find((candidate) => candidate.id === id);
        Object.assign(release, { draft: false, makeLatest });
        return Promise.resolve(release);
      },
      findOpenPull: (_, base, title) =>
        Promise.resolve(world.flowPulls.find((pull) => pull.base === base && pull.title === title) ?? null),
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
