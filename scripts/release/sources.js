/**
 * Access to the sources that a release reads: Git, the NPM registry, GitHub
 * and plain URLs. Everything here reads, except the two
 * GitHub functions that publish a release, which a read-only client rejects.
 */
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

const RETRY_STATUSES = [429, 500, 502, 503, 504];

export const sleep = (ms) =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

/** Runs the tasks with a limited number in flight, and returns the results in order. */
export async function mapLimit(items, limit, task) {
  const results = new Array(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const index = next;
      next += 1;
      results[index] = await task(items[index]);
    }
  });
  await Promise.all(workers);
  return results;
}

/** Wraps `fetch` so that network errors and temporary server errors are tried again. */
export function withRetry(fetchImpl, { attempts = 4, delayMs = 2000, wait = sleep } = {}) {
  return async (url, options) => {
    for (let attempt = 1; ; attempt++) {
      try {
        const response = await fetchImpl(url, options);
        if (!RETRY_STATUSES.includes(response.status) || attempt === attempts) {
          return response;
        }
      } catch (error) {
        if (attempt === attempts) {
          throw error;
        }
      }
      await wait(delayMs * attempt);
    }
  };
}

/**
 * Git access to the local clone. Branch heads are read from the remote-tracking
 * refs, so `fetchBranch` must run first. Tags are read from the remote, not
 * from the local clone, where deleted or moved tags can survive.
 */
export function createGit({ cwd = process.cwd(), remote = 'origin' } = {}) {
  const git = async (...args) => {
    const { stdout } = await execFileAsync('git', args, { cwd, maxBuffer: 256 * 1024 * 1024 });
    return stdout.trimEnd();
  };
  // A commit is used as it is, a branch name stands for the branch on the remote
  const ref = (name) => (/^[0-9a-f]{40}$/u.test(name) ? name : `refs/remotes/${remote}/${name}`);

  return {
    async fetchBranch(branch) {
      await git('fetch', '--quiet', '--no-tags', remote, `+refs/heads/${branch}:${ref(branch)}`);
    },

    /** Returns a map from tag name to the commit the tag points to. */
    async listRemoteTags() {
      const output = await git('ls-remote', '--tags', remote, 'refs/tags/v*');
      const tags = new Map();
      for (const line of output.split('\n').filter(Boolean)) {
        const [sha, name] = line.split('\t');
        // An annotated tag is listed twice; the `^{}` entry holds the commit.
        const tag = name.replace('refs/tags/', '').replace('^{}', '');
        if (name.endsWith('^{}') || !tags.has(tag)) {
          tags.set(tag, sha);
        }
      }
      return tags;
    },

    async readJson(name, path) {
      return JSON.parse(await git('show', `${ref(name)}:${path}`));
    },

    /** Returns the commits of the branch that are not in `fromSha`, newest first, with their changed files. */
    async listCommits(fromSha, branch) {
      const output = await git('log', '--format=%x1e%H%x1f%s', '--name-only', `${fromSha}..${ref(branch)}`);
      return output
        .split('\x1e')
        .filter(Boolean)
        .map((entry) => {
          const [header, ...files] = entry.split('\n');
          const [sha, subject] = header.split('\x1f');
          return { sha, subject, files: files.filter(Boolean) };
        });
    },

    /** Returns the names of the packages that a branch or a commit publishes to NPM. */
    async listPublicPackages(name) {
      const { packages: patterns } = await this.readJson(name, 'lerna.json');
      const files = (await git('ls-tree', '-r', '--name-only', ref(name))).split('\n');
      const manifests = files.filter((file) =>
        patterns.some((pattern) => {
          const [dir, wildcard] = pattern.split('/');
          const segments = file.split('/');
          return wildcard === '*'
            ? segments.length === 3 && segments[0] === dir && segments[2] === 'package.json'
            : file === `${pattern}/package.json`;
        }),
      );
      const packages = await mapLimit(manifests, 8, (file) => this.readJson(name, file));
      return packages
        .filter((pkg) => pkg.private !== true)
        .map((pkg) => pkg.name)
        .sort();
    },
  };
}

/** Access to the NPM registry API. The website and `npm view` are slower to show new versions. */
export function createRegistry({ fetch = withRetry(globalThis.fetch), url = 'https://registry.npmjs.org' } = {}) {
  return {
    /** Asks the registry for every package, and returns those that do not have the version. */
    async getMissing(names, version) {
      const published = await mapLimit(names, 10, async (name) => {
        const response = await fetch(`${url}/${name}/${version}`, { method: 'HEAD' });
        if (response.status !== 200 && response.status !== 404) {
          throw new Error(`NPM registry returned HTTP ${response.status} for ${name}@${version}`);
        }
        return response.status === 200;
      });
      return names.filter((_, index) => !published[index]);
    },
  };
}

/** Checks whether a URL responds with a page. */
export function createUrlChecker({ fetch = withRetry(globalThis.fetch) } = {}) {
  return async (url) => {
    const response = await fetch(url, { method: 'HEAD' });
    if (response.status === 200) {
      return true;
    }
    if (response.status === 404) {
      return false;
    }
    throw new Error(`HTTP ${response.status} for ${url}`);
  };
}

/**
 * Access to the GitHub API.
 *
 * @param {object} options
 * @param {string} options.repository `owner/name` of the web components repository
 * @param {string} [options.token] without a token with write access, draft releases are not visible
 * @param {boolean} [options.readOnly] rejects every request that is not a GET
 */
export function createGitHub({ repository, token, readOnly = false, fetch = withRetry(globalThis.fetch) }) {
  const request = async (path, { method = 'GET', body } = {}) => {
    if (readOnly && method !== 'GET') {
      throw new Error(`Refused ${method} ${path}: the GitHub client is read-only`);
    }
    const response = await fetch(`https://api.github.com${path}`, {
      method,
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'vaadin-web-components-release',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!response.ok) {
      throw new Error(`GitHub returned HTTP ${response.status} for ${method} ${path}`);
    }
    return response.json();
  };

  return {
    /** Finds an open pull request of a repository by its base branch and title. */
    async findOpenPull(repo, base, title) {
      const pulls = await request(`/repos/${repo}/pulls?state=open&base=${encodeURIComponent(base)}&per_page=100`);
      return pulls.find((pull) => pull.title === title) ?? null;
    },

    /** Finds a release by tag. Unlike the lookup by tag in the API, this also finds a draft. */
    async findRelease(tag) {
      for (let page = 1; page <= 3; page++) {
        const releases = await request(`/repos/${repository}/releases?per_page=100&page=${page}`);
        const release = releases.find((candidate) => candidate.tag_name === tag);
        if (release || releases.length < 100) {
          return release ?? null;
        }
      }
      return null;
    },

    publishRelease(id, { makeLatest }) {
      return request(`/repos/${repository}/releases/${id}`, {
        method: 'PATCH',
        // eslint-disable-next-line camelcase -- field of the GitHub API
        body: { draft: false, make_latest: makeLatest ? 'true' : 'false' },
      });
    },
  };
}
