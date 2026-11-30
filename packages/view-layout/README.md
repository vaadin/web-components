# @vaadin/view-layout

A web component that provides a structured layout for a view, with a header (prefix, title, suffix), scrollable content, and a footer.

> [!WARNING]
> This component is experimental. It is only registered when the `viewLayoutComponent` feature flag is enabled:
>
> ```js
> window.Vaadin ||= {};
> window.Vaadin.featureFlags ||= {};
> window.Vaadin.featureFlags.viewLayoutComponent = true;
> ```

[Documentation + Live Demo ↗](https://vaadin.com/docs/latest/components)

## Installation

Install the component:

```sh
npm i @vaadin/view-layout
```

Once installed, import the component in your application:

```js
import '@vaadin/view-layout';
```

## Title typography

A title generated from `header-title` automatically uses the `view-title` theme variant. To apply the same typography
to a custom title, add the token to the slotted element, for example `<h2 slot="title" theme="view-title">Bookings</h2>`.
Custom titles without the token keep their own typography and margins. The variant uses semibold text and
`--vaadin-text-color`. Its font size inherits in base and uses size L in Aura and Lumo.

## Scrolling and sticky regions

`vaadin-view-layout` extends `vaadin-scroller`. Set `scrollTop`, call `scrollTo()`, or listen for `scroll` on
the layout itself. The header sticks to the top and the footer to the bottom as content passes underneath.
Both use a translucent background and a 12px backdrop blur. Set `--vaadin-view-layout-header-background`
or `--vaadin-view-layout-footer-background` to change the tint, and use `::part(header)` or `::part(footer)`
to adjust `backdrop-filter`.

## Scroll-driven title

By default, the title stays fully visible while the header background fades in over the first 48px of scrolling. The footer background
fades out over the last 48px. Shorter scroll ranges use the available distance.

To fade the title and background together, mark one direct child in the default slot with `class="view-title-trigger"`.
The fade starts when the marker reaches the bottom edge of the sticky header and finishes when its trailing
edge passes underneath. This uses CSS anchor positioning to account for the actual header height. Browsers
without the required anchor support use the pixel range. Browsers without scroll timelines keep the title
visible and use overflow state to switch the header and footer backgrounds.

```html
<vaadin-view-layout header-title="Garden suite">
  <h2 class="view-title-trigger">Garden suite</h2>
  <p>A quiet room overlooking the courtyard.</p>
</vaadin-view-layout>
```

## Content spacing

Set `--vaadin-view-layout-padding-inline` to adjust the content gutter. A leading title aligns with this gutter.
When a header prefix is present, the title follows the prefix. The header and footer use
`--vaadin-view-layout-padding-block` on all four sides. This property also sets the vertical content padding.

Content uses the available width by default. Set `--vaadin-view-layout-content-max-width` to center a narrower
content column. The header and footer span the view by default. Add `constrain-header`, `constrain-footer`,
or both to the view layout's `theme` attribute to align their contents with the same width limit.

Add `edge-to-edge` to any direct child in the default slot to span the scrollable area.
An edge-to-edge grid has flush sides and retains its top and bottom borders. Its outer cells use the content gutter as padding.

```html
<vaadin-view-layout header-title="Bookings" theme="constrain-header constrain-footer" style="--vaadin-view-layout-content-max-width: 60rem">
  <p>Today's arrivals</p>
  <vaadin-grid edge-to-edge></vaadin-grid>
  <img edge-to-edge src="courtyard.jpg" alt="Hotel courtyard" />
  <vaadin-button slot="footer">Add booking</vaadin-button>
</vaadin-view-layout>
```

## Notes

- The auto-generated title (via the `headerTitle` property) uses `<div role="heading" aria-level="N">`,
  following the established Vaadin accessibility house style. Rendering a literal `<hN>` element is a
  follow-up.

## Contributing

Read the [contributing guide](https://vaadin.com/docs/latest/contributing) to learn about our development process, how to propose bugfixes and improvements, and how to test your changes to Vaadin components.

## License

Apache License 2.0
