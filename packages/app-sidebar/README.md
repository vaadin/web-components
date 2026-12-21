# @vaadin/app-sidebar

A web component for an application sidebar, with a header, a scrollable navigation area and a footer.

> ⚠️&nbsp; App Sidebar is experimental. Its API may change in minor versions. To use it, enable the `appSidebarComponent` feature flag.

[![npm version](https://badgen.net/npm/v/@vaadin/app-sidebar)](https://www.npmjs.com/package/@vaadin/app-sidebar)

```html
<vaadin-app-sidebar header-title="My App">
  <img slot="logo" src="logo.svg" alt="" />

  <vaadin-side-nav>
    <vaadin-side-nav-item path="/">Home</vaadin-side-nav-item>
  </vaadin-side-nav>

  <vaadin-side-nav slot="footer">
    <vaadin-side-nav-item path="/support">Support</vaadin-side-nav-item>
  </vaadin-side-nav>
</vaadin-app-sidebar>
```

## Installation

Install the component:

```sh
npm i @vaadin/app-sidebar
```

Enable the feature flag before you import the component:

```js
window.Vaadin ??= {};
window.Vaadin.featureFlags ??= {};
window.Vaadin.featureFlags.appSidebarComponent = true;
```

Once installed, import the component in your application:

```js
import '@vaadin/app-sidebar';
```

## Contributing

Read the [contributing guide](https://vaadin.com/docs/latest/contributing) to learn about our development process, how to propose bugfixes and improvements, and how to test your changes to Vaadin components.

## License

Apache License 2.0
