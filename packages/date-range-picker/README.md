# @vaadin/date-range-picker

An input field that allows to enter a date range by typing or by picking the dates from a calendar.

> ⚠️&nbsp; Date Range Picker is experimental. Its API may change in minor versions. To use it, enable the `dateRangePickerComponent` feature flag.

[![npm version](https://badgen.net/npm/v/@vaadin/date-range-picker)](https://www.npmjs.com/package/@vaadin/date-range-picker)

```html
<vaadin-date-range-picker></vaadin-date-range-picker>
```

## Installation

Install the component:

```sh
npm i @vaadin/date-range-picker
```

Enable the feature flag before you import the component:

```js
window.Vaadin ??= {};
window.Vaadin.featureFlags ??= {};
window.Vaadin.featureFlags.dateRangePickerComponent = true;
```

Once installed, import the component in your application:

```js
import '@vaadin/date-range-picker';
```

## Contributing

Read the [contributing guide](https://vaadin.com/docs/latest/contributing) to learn about our development process, how to propose bugfixes and improvements, and how to test your changes to Vaadin components.

## License

Apache License 2.0
