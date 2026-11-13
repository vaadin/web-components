import { sleep as defaultSleep } from './sources.js';

const MAX_POLL_ERRORS = 5;

/** A TeamCity build that finished without success, or did not finish in time. */
export class BuildError extends Error {
  constructor(message, build) {
    super(message);
    this.name = 'BuildError';
    this.build = build;
  }
}

/**
 * Client for the TeamCity REST API that starts builds and waits for them.
 *
 * @param {object} options
 * @param {string} options.url server URL, e.g. `https://bender.vaadin.com`
 * @param {string} options.token access token of a user that may run the builds
 * @param {number} [options.pollSeconds] time between two status requests
 */
export function createTeamCity({
  url,
  token,
  fetch = globalThis.fetch,
  sleep = defaultSleep,
  now = () => Date.now(),
  log = () => {},
  pollSeconds = 15,
}) {
  const request = async (path, { method = 'GET', body } = {}) => {
    const response = await fetch(`${url}${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!response.ok) {
      const text = (await response.text()).slice(0, 300);
      throw new Error(`TeamCity returned HTTP ${response.status} for ${method} ${path}: ${text}`);
    }
    return response.json();
  };

  return {
    /**
     * Adds a build to the queue.
     *
     * @param {object} build
     * @param {string} build.buildType id of the build configuration
     * @param {Record<string, string>} [build.properties] build parameters
     * @param {string} [build.branch] branch of the build, for configurations that build more than one
     * @param {string} [build.comment]
     * @returns {Promise<{ id: number, webUrl: string }>}
     */
    startBuild({ buildType, properties = {}, branch, comment }) {
      return request('/app/rest/buildQueue', {
        method: 'POST',
        body: {
          buildType: { id: buildType },
          ...(branch ? { branchName: branch } : {}),
          ...(comment ? { comment: { text: comment } } : {}),
          properties: {
            property: Object.entries(properties).map(([name, value]) => ({ name, value })),
          },
        },
      });
    },

    /** Reads the state of a build. The queue URL also answers after the build started. */
    getBuild(id) {
      return request(`/app/rest/buildQueue/id:${id}?fields=id,number,state,status,statusText,webUrl`);
    },

    /** Waits until the build finished, with any result. */
    async waitForBuild(id, { timeoutMinutes }) {
      const deadline = now() + timeoutMinutes * 60000;
      let errors = 0;
      let lastState;
      let build;
      for (;;) {
        try {
          build = await this.getBuild(id);
          errors = 0;
        } catch (error) {
          errors += 1;
          if (errors > MAX_POLL_ERRORS) {
            throw error;
          }
        }
        if (build && build.state !== lastState) {
          lastState = build.state;
          log(`TeamCity build ${id} is ${build.state}: ${build.webUrl}`);
        }
        if (build?.state === 'finished') {
          return build;
        }
        if (now() >= deadline) {
          throw new BuildError(`TeamCity build did not finish in ${timeoutMinutes} min`, build ?? { id });
        }
        await sleep(pollSeconds * 1000);
      }
    },

    /** Starts a build, waits for it, and throws a `BuildError` unless it succeeded. */
    async runBuild({ timeoutMinutes, ...build }) {
      const queued = await this.startBuild(build);
      log(`Started TeamCity build ${build.buildType}: ${queued.webUrl}`);
      const finished = await this.waitForBuild(queued.id, { timeoutMinutes });
      if (finished.status !== 'SUCCESS') {
        throw new BuildError(`TeamCity build failed: ${finished.statusText ?? finished.status}`, finished);
      }
      return finished;
    },
  };
}
