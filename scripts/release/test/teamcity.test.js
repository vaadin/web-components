/* eslint-disable camelcase -- fields of the GitHub API */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGitHub, createRegistry, mapLimit, withRetry } from '../sources.js';
import { BuildError, createTeamCity } from '../teamcity.js';

const json = (body, status = 200) => new Response(JSON.stringify(body), { status });

/** A `fetch` that records the requests and answers from a list of responses. */
function fakeFetch(...responses) {
  const requests = [];
  const fetch = (url, options = {}) => {
    requests.push({ url, ...options, body: options.body ? JSON.parse(options.body) : undefined });
    const response = responses.shift();
    return response instanceof Error ? Promise.reject(response) : Promise.resolve(response);
  };
  return { fetch, requests };
}

function setup(...responses) {
  const { fetch, requests } = fakeFetch(...responses);
  let clock = 0;
  const teamcity = createTeamCity({
    url: 'https://tc.example',
    token: 'secret',
    fetch,
    sleep: (ms) => {
      clock += ms;
      return Promise.resolve();
    },
    now: () => clock,
    pollSeconds: 30,
  });
  return { teamcity, requests };
}

const build = (state, status) => json({ id: 7, number: '12', state, status, webUrl: 'https://tc.example/build/7' });

test('startBuild sends the build parameters to the build queue', async () => {
  const { teamcity, requests } = setup(build('queued'));
  const queued = await teamcity.startBuild({
    buildType: 'Release',
    properties: { CheckoutBranch: '24.10', version: '24.10.11' },
    comment: 'why',
  });
  assert.equal(queued.id, 7);
  assert.deepEqual(requests, [
    {
      url: 'https://tc.example/app/rest/buildQueue',
      method: 'POST',
      headers: { Accept: 'application/json', Authorization: 'Bearer secret', 'Content-Type': 'application/json' },
      body: {
        buildType: { id: 'Release' },
        comment: { text: 'why' },
        properties: {
          property: [
            { name: 'CheckoutBranch', value: '24.10' },
            { name: 'version', value: '24.10.11' },
          ],
        },
      },
    },
  ]);
});

test('startBuild selects the branch of a build without parameters', async () => {
  const { teamcity, requests } = setup(build('queued'));
  await teamcity.startBuild({ buildType: 'FlowUpdate', branch: '24.10' });
  assert.deepEqual(requests[0].body, {
    buildType: { id: 'FlowUpdate' },
    branchName: '24.10',
    properties: { property: [] },
  });
});

test('startBuild reports a rejected request', async () => {
  const { teamcity } = setup(new Response('Access denied', { status: 403 }));
  await assert.rejects(teamcity.startBuild({ buildType: 'Release' }), /HTTP 403 for POST .*Access denied/u);
});

test('runBuild waits until the build finished', async () => {
  const { teamcity, requests } = setup(
    build('queued'),
    build('queued'),
    build('running'),
    build('finished', 'SUCCESS'),
  );
  const finished = await teamcity.runBuild({ buildType: 'Release', timeoutMinutes: 10 });
  assert.equal(finished.status, 'SUCCESS');
  assert.equal(requests.length, 4);
  assert.equal(
    requests[1].url,
    'https://tc.example/app/rest/buildQueue/id:7?fields=id,number,state,status,statusText,webUrl',
  );
});

test('runBuild throws a BuildError for a failed build', async () => {
  const { teamcity } = setup(
    build('queued'),
    json({ id: 7, state: 'finished', status: 'FAILURE', statusText: 'Exit code 1', webUrl: 'https://tc/7' }),
  );
  await assert.rejects(teamcity.runBuild({ buildType: 'Release', timeoutMinutes: 10 }), (error) => {
    assert.ok(error instanceof BuildError);
    assert.equal(error.message, 'TeamCity build failed: Exit code 1');
    assert.equal(error.build.webUrl, 'https://tc/7');
    return true;
  });
});

test('runBuild treats a cancelled build as failed', async () => {
  const { teamcity } = setup(build('queued'), build('finished', 'UNKNOWN'));
  await assert.rejects(teamcity.runBuild({ buildType: 'Release', timeoutMinutes: 10 }), BuildError);
});

test('runBuild stops waiting after the timeout', async () => {
  const { teamcity, requests } = setup(build('queued'), build('running'), build('running'), build('running'));
  await assert.rejects(teamcity.runBuild({ buildType: 'Release', timeoutMinutes: 1 }), (error) => {
    assert.ok(error instanceof BuildError);
    assert.match(error.message, /did not finish in 1 min/u);
    assert.equal(error.build.webUrl, 'https://tc.example/build/7');
    return true;
  });
  assert.equal(requests.length, 4);
});

test('waitForBuild survives a failed status request', async () => {
  const { teamcity } = setup(
    new Error('socket hang up'),
    new Response('', { status: 502 }),
    build('finished', 'SUCCESS'),
  );
  const finished = await teamcity.waitForBuild(7, { timeoutMinutes: 10 });
  assert.equal(finished.status, 'SUCCESS');
});

test('waitForBuild gives up when the status requests keep failing', async () => {
  const { teamcity } = setup(...Array.from({ length: 6 }, () => new Error('socket hang up')));
  await assert.rejects(teamcity.waitForBuild(7, { timeoutMinutes: 60 }), /socket hang up/u);
});

test('withRetry repeats a request after a server error or a network error', async () => {
  const { fetch, requests } = fakeFetch(new Response('', { status: 503 }), new Error('reset'), json({ ok: true }));
  const response = await withRetry(fetch, { wait: () => Promise.resolve() })('https://x');
  assert.equal(response.status, 200);
  assert.equal(requests.length, 3);
});

test('withRetry returns the last response when the errors do not stop', async () => {
  const { fetch } = fakeFetch(...Array.from({ length: 4 }, () => new Response('', { status: 503 })));
  const response = await withRetry(fetch, { wait: () => Promise.resolve() })('https://x');
  assert.equal(response.status, 503);
});

test('mapLimit keeps the order of the results', async () => {
  let active = 0;
  let maxActive = 0;
  const results = await mapLimit([30, 10, 20, 5], 2, async (ms) => {
    active += 1;
    maxActive = Math.max(maxActive, active);
    await new Promise((resolve) => {
      setTimeout(resolve, ms);
    });
    active -= 1;
    return ms * 2;
  });
  assert.deepEqual(results, [60, 20, 40, 10]);
  assert.equal(maxActive, 2);
});

test('registry asks for every package and returns those without the version', async () => {
  const requests = [];
  const registry = createRegistry({
    fetch: (url, options) => {
      requests.push(`${options.method} ${url}`);
      return Promise.resolve(new Response(null, { status: url.includes('grid') ? 404 : 200 }));
    },
  });
  assert.deepEqual(await registry.getMissing(['@vaadin/button', '@vaadin/grid'], '24.10.11'), ['@vaadin/grid']);
  assert.deepEqual(requests, [
    'HEAD https://registry.npmjs.org/@vaadin/button/24.10.11',
    'HEAD https://registry.npmjs.org/@vaadin/grid/24.10.11',
  ]);
});

test('registry does not take an error for a missing package', async () => {
  const registry = createRegistry({ fetch: () => Promise.resolve(new Response(null, { status: 500 })) });
  await assert.rejects(registry.getMissing(['@vaadin/button'], '24.10.11'), /HTTP 500 for @vaadin\/button@24\.10\.11/u);
});

test('a read-only GitHub client rejects the publish of a release', async () => {
  const { fetch, requests } = fakeFetch();
  const github = createGitHub({ repository: 'vaadin/web-components', token: 't', readOnly: true, fetch });
  await assert.rejects(github.publishRelease(1, { makeLatest: true }), /read-only/u);
  assert.deepEqual(requests, []);
});

test('GitHub client publishes a draft release and sets the latest flag', async () => {
  const { fetch, requests } = fakeFetch(json({ id: 1, draft: false }));
  const github = createGitHub({ repository: 'vaadin/web-components', token: 't', fetch });
  await github.publishRelease(1, { makeLatest: false });
  assert.equal(requests[0].url, 'https://api.github.com/repos/vaadin/web-components/releases/1');
  assert.equal(requests[0].method, 'PATCH');
  assert.deepEqual(requests[0].body, { draft: false, make_latest: 'false' });
});

test('GitHub client finds a draft release by its tag', async () => {
  const { fetch } = fakeFetch(
    json([
      { tag_name: 'v25.3.6', draft: true },
      { tag_name: 'v25.3.5', draft: false },
    ]),
  );
  const github = createGitHub({ repository: 'vaadin/web-components', token: 't', fetch });
  assert.deepEqual(await github.findRelease('v25.3.6'), { tag_name: 'v25.3.6', draft: true });
});

test('GitHub client finds an open pull request by base and title', async () => {
  const { fetch, requests } = fakeFetch(json([{ title: 'other' }, { title: 'wanted', html_url: 'url' }]));
  const github = createGitHub({ repository: 'vaadin/web-components', token: 't', fetch });
  assert.deepEqual(await github.findOpenPull('vaadin/flow-components', '24.10', 'wanted'), {
    title: 'wanted',
    html_url: 'url',
  });
  assert.equal(
    requests[0].url,
    'https://api.github.com/repos/vaadin/flow-components/pulls?state=open&base=24.10&per_page=100',
  );
});
