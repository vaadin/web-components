# Release automation

The [Release workflow](../../.github/workflows/release.yml) releases the branches you select, one after
the other, and writes a summary at the end. It replaces the wait between the manual steps: the builds
still run on TeamCity, and the workflow starts them, waits for them and does the checks between them.

## Start a run

Open **Actions → Release → Run workflow**, keep the branch `main`, and start it.

The form has one checkbox per branch. The maintenance branches are ticked, `main` is not. A ticked
branch gets a release when commits since its last release change a file under `packages/*/` outside
of `test/`. A ticked branch without such commits is left alone, so the default is "release everything
that has changes".

The version is the next patch (`25.3.5` → `25.3.6`). On `main` it is the next pre-release with the
same name (`25.4.0-alpha6` → `25.4.0-alpha7`). For another version, like the first beta or a stable
version, start the TeamCity build manually as before.

For each branch the run does these steps, and starts the next branch only after the last one:

| Step             | What happens                                                                             |
| ---------------- | ---------------------------------------------------------------------------------------- |
| `release`        | TeamCity build _Release vaadin web components_                                           |
| `registry`       | Waits until the NPM registry has every public package of the branch with the new version |
| `docs`           | TeamCity build _Publish web components API docs_                                         |
| `github-release` | Checks the docs link and the release notes, then publishes the draft release             |
| `flow`           | TeamCity build _Update NpmPackages Webjars versions_, then links the pull request        |

The pull request in `vaadin/flow-components` still needs a review and a merge by a person.

## See what a run does

Tick **dry-run** in the form, or run this locally. It changes nothing and needs no TeamCity token:

```sh
node scripts/release/release.js --dry-run
```

```
Branch  Current        Commits  A run does
------  -------------  -------  -----------------------------------------------------------------------
24.7    24.7.13        1        no unreleased commit changes shipped files
24.10   24.10.10       0        nothing to do
25.3    25.3.5         11       release 25.3.6: 7 of 11 unreleased commits change shipped files
main    25.4.0-alpha6  16       release 25.4.0-alpha7: 13 of 16 unreleased commits change shipped files
```

The summary of a dry-run in GitHub also lists the unreleased commits of each branch.

## After a failure

The summary shows the step at which a branch stopped, with a link to the TeamCity build. A failed
branch does not stop the other branches, and the run ends as failed, so GitHub notifies you.

Fix the cause, then start the workflow again. There is no stored state: a run does each step whose
result does not exist yet.

- The release build failed before it pushed: the next run releases the same version.
- The release build failed after it pushed, or NPM has only some of the packages: the next run
  releases the next patch, because a version cannot be published again. The generated release notes
  then only cover the changes since the failed version, so the run leaves the release a draft.
- The docs build or the GitHub release failed: the next run continues there, with the same version.
- The draft release was not published because of its notes: edit it, then publish it manually or
  start the workflow again.
- The Flow build failed: nothing to do. TeamCity also runs it every day.

## Maintain

Everything that changes with a new version is at the top of the
[workflow file](../../.github/workflows/release.yml):

- For a new version branch, add a checkbox. The id `v24_10` stands for the branch `24.10`.
- When a new minor version becomes stable, set `LATEST_BRANCH` to its branch. Releases of that
  branch become the latest GitHub release. After a release of an older branch, the run starts the
  TeamCity build _Fix npm dist-tag_ to move the `latest` dist-tag of NPM back to that branch.

The workflow needs one secret, `TEAMCITY_TOKEN`: the access token of a TeamCity user that may run the
four builds. The NPM token and the other release credentials stay on TeamCity.

Do not open the docs link of a draft release before the docs build passed. The CDN caches the answer
for a missing page, and the link then stays broken for some time. The run asks the server behind the
CDN first for that reason.

## Tests

```sh
node --test "scripts/release/test/*.test.js"
```
