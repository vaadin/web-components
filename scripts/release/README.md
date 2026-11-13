# Patch release automation

The [Release workflow](../../.github/workflows/release.yml) releases patch versions of the maintenance
branches. One run releases every selected branch, one after the other, and writes a summary at the end.
Releases from `main` (alpha, beta, rc, new minors) are not covered.

The builds themselves still run on TeamCity. The workflow starts them through the TeamCity REST API,
waits for them, and does the checks between them.

## Start a run

1. Open **Actions → Release → Run workflow** and keep the branch `main`.
2. Leave **Branches** empty to release every branch that is ready, or list branches separated by
   spaces, for example `25.3 24.10`.
3. Tick **dry-run** to only see the state of the branches and what a run would do.

A listed branch that is not ready is not released; the run reports the reason and fails. Only one
release run is active at a time, a second one waits. A dry-run never waits.

For each branch the run executes these steps, and starts the next branch only after the last one:

| Step             | What happens                                                                                                         |
| ---------------- | -------------------------------------------------------------------------------------------------------------------- |
| `release`        | TeamCity build _Release vaadin web components_ with the branch and the next version                                  |
| `registry`       | Waits until the NPM registry has every public package of the branch with the new version                             |
| `docs`           | TeamCity build _Publish web components API docs_, then waits until the server behind the CDN has the docs            |
| `github-release` | Checks the docs URL and the release notes, then publishes the draft release; latest only for the highest version     |
| `flow`           | TeamCity build _Update NpmPackages Webjars versions_ on the branch, then reports the pull request in Flow components |

The CDN caches the answer for a missing page. The run therefore asks the server behind the CDN
whether the docs exist, and requests the public docs URL only after that. Do not open the docs link of
a draft release before the docs build passed.

The pull request in `vaadin/flow-components` still needs a review and a merge by a person. While such
a pull request is open, the TeamCity build does not change it, so a newer release only reaches Flow
components after the open pull request is merged.

At the end, the run starts the TeamCity build _Fix npm dist-tag_ on the newest stable branch when the
last branch it published is an older one, because every publish moves the `latest` dist-tag to its
own version. Branches are released oldest version line first, so the build is not needed when the
newest stable branch is part of the run.

## See the state of the branches

Run the plan step alone, in the workflow with **dry-run**, or locally:

```sh
node scripts/release/release.js --dry-run
```

It changes nothing and needs no TeamCity token. Locally it uses `GITHUB_TOKEN`, or the login of the
GitHub CLI; a token without write access to the repository does not see draft releases.

```
Branch  State       Current   Next     Unreleased commits  Ready
------  ----------  --------  -------  ------------------  ---------------------------------------------
24.9    up-to-date  24.9.22            0                   nothing to release
24.10   candidate   24.10.10  24.10.11 3 (1 shipped)       not ready: open pull requests: #13412
25.3    candidate   25.3.5    25.3.6   11 (7 shipped)      yes
```

The state of a branch is derived from three sources: the version in `lerna.json` on the branch head,
the release tags of the version line, and the NPM registry, which is asked for every public package.

| State        | Meaning                                                                                             |
| ------------ | --------------------------------------------------------------------------------------------------- |
| `up-to-date` | The last release is complete and there are no new commits                                           |
| `candidate`  | The last release is complete and there are new commits. Released when the **Ready** column says yes |
| `incomplete` | A release stopped part-way. The run continues it with the same version, from the step that is named |
| `blocked`    | The sources contradict each other, for example `lerna.json` and the tags. A person has to look      |
| `error`      | The state could not be read, for example because of a network error                                 |

A candidate is ready when all of these are true:

- at least one unreleased commit changes a file under `packages/*/` outside of `test/`
- CI is green for the newest commit. The workflows only run for pull requests, so this is the
  result of the pull request that the commit was merged from
- no pull request is open with the branch as base
- no merged pull request has the label `target/<branch>` without `cherry-picked-<branch>`, and none
  has `need to pick manually <branch>`
- the newest commit is older than the soak time, if one is configured

## Read the result

The summary of a run has the plan table, then one row per branch:

| Result      | Meaning                                                                              |
| ----------- | ------------------------------------------------------------------------------------ |
| `released`  | A new version was released and all steps passed                                      |
| `continued` | A release that had stopped part-way is now complete                                  |
| `failed`    | The branch stopped at the step in **Stopped at**; **Details** has the reason         |
| `skipped`   | Nothing was done, for example because the state changed between the plan and the run |

Below the table, each branch lists its steps with links to the TeamCity builds, the API docs, the
GitHub release and the Flow components pull request. A run with a failed or skipped branch ends as
failed, so GitHub notifies the person who started it. The other branches are still released.

## Continue after a failure

Fix the cause, then start the workflow again. The plan finds the release that stopped and continues
it at the first step whose result is missing; it never picks a new version for it.

| Stopped at       | State after the failure                       | What to do                                                                                             |
| ---------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `release`        | No tag: still a `candidate`                   | Start the workflow again                                                                               |
| `release`        | Tag exists, packages missing on NPM           | See below                                                                                              |
| `registry`       | Packages missing on NPM                       | Start the workflow again later if the registry was only slow; otherwise see below                      |
| `docs`           | `incomplete`, continues from `docs`           | Start the workflow again                                                                               |
| `github-release` | `incomplete`, continues from `github-release` | Fix the draft release as the details say, then start the workflow again, or publish the draft manually |
| `flow`           | `incomplete`, continues from `flow`           | Start the workflow again, or wait for the daily TeamCity build                                         |

The release build pushes the release commit and the tag before it builds and publishes. When it fails
after that, the tag exists but NPM has none or only some of the packages. The release build cannot
run again for the same version, so the workflow cannot continue such a release yet: it reports the
branch as `incomplete`, stops at `publish`, and does not release a newer version. Publish the missing
packages manually: check out the tag, install and build as the release build does, then run
`npx lerna publish from-package`. After that, start the workflow again. When
TeamCity gets a build for this, set its id as `teamcity.resumeBuild` in the configuration; the
workflow then starts it with the parameters `CheckoutBranch` and `version`.

## Configuration

[`config.json`](config.json) on `main` is the only place to edit:

| Key                        | Meaning                                                                                                                                      |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `branches`                 | The maintenance branches. Add a new version branch here, remove a branch that is no longer maintained. Must include the newest stable branch |
| `soakMinutes`              | Minimum age of the newest commit before a branch is ready. `0` turns the check off                                                           |
| `pendingPickMaxAgeDays`    | Ignores cherry-pick labels on pull requests merged longer ago. `null` checks all of them                                                     |
| `teamcity`                 | Server URL and ids of the build configurations                                                                                               |
| `docsUrl`, `docsOriginUrl` | URL of the API docs on the CDN, and on the server behind it                                                                                  |
| `flow`                     | Repository, pull request title and the files that show which version Flow components use                                                     |
| `timeouts`                 | Minutes to wait for each build, for the registry and for the docs URL                                                                        |

## Secrets and permissions

| Secret           | Used for                                                                                                                          |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `TEAMCITY_TOKEN` | Access token of a TeamCity user that may run the four build configurations in the projects `web-components` and `flow-components` |

The workflow needs no other secret. It uses the token of the workflow run for GitHub, with
`contents: write` to publish the draft release. The NPM token, the SSH key of the CDN and the GitHub
token that changes the branch protection stay on TeamCity.

## Tests

```sh
yarn test:release
```
