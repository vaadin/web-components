/**
 * Access to the sources that the release state is derived from: Git, the NPM
 * registry, GitHub and plain URLs. Everything here reads, except the two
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
 * refs, so `fetchBranches` must run first. Tags are read from the remote, not
 * from the local clone, where deleted or moved tags can survive.
 */
export function createGit({ cwd = process.cwd(), remote = 'origin' } = {}) {
  const git = async (...args) => {
    const { stdout } = await execFileAsync('git', args, { cwd, maxBuffer: 256 * 1024 * 1024 });
    return stdout.trimEnd();
  };
  const ref = (branch) => `refs/remotes/${remote}/${branch}`;
  const packagesCache = new Map();

  return {
    async fetchBranches(branches) {
      await git(
        'fetch',
        '--quiet',
        '--no-tags',
        remote,
        ...branches.map((branch) => `+refs/heads/${branch}:${ref(branch)}`),
      );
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

    async getHead(branch) {
      const [sha, date] = (await git('log', '-1', '--format=%H%x1f%cI', ref(branch))).split('\x1f');
      return { sha, date };
    },

    async readJson(branch, path) {
      return JSON.parse(await git('show', `${ref(branch)}:${path}`));
    },

    async isAncestor(sha, branch) {
      try {
        await git('merge-base', '--is-ancestor', sha, ref(branch));
        return true;
      } catch {
        // Also the result when the commit is unknown locally, which means it
        // is not in the history of any fetched branch.
        return false;
      }
    },

    /** Returns the commits of the branch that are not in `fromSha`, newest first, with their changed files. */
    async listCommits(fromSha, branch) {
      const output = await git('log', '--format=%x1e%H%x1f%cI%x1f%s', '--name-only', `${fromSha}..${ref(branch)}`);
      return output
        .split('\x1e')
        .filter(Boolean)
        .map((entry) => {
          const [header, ...files] = entry.split('\n');
          const [sha, date, subject] = header.split('\x1f');
          return { sha, date, subject, files: files.filter(Boolean) };
        });
    },

    /** Returns the names of the packages that the branch publishes to NPM. */
    async listPublicPackages(branch) {
      const { sha } = await this.getHead(branch);
      if (!packagesCache.has(sha)) {
        const { packages: patterns } = await this.readJson(branch, 'lerna.json');
        const files = (await git('ls-tree', '-r', '--name-only', sha)).split('\n');
        const manifests = files.filter((file) =>
          patterns.some((pattern) => {
            const [dir, wildcard] = pattern.split('/');
            const segments = file.split('/');
            return wildcard === '*'
              ? segments.length === 3 && segments[0] === dir && segments[2] === 'package.json'
              : file === `${pattern}/package.json`;
          }),
        );
        const packages = await mapLimit(manifests, 8, async (file) => JSON.parse(await git('show', `${sha}:${file}`)));
        packagesCache.set(
          sha,
          packages
            .filter((pkg) => pkg.private !== true)
            .map((pkg) => pkg.name)
            .sort(),
        );
      }
      return packagesCache.get(sha);
    },
  };
}

/** Access to the NPM registry API. The website and `npm view` are slower to show new versions. */
export function createRegistry({ fetch = withRetry(globalThis.fetch), url = 'https://registry.npmjs.org' } = {}) {
  return {
    async isPublished(name, version) {
      const response = await fetch(`${url}/${name}/${version}`, { method: 'HEAD' });
      if (response.status === 200) {
        return true;
      }
      if (response.status === 404) {
        return false;
      }
      throw new Error(`NPM registry returned HTTP ${response.status} for ${name}@${version}`);
    },

    /** Checks every package, and returns which of them have the version. */
    async getPublishState(names, version) {
      const flags = await mapLimit(names, 10, (name) => this.isPublished(name, version));
      return {
        published: names.filter((_, index) => flags[index]),
        missing: names.filter((_, index) => !flags[index]),
      };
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
 * @param {string} [options.token] without a token only public data is visible, and draft releases are not
 * @param {boolean} [options.readOnly] rejects every request that is not a GET
 */
export function createGitHub({ repository, token, readOnly = false, fetch = withRetry(globalThis.fetch) }) {
  const request = async (path, { method = 'GET', body, accept = 'application/vnd.github+json' } = {}) => {
    if (readOnly && method !== 'GET') {
      throw new Error(`Refused ${method} ${path}: the GitHub client is read-only`);
    }
    const response = await fetch(`https://api.github.com${path}`, {
      method,
      headers: {
        Accept: accept,
        'User-Agent': 'vaadin-web-components-release',
        'X-GitHub-Api-Version': '2022-11-28',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    return response;
  };

  const getJson = async (path, options) => {
    const response = await request(path, options);
    if (!response.ok) {
      throw new Error(`GitHub returned HTTP ${response.status} for ${options?.method ?? 'GET'} ${path}`);
    }
    return response.json();
  };

  /** Reads all pages of a list. `pick` extracts the items when the response wraps them. */
  const getAll = async (path, pick = (data) => data, maxPages = 10) => {
    const items = [];
    for (let page = 1; page <= maxPages; page++) {
      const separator = path.includes('?') ? '&' : '?';
      const pageItems = pick(await getJson(`${path}${separator}per_page=100&page=${page}`));
      items.push(...pageItems);
      if (pageItems.length < 100) {
        break;
      }
    }
    return items;
  };

  return {
    /** Check runs and commit statuses of a commit, in the shape `evaluateChecks` takes. */
    async getChecks(sha) {
      const checkRuns = await getAll(`/repos/${repository}/commits/${sha}/check-runs`, (data) => data.check_runs);
      const { statuses } = await getJson(`/repos/${repository}/commits/${sha}/status`);
      return { checkRuns, statuses };
    },

    /** The merged pull request that a commit on the branch came from, if any. */
    async getMergedPull(sha, branch) {
      const pulls = await getJson(`/repos/${repository}/commits/${sha}/pulls`);
      return pulls.find((pull) => pull.merged_at && pull.base.ref === branch) ?? null;
    },

    listOpenPulls(base, repo = repository) {
      return getAll(`/repos/${repo}/pulls?state=open&base=${encodeURIComponent(base)}`);
    },

    /** Runs an issue search limited to the pull requests of the repository. */
    searchPulls(query) {
      const q = encodeURIComponent(`repo:${repository} is:pr ${query}`);
      return getAll(`/search/issues?q=${q}`, (data) => data.items, 3);
    },

    /** Finds a release by tag. Unlike the lookup by tag in the API, this also finds a draft. */
    async findRelease(tag) {
      for (let page = 1; page <= 3; page++) {
        const releases = await getJson(`/repos/${repository}/releases?per_page=100&page=${page}`);
        const release = releases.find((candidate) => candidate.tag_name === tag);
        if (release || releases.length < 100) {
          return release ?? null;
        }
      }
      return null;
    },

    publishRelease(id, { makeLatest }) {
      return getJson(`/repos/${repository}/releases/${id}`, {
        method: 'PATCH',
        // eslint-disable-next-line camelcase -- field of the GitHub API
        body: { draft: false, make_latest: makeLatest ? 'true' : 'false' },
      });
    },

    /** Returns the content of a file, or `null` when it does not exist. */
    async readFile(repo, path, ref) {
      const response = await request(`/repos/${repo}/contents/${path}?ref=${encodeURIComponent(ref)}`, {
        accept: 'application/vnd.github.raw+json',
      });
      if (response.status === 404) {
        return null;
      }
      if (!response.ok) {
        throw new Error(`GitHub returned HTTP ${response.status} for ${repo}/${path}`);
      }
      return response.text();
    },
  };
}
