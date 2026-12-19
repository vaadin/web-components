# @vaadin/view-layout

A scrollable layout for a view, with a sticky header and footer. View Layout aligns the left and right edges of the header, the content and the footer.

> [!WARNING]
> This component is experimental and its API may change. Enable it with the feature flag:
>
> ```js
> window.Vaadin.featureFlags.viewLayoutComponent = true;
> ```

```html
<vaadin-view-layout>
  <vaadin-button slot="header" theme="tertiary icon" aria-label="Back">
    <vaadin-icon icon="vaadin:arrow-left"></vaadin-icon>
  </vaadin-button>
  <h2 slot="header">Booking details</h2>
  <vaadin-button slot="header-end">Edit</vaadin-button>

  <vaadin-text-field label="Guest name"></vaadin-text-field>
  <vaadin-text-area label="Notes"></vaadin-text-area>

  <vaadin-button slot="footer-end">Cancel</vaadin-button>
  <vaadin-button slot="footer-end" theme="primary">Save</vaadin-button>
</vaadin-view-layout>
```

## Installation

Install the component:

```sh
npm i @vaadin/view-layout
```

Once installed, import the components in your application:

```js
import '@vaadin/view-layout';
import '@vaadin/view-layout/vaadin-header-layout.js';
```

## Layout

View Layout extends [Scroller](https://www.npmjs.com/package/@vaadin/scroller). The layout itself scrolls, and the header and the footer stay in place on top of the content.

The layout fills the height of its parent. When the content is shorter than the layout, the footer stays at the bottom.

### Content column

The content is centered in a column. Set `--vaadin-view-layout-content-max-width` to limit its width. The layout adds a gutter on both sides of the column, and the gutters are not part of the maximum width.

```css
vaadin-view-layout {
  --vaadin-view-layout-content-max-width: 60rem;
}
```

A Header Layout in the content starts a section, so it gets the content gap as extra space above it. The first content element, and a Header Layout after an `<hr>` or after a full-width span, don't get the extra space.

### Wider content

A direct content element can span wider than the content column with the `data-view-layout-span` attribute:

| Value      | Span                                                                                   | Inline borders and rounded corners |
| ---------- | -------------------------------------------------------------------------------------- | ---------------------------------- |
| (no value) | The full layout width                                                                  | Removed                            |
| `auto`     | The content column, or the full layout width when there's no space outside the gutters | Removed at the full layout width   |
| `content`  | The content column, both columns in the two-column variant                             | Kept                               |

A full-width span as the first content element, such as a hero image, also sits flush under the header. As the last content element, it sits flush above the footer.

An auto span is for a bordered element, such as a grid or a card, that sits in the content column on a wide layout and fills the width on a narrow one. It spans the full layout width when the layout is no wider than the maximum content width and the gutters.

Some components adjust to a span:

- `<vaadin-grid>` uses the gutter width as the outer padding of its first and last column, so the cell content aligns with the content column when the grid reaches the layout edges.
- Horizontal `<vaadin-tabs>` align the first tab with the content column. An auto span stretches the tab strip to the content column, and its padding extends into the gutter. Without the attribute, horizontal tabs keep the width of their tabs instead of stretching to the content column, and the tab strip padding extends into the gutter, so the first tab aligns with the content column.

```html
<vaadin-view-layout>
  <h2 slot="header">Booking details</h2>
  <img data-view-layout-span src="room.jpg" alt="" />
  <vaadin-card data-view-layout-span="auto">…</vaadin-card>
</vaadin-view-layout>
```

Content elements can use two read-only properties, for example to align their own content with the content column:

| Custom CSS property                  | Description                                             |
| ------------------------------------ | ------------------------------------------------------- |
| `--vaadin-view-layout-content-inset` | The distance from the layout edge to the content column |
| `--vaadin-view-layout-gutter`        | The width of the gutter                                 |

```css
.banner {
  padding-inline: var(--vaadin-view-layout-content-inset);
}
```

### Two columns

With `theme="two-column"`, the content column splits into a start column and an end column, for example for a settings form with the section headers beside their fields. Header Layouts go to the start column, and the other content elements to the end column. A section header and the element after it share a row, and the next elements go below. Elements with `data-view-layout-span="content"`, such as the page header, and `<hr>` elements span both columns.

```html
<vaadin-view-layout theme="two-column">
  <vaadin-header-layout data-view-layout-span="content">
    <h1 slot="title">Hotel profile</h1>
    <vaadin-button slot="suffix" theme="primary">Save</vaadin-button>
  </vaadin-header-layout>
  <hr />
  <vaadin-header-layout>
    <h2 slot="title" theme="xsmall">Public profile</h2>
    <span slot="subtitle">Shown on the booking site.</span>
  </vaadin-header-layout>
  <vaadin-text-field aria-label="Hotel name"></vaadin-text-field>
  <vaadin-text-field aria-label="Website"></vaadin-text-field>
  <hr />
  …
</vaadin-view-layout>
```

When the end column would be narrower than the start column, the layout falls back to a single column, with the section headers above their content. The other spans work as without the variant.

| Custom CSS property                       | Description                                    | Default                          |
| ----------------------------------------- | ---------------------------------------------- | -------------------------------- |
| `--vaadin-view-layout-start-column-width` | The width of the start column                  | `16rem`                          |
| `--vaadin-view-layout-column-gap`         | The space between the start and the end column | `calc(var(--vaadin-gap-xl) * 2)` |

In the `header` or the `footer` slot, an element with `data-view-layout-span="content"` takes a row of its own, aligned with the content column.

### Filling the height

When the only content element has the `data-view-layout-fill` attribute, it fills the height between the header and the footer, and the layout itself doesn't scroll. Use it for an element that scrolls its own content, such as a grid. Place other elements, such as a search field, in the header or the footer:

```html
<vaadin-view-layout>
  <h2 slot="header">Bookings</h2>
  <vaadin-text-field slot="header-end" placeholder="Search"></vaadin-text-field>
  <vaadin-grid data-view-layout-fill>…</vaadin-grid>
</vaadin-view-layout>
```

The layout sets the height of the fill element. When the layout is too short, the `min-height` of the fill element applies, and the layout scrolls.

### Header and footer

The header and the footer have two slots each:

| Slot                       | Placement                                         |
| -------------------------- | ------------------------------------------------- |
| `header`, `footer`         | At the start, such as a back button and a heading |
| `header-end`, `footer-end` | At the end, such as actions                       |

The header and the footer span the layout width, and the gutter separates their content from the layout edges. When the layout is too narrow for all the content, the end slot and each element in the start slots share the space equally, and their content truncates. The elements don't grow wider than their content, except Header Layout, which fills the space. The header and footer content never wraps to a new line.

With `theme="aligned-bars"`, the header and footer content aligns with the content column instead, so it follows `--vaadin-view-layout-content-max-width`.

```html
<vaadin-view-layout theme="aligned-bars" style="--vaadin-view-layout-content-max-width: 60rem">
  <h2 slot="header">Booking details</h2>
  <vaadin-button slot="header-end">Edit</vaadin-button>
  …
</vaadin-view-layout>
```

An element with the `data-view-layout-span` attribute in the `header` or the `footer` slot takes a row of its own, and spans the layout width. With `data-view-layout-span="auto"`, it's aligned with the content column, or spans the layout width like a content element. It goes above the other header or footer elements, or below them when it comes after any of them in the DOM. A full-width span in the first or the last row sits flush against the edge of the header or the footer.

```html
<vaadin-view-layout>
  <vaadin-header-layout slot="header">
    <h1 slot="title">Bookings</h1>
  </vaadin-header-layout>
  <vaadin-tabs slot="header" data-view-layout-span>…</vaadin-tabs>
  …
</vaadin-view-layout>
```

A header or a footer without content is hidden.

When content scrolls under the header or the footer, it gets a semi-transparent background, a backdrop blur and a border. The change follows the scroll position over the first and the last 48 pixels of scrolling. A reveal trigger, described below, can time the header change instead. Without support for scroll-driven animations, and with reduced motion, the change is instant. With a [fill element](#filling-the-height), the header and the footer always have this style.

Elements in the layout can follow the same change with two read-only properties, which go from 0 to 1:

| Custom CSS property                    | Description                      |
| -------------------------------------- | -------------------------------- |
| `--vaadin-view-layout-header-progress` | Content scrolls under the header |
| `--vaadin-view-layout-footer-progress` | Content scrolls under the footer |

```css
.logo[slot='header'] {
  scale: calc(1 - 0.2 * var(--vaadin-view-layout-header-progress));
}
```

Add the `view-layout-title` class to the title of the view in the header to give it the title text styles of the layout. Use it for a consistent view title across the views of an application:

```html
<vaadin-view-layout>
  <h1 slot="header" class="view-layout-title">Bookings</h1>
  …
</vaadin-view-layout>
```

Add the `view-layout-header-reveal` class to a header element to show it only when content scrolls under the header, for example a compact title for a large heading in the content. The element fades in with the header background, and it's hidden before that, so it can't be focused or clicked. Without support for scroll-driven animations, it's always visible.

```html
<vaadin-view-layout>
  <h2 slot="header" class="view-layout-title view-layout-header-reveal">Sea view room</h2>
  <h1>Sea view room</h1>
  …
</vaadin-view-layout>
```

To time the header change to that heading, add the `view-layout-header-reveal-trigger` class to it. The header background, the border and the elements with the `view-layout-header-reveal` class then start to change when the heading reaches the bottom of the header, and finish when it's fully under the header, instead of following the first 48 pixels of scrolling. The compact title appears as the large one goes out of sight. The trigger can be a content element or an element inside one, such as the title of a Header Layout. Use one trigger per layout, and don't place it inside another scrolling element. Without support for scroll-driven view timelines, and with reduced motion, the change happens when the layout scrolls.

```html
<vaadin-view-layout>
  <h2 slot="header" class="view-layout-title view-layout-header-reveal">Sea view room</h2>
  <vaadin-header-layout>
    <h1 slot="title" class="view-layout-header-reveal-trigger">Sea view room</h1>
  </vaadin-header-layout>
  …
</vaadin-view-layout>
```

Elements in the header and the footer that get keyboard focus, and elements scrolled into view with `scrollIntoView()`, stay clear of the sticky header and footer.

With `theme="static-bars"`, the header and the footer scroll with the content instead of staying in place. Content never scrolls under them, so they don't change style, the progress properties stay at 0, and elements with the `view-layout-header-reveal` class stay hidden. When the content is shorter than the layout, the footer still stays at the bottom.

```html
<vaadin-view-layout theme="static-bars">
  <h1 slot="header" class="view-layout-title">Hotel profile</h1>
  …
  <vaadin-button slot="footer-end" theme="primary">Save</vaadin-button>
</vaadin-view-layout>
```

### Drawer toggle

Inside `<vaadin-app-layout>` without a navbar, place a `<vaadin-drawer-toggle>` at the start of the `header` slot, or in a Header Layout, for example as its prefix or before its breadcrumbs. Views that start with a back button usually don't need one.

With `theme="overlay-only"`, the toggle is visible only when the drawer is an overlay, without any code of your own:

```html
<vaadin-app-layout>
  <vaadin-side-nav slot="drawer">…</vaadin-side-nav>
  <vaadin-view-layout>
    <vaadin-drawer-toggle slot="header" theme="overlay-only" aria-label="Menu"></vaadin-drawer-toggle>
    <h2 slot="header">Guests</h2>
    …
  </vaadin-view-layout>
</vaadin-app-layout>
```

The hidden toggle takes no space. A header or a footer that has only such toggles is hidden with them, and so is a Header Layout prefix, so that it leaves no gap before the title. The toggle follows the `--vaadin-app-layout-drawer-overlay` property of the App Layout, which it inherits, also inside shadow roots. Without support for container style queries, the toggle is always visible.

### Entry animation

Set `--vaadin-view-layout-enter-duration` to make the content elements fade and slide in when the layout appears. Each element starts a little later than the previous one, in browsers that support `sibling-index()`. Elements inside the content elements can join the animation with the `view-layout-enter` class. The header and the footer don't animate.

```html
<vaadin-view-layout style="--vaadin-view-layout-enter-duration: 400ms">
  <h1>Bookings</h1>
  <div>
    <vaadin-text-field class="view-layout-enter" label="Guest"></vaadin-text-field>
    <vaadin-text-field class="view-layout-enter" label="Room"></vaadin-text-field>
  </div>
</vaadin-view-layout>
```

| Custom CSS property                    | Description                                                   | Default     |
| -------------------------------------- | ------------------------------------------------------------- | ----------- |
| `--vaadin-view-layout-enter-duration`  | The duration of the animation. It runs only when this is set. | None        |
| `--vaadin-view-layout-enter-stagger`   | The delay between sibling elements                            | `50ms`      |
| `--vaadin-view-layout-enter-translate` | The `translate` value that the elements slide in from         | `0 -0.5rem` |

The delay counts all the elements in the layout, so header and footer elements before the content delay the first content element. The animation replaces the own animation of the element. It runs once, when the element appears, and not at all with reduced motion.

## Styling

| Custom CSS property                      | Description                                                                                                    | Default                                                                                |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `--vaadin-view-layout-background`        | The background of the layout. The header and the footer use it at 80% opacity when content scrolls under them. | `var(--vaadin-background-color)`                                                       |
| `--vaadin-view-layout-bar-padding-block` | The vertical padding of the header and the footer                                                              | `var(--vaadin-padding-m)`                                                              |
| `--vaadin-view-layout-content-max-width` | The maximum width of the content column, excluding the gutters. Must be a length.                              | No limit                                                                               |
| `--vaadin-view-layout-gap`               | The space between the content elements, and the extra space above a section header                             | `var(--vaadin-gap-l)`                                                                  |
| `--vaadin-view-layout-padding-block`     | The vertical padding of the content. Falls back to `--vaadin-scroller-padding-block`.                          | `var(--vaadin-padding-xl)`                                                             |
| `--vaadin-view-layout-padding-inline`    | The width of the gutter on both sides of the content column. Falls back to `--vaadin-scroller-padding-inline`. | 3% of the viewport width, from `var(--vaadin-padding-m)` to `var(--vaadin-padding-xl)` |
| `--vaadin-view-layout-title-color`       | The text color of the `view-layout-title` element                                                              | `var(--vaadin-text-color)`                                                             |
| `--vaadin-view-layout-title-font-size`   | The font size of the `view-layout-title` element                                                               | `1.25rem`                                                                              |
| `--vaadin-view-layout-title-font-weight` | The font weight of the `view-layout-title` element                                                             | `600`                                                                                  |
| `--vaadin-view-layout-title-line-height` | The line height of the `view-layout-title` element                                                             | `1.25`                                                                                 |

The `header`, `content` and `footer` shadow parts are available for styling.

The `has-header`, `has-header-end`, `has-footer` and `has-footer-end` attributes are set on the layout when the corresponding slot has content.

## Header Layout

The package also includes Header Layout, which lays out the header of a view or a section: a title and a subtitle, with elements before and after them, and content above them. It's experimental too, and uses the same feature flag.

```html
<vaadin-header-layout>
  <vaadin-avatar slot="prefix" name="Ada Lovelace"></vaadin-avatar>
  <h1 slot="title">Ada Lovelace</h1>
  <span slot="subtitle">Guest since 2024</span>
  <vaadin-button slot="suffix">Edit</vaadin-button>
</vaadin-header-layout>
```

| Slot       | Placement                                                       |
| ---------- | --------------------------------------------------------------- |
| `overline` | Above everything else, full width, such as breadcrumbs          |
| `prefix`   | Before the title and the subtitle, such as an avatar or an icon |
| `title`    | The title heading, and elements next to it, such as a badge     |
| `subtitle` | Below the title, text and elements such as an avatar            |
| `suffix`   | After the title and the subtitle, such as actions               |

```html
<vaadin-header-layout>
  <vaadin-breadcrumbs slot="overline">
    <vaadin-breadcrumbs-item path="/rooms">Rooms</vaadin-breadcrumbs-item>
    <vaadin-breadcrumbs-item path="/rooms/floor-2">Floor 2</vaadin-breadcrumbs-item>
  </vaadin-breadcrumbs>
  <h1 slot="title">Sea view room</h1>
  <vaadin-button slot="suffix">Book</vaadin-button>
</vaadin-header-layout>
```

The title and the subtitle get the text styles of the layout. Headings and paragraphs in them lose their margins. The suffix moves below the title and the subtitle when the layout doesn't have room for the prefix, the suffix and the minimum width of the title (12rem by default).

The layout has no default slot. Place other content, such as details of the item, after the layout.

The title and the subtitle can have several elements, which line up in a row and wrap when the row is too narrow, for example a badge after the title or an avatar before the subtitle. A heading (`h1`–`h6`) in the title slot gets the title text styles, and the other elements, such as a badge, keep their own styles. The subtitle text styles are inherited, so text elements such as a `<span>` get them, and components such as an avatar keep their own styles. The gap replaces the space between the elements, so place separators such as "·" inside an element.

```html
<vaadin-header-layout>
  <h1 slot="title">Add the Delivery tab</h1>
  <vaadin-badge slot="title" theme="success">Open</vaadin-badge>
  <vaadin-avatar slot="subtitle" name="Ada Lovelace" style="--vaadin-avatar-size: 1.5rem"></vaadin-avatar>
  <span slot="subtitle">Ada Lovelace · rideshare#101</span>
</vaadin-header-layout>
```

### Title size

The heading level of the title doesn't affect its size, so you can choose the level based on the structure of the page. Set a theme variant on the title to change its size. The variant doesn't affect the other slots, such as the buttons in the suffix.

| Theme variant | Use                                       |
| ------------- | ----------------------------------------- |
| `xsmall`      | Subsection headers, such as in a form     |
| `small`       | Section headers                           |
| (none)        | Page headers                              |
| `large`       | Prominent page headers, such as a profile |

```html
<vaadin-header-layout>
  <h2 slot="title" theme="small">Upcoming stays</h2>
  <vaadin-button slot="suffix">Add booking</vaadin-button>
</vaadin-header-layout>
```

### Styling Header Layout

| Custom CSS property                           | Description                                                                        |
| --------------------------------------------- | ---------------------------------------------------------------------------------- |
| `--vaadin-header-layout-gap`                  | The space between the prefix, the title and the suffix                             |
| `--vaadin-header-layout-subtitle-color`       | The text color of the subtitle                                                     |
| `--vaadin-header-layout-subtitle-font-size`   | The font size of the subtitle                                                      |
| `--vaadin-header-layout-subtitle-font-weight` | The font weight of the subtitle                                                    |
| `--vaadin-header-layout-subtitle-line-height` | The line height of the subtitle                                                    |
| `--vaadin-header-layout-title-color`          | The text color of the title                                                        |
| `--vaadin-header-layout-title-font-size`      | The font size of the title                                                         |
| `--vaadin-header-layout-title-font-weight`    | The font weight of the title                                                       |
| `--vaadin-header-layout-title-line-height`    | The line height of the title                                                       |
| `--vaadin-header-layout-title-min-width`      | The minimum width of the title and the subtitle before the suffix moves below them |

The `has-overline`, `has-prefix`, `has-subtitle` and `has-suffix` attributes are set on the layout when the corresponding slot has content.

## Contributing

Read the [contributing guide](https://vaadin.com/docs/latest/contributing) to learn about our development process, how to propose bugfixes and improvements, and how to test your changes to Vaadin components.

## License

Apache License 2.0

Vaadin collects usage statistics at development time to improve this product.
For details and to opt-out, see https://github.com/vaadin/vaadin-usage-statistics.
