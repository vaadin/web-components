# @vaadin/grid-column-configurator

A web component that lets the user show and hide the columns of a [`<vaadin-grid>`](https://www.npmjs.com/package/@vaadin/grid).

> ⚠️&nbsp; Grid Column Configurator is experimental. Its API may change in minor versions. To use it, enable the `gridColumnConfiguratorComponent` feature flag.

[![npm version](https://badgen.net/npm/v/@vaadin/grid-column-configurator)](https://www.npmjs.com/package/@vaadin/grid-column-configurator)

```html
<vaadin-grid id="grid">
  <vaadin-grid-column path="firstName"></vaadin-grid-column>
  <vaadin-grid-column path="lastName"></vaadin-grid-column>
</vaadin-grid>

<vaadin-grid-column-configurator for="grid"></vaadin-grid-column-configurator>
```

## Installation

Install the component:

```sh
npm i @vaadin/grid-column-configurator
```

Enable the feature flag before you import the component:

```js
window.Vaadin ??= {};
window.Vaadin.featureFlags ??= {};
window.Vaadin.featureFlags.gridColumnConfiguratorComponent = true;
```

Once installed, import the component in your application:

```js
import '@vaadin/grid-column-configurator';
```

## Contributing

Read the [contributing guide](https://vaadin.com/docs/latest/contributing) to learn about our development process, how to propose bugfixes and improvements, and how to test your changes to Vaadin components.

## License

Apache License 2.0
