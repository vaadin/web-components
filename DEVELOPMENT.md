# Development

This document describes the process for running this project on your local computer, and the list
of steps to perform when creating a new major or minor version branch of the monorepo.

- [Getting started](#getting-started)
- [Linting](#linting)
- [Testing](#testing)
  - [Unit tests](#unit-tests)
  - [Visual tests](#visual-tests)
  - [Snapshot tests](#snapshot-tests)
  - [Integration tests](#integration-tests)
  - [React components](#react-components)
- [Making a version bump](#making-a-version-bump)
- [Releasing](#releasing)
- [Miscellaneous](#miscellaneous)
  - [Generating icons](#generating-icons)
  - [Using a local clone of the repo](#using-a-local-clone-of-the-repo)
  - [Fixing npm dist-tag](#fixing-npm-dist-tag)
  - [Testing Tab on WebKit](#testing-tab-on-webkit)

## Getting started

First of all, make sure you have [yarn](https://classic.yarnpkg.com/en/docs/install) installed.

Setup the repo:

```sh
yarn
```

Start the development server:

```sh
yarn start
```

## Linting

Run all the code style checks:

```sh
yarn lint
```

Run ESLint and Prettier checks:

```sh
yarn lint:js
```

Run Stylelint to check themes:

```sh
yarn lint:css
```

Run TypeScript to check typings:

```sh
yarn lint:types
```

The React packages are excluded from the root type check. Check them after `yarn build:react`:

```sh
yarn lint:types:react
```

Check that the meta packages are up to date:

```sh
yarn release:cem
yarn release:meta --check
```

## Testing

### Unit tests

Run tests in Chrome:

```sh
yarn test
```

Run tests in Firefox:

```sh
yarn test:firefox
```

Run tests in WebKit:

```sh
yarn test:webkit
```

By default, tests will only run for changed packages. To run tests for all packages, use the `--all` flag:

```sh
yarn test --all
```

Run tests for single package:

```sh
yarn test --group combo-box
```

Debug tests for single package:

```sh
yarn debug --group combo-box
```

Run or debug specific test files filtered by a glob pattern:

```sh
yarn test --group combo-box --glob="data-provider*" # all data provider tests

yarn debug --group combo-box --glob="data-provider*" # all data provider tests
```

Run tests with code coverage:

```sh
yarn test --coverage
```

### Visual tests

Visual tests run inside a Docker container using Playwright to ensure consistent screenshots across environments. Make sure Docker is installed and running.

Run tests for base styles:

```sh
yarn test:base
```

Update reference screenshots for base styles:

```sh
yarn update:base
```

Run tests for Lumo:

```sh
yarn test:lumo
```

Update reference screenshots for Lumo:

```sh
yarn update:lumo
```

Update screenshots for single package:

```sh
yarn update:lumo --group combo-box
```

Run tests for Aura:

```sh
yarn test:aura
```

Update reference screenshots for Aura:

```sh
yarn update:aura
```

### Snapshot tests

Run snapshot tests that are in `test/dom` folders under components:

```sh
yarn test:snapshots
```

Update snapshots for all components that have corresponding tests:

```sh
yarn update:snapshots
```

Update snapshots for single package:

```sh
yarn update:snapshots --group combo-box
```

### Integration tests

Run integration tests that are in the separate `integration` folder:

```sh
yarn test:it
```

### React components

The React wrappers live in `packages/react-components` and `packages/react-components-pro`.
Their generated sources and build output are not committed, so build them once first:

```sh
yarn build:react
```

Then run the Vitest browser tests, or open the dev pages at `/dev/<name>.html`:

```sh
yarn test:react
yarn start:react
```

See [react/README.md](react/README.md) for the generator, the build steps and how to add a dev page.

## Making a version bump

Use the [`scripts/createVersionBranch.sh`](scripts/createVersionBranch.sh) script to bump versions:

```sh
./scripts/createVersionBranch.sh <base-branch> <version-branch> <bump-version>
```

The script requires:
- Node / NPM
- GitHub CLI (`gh`)

### Scenarios

**New minor from main**:

```sh
# Assuming latest major is 25, 25.1 is the current minor and we want to bump main to 25.2
./scripts/createVersionBranch.sh main 25.1 25.2.0-alpha0
```

- Creates branch `25.1` from `main`
- Creates PR against `main` to bump version to `25.2.0-alpha0`
- Creates PR against `25.1` to update WTR script to detect changes against `25.1` branch

**New major from main**:

```sh
# Assuming latest major is 25, 25.1 is the current minor and we want to bump main to 26.0
./scripts/createVersionBranch.sh main 25.1 26.0.0-alpha0
```

- Creates branch `25.1` from `main`
- Creates PR against `main` to bump version to `26.0.0-alpha0`
- Creates PR against `25.1` to update WTR script to detect changes against `25.1` branch

**New minor for a previous major**:

```sh
# Assuming 24 is a previous major, its current minor is 24.9 and we want to create 24.10
./scripts/createVersionBranch.sh 24.9 24.10 24.10.0-alpha0
```

- Creates branch `24.10` from `24.9`
- Creates PR against `24.10` to bump version to `24.10.0-alpha0`
- Creates PR against `24.10` to update WTR script to detect changes against `24.10` branch

### Manual steps after running the script

1. Review and merge the created PRs
2. Add the new version branch to CI build parameters:
   - [Release build](https://bender.vaadin.com/admin/editBuildParams.html?id=buildType:VaadinWebComponents_ReleaseVaadinWebComponents)
   - [API docs build](https://bender.vaadin.com/admin/editBuildParams.html?id=buildType:VaadinWebComponents_PublishWebComponentsApiDocs)
3. Update [`check-branches.js`](https://github.com/vaadin/components-team-tasks/blob/master/release-app/check-branches.js) in the release app to include the new version branch

## Releasing

Releases are made with the [Release](.github/workflows/release.yml) GitHub Actions workflow.

### Making a release

1. Open [Actions → Release](https://github.com/vaadin/web-components/actions/workflows/release.yml) and click **Run workflow**
2. In **Use workflow from**, select the branch to release from:
   - `main` for the version in development
   - A version branch, e.g. `25.3`, for a maintenance release. The version must start with the branch name, e.g. `25.3.2`
3. Enter the **Version**, e.g. `25.4.0-alpha1`, `25.4.0-beta3`, `25.4.0-rc1` or `25.4.0`
4. Optionally, check **Dry run** to try the release without pushing or publishing anything
5. When the workflow is done, review the draft release on the [Releases](https://github.com/vaadin/web-components/releases) page and publish it

### What the workflow does

1. Checks that the version is valid and that the `v<version>` tag and the npm packages don't exist yet
2. Updates the version in `define.js` and runs `lerna version`, which creates the `chore(release): <version>` commit and the `v<version>` tag
3. Runs `yarn release` to build the themes, the custom elements manifest, the meta packages, web-types and the React packages
4. Pushes the release commit and the tag as `vaadin-bot`. The branch protection setting that applies the rules to admins is turned off for the push, and turned on again right after it
5. Publishes all public packages to npm with `lerna publish from-git`:
   - With the `next` dist-tag for alpha, beta and rc versions, and `latest` for stable versions
   - With [npm trusted publishing](https://docs.npmjs.com/trusted-publishers), so no npm token is used. Each package is published with provenance
6. Generates release notes with [`scripts/generateReleaseNotes.js`](scripts/generateReleaseNotes.js) and creates a draft GitHub release. Alpha, beta and rc versions are marked as prereleases

A dry run does steps 1–3 and 6, but packs the packages instead of publishing them and doesn't push or create a release. Pull requests that change the workflow or the release scripts run a dry run automatically.

> [!NOTE]
> A stable maintenance release, e.g. `24.9.5` released after `25.0.0`, also gets the `latest` dist-tag. Fix it afterwards as described in [Fixing npm dist-tag](#fixing-npm-dist-tag).

### If publishing fails

The release commit and the tag are pushed before publishing, so running the workflow again for the same version fails. Fix the cause of the failure, then publish the remaining packages from a local clone:

```sh
git checkout v<version>
yarn --frozen-lockfile
yarn release
npx lerna publish from-package --dist-tag <next|latest>
```

`lerna publish from-package` only publishes packages whose version isn't on npm yet. When run locally, it uses your own npm login. Then create the GitHub release manually.

### Adding a new package

npm trusted publishing can only be configured for a package that already exists on npm. When a new package is added:

1. Publish the first version of the package manually
2. On npmjs.com, open the package settings and add a trusted publisher:
   - Publisher: GitHub Actions
   - Organization or user: `vaadin`
   - Repository: `web-components`
   - Workflow filename: `release.yml`
   - Environment: leave empty
3. In the package settings, set **Publishing access** to _Require two-factor authentication and disallow tokens_

Without a trusted publisher, publishing the package fails in the Release workflow.

## Miscellaneous

### Meta packages

`@vaadin/vaadin-core` and `@vaadin/vaadin` ship every component of the repository in a single
package, the free ones and, in the case of `@vaadin/vaadin`, the commercial ones as well. A package
belongs to `@vaadin/vaadin-core` when it is licensed under Apache-2.0 and to `@vaadin/vaadin` when
it is not.

Their dependencies and the imports of their entry point are generated from the workspace and its
custom elements manifests, so a new component lands in them by running:

```sh
yarn release:cem
yarn release:meta
```

`yarn release` regenerates them before publishing, so a published package always matches the
repository, and `yarn release:meta --check` reports whether the committed files do as well.

The packages that a meta package ships but this repository does not build, e.g. `@vaadin/router`,
stay in its `package.json` with a version of their own, which is where to bump them.

### API report

The `CEM API` workflows post a comment on every pull request against `main`. It lists the changes
to the public API that `custom-elements.json` and `web-types.json` describe. To see the report for
the working tree before pushing, compare it with a base ref:

```sh
yarn workspace @vaadin/manifest-tools compare --base main
```

The tooling lives in the private `manifest/` workspace, and `yarn test:manifest` runs its tests.

### Generating icons

Re-generate SVG icon sets and icon fonts from individual SVG files for the packages that have them (e.g. `vaadin-icons`):

```sh
npm i -g @web-padawan/wc-icons-tool
```

Run from the repo root:

```sh
wc-icons-tool
```

To update icon generation script, contribute to [wc-icons-tool](https://github.com/web-padawan/wc-icons-tool) repository.
It has been [moved](https://github.com/vaadin/web-components/pull/10797) from the monorepo to reduce Gulp and related dev dependencies.

### Using a local clone of the repo

When using a Vaadin app, you can modify the frontend build tool config to resolve the web components modules from your local clone, instead of the versions downloaded from npm registry.

<details>
<summary>Using webpack</summary>

Modify the `webpack.config.js` in the root folder as follows:

```js
module.exports = merge(
  {
    resolve: {
      modules: ['/path/to/web-components/node_modules', 'node_modules'],
    },
  },
  flowDefaults,
);
```

</details>

<details>
<summary>Using Vite</summary>

Modify the `vite.config.ts` in the root folder as follows:

```ts
import path from 'path';
import { PluginOption, UserConfigFn } from 'vite';
import { overrideVaadinConfig } from './vite.generated';

function useLocalWebComponents(webComponentsNodeModulesPath: string): PluginOption {
  return {
    name: 'use-local-web-components',
    enforce: 'pre',
    config(config) {
      config.server = config.server ?? {};
      config.server.fs = config.server.fs ?? {};
      config.server.fs.allow = config.server.fs.allow ?? [];
      config.server.fs.allow.push(webComponentsNodeModulesPath);
      config.server.watch = config.server.watch ?? {};
      config.server.watch.ignored = [`!${webComponentsNodeModulesPath}/**`];
    },
    resolveId(id) {
      if (/^(@polymer|@vaadin)/.test(id)) {
        return this.resolve(path.join(webComponentsNodeModulesPath, id));
      }
    },
  };
}

const customConfig: UserConfigFn = (env) => ({
  // Disable the Vite dependencies pre-bundling
  optimizeDeps: {
    disabled: true,
  },
  plugins: [useLocalWebComponents('/path/to/web-components/node_modules')],
});

export default overrideVaadinConfig(customConfig);
```

</details>

> **Note**
> Make sure that the path you provide is an absolute one and that it points to the `node_modules` directory in the web components monorepo.

Then run the following command in the web components monorepo:

```
yarn
```

This will symlink the individual component packages into the `node_modules` folder.

After that you can start / restart your application and it should use the source code from the monorepo.

### Fixing npm dist-tag

When maintaining two stable majors (e.g. 22.0.x and 23.0.x), it is important to maintain `latest` npm tag.
For example, we release 22.0.7 after 23.0.1 but we still want to keep `latest` pointing to 23.0.1.

Use the following script on `main` branch to run `npm dist-tag` for all packages:

```sh
./scripts/fixDistTag.sh
```

### Testing Tab on WebKit

When running tests in Playwright WebKit on Mac OS, some tests using `sendKeys({ press: 'Tab' })` might fail for components using native `<button>` elements internally e.g. `<vaadin-upload>`. To fix this, [activate "Keyboard navigation"](https://www.a11y-collective.com/blog/how-to-activate-keyboard-navigation-on-macos/) toggle in "System Preferences > Keyboard".
