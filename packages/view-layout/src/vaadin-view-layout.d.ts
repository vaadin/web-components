/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import { Scroller } from '@vaadin/scroller/src/vaadin-scroller.js';

/**
 * `<vaadin-view-layout>` is a scrollable layout for a view, with a sticky header and footer.
 * It aligns the left and right edges of the header, the content and the footer.
 *
 * ```html
 * <vaadin-view-layout>
 *   <vaadin-button slot="header" theme="tertiary icon" aria-label="Back">
 *     <vaadin-icon icon="vaadin:arrow-left"></vaadin-icon>
 *   </vaadin-button>
 *   <h2 slot="header">Booking details</h2>
 *   <vaadin-button slot="header-end">Edit</vaadin-button>
 *
 *   <p>Content</p>
 *
 *   <vaadin-button slot="footer-end" theme="primary">Save</vaadin-button>
 * </vaadin-view-layout>
 * ```
 *
 * The content is centered in a column with an optional maximum width, and the layout
 * adds a gutter on both sides of it. The header and the footer have two slots each:
 * `header` and `footer` at the start, and `header-end` and `footer-end` at the end.
 * The header and the footer span the layout width, and the gutter separates their content
 * from the layout edges. With `theme="aligned-bars"`, their content aligns with the
 * content column instead. The header and footer content stays on one line. When the
 * layout is too narrow, the end slot and each element in the start slots share the space
 * equally, and their content truncates. The elements don't grow wider than their content,
 * except Header Layout, which fills the space.
 *
 * An element with the `data-view-layout-span` attribute in the `header` or the `footer`
 * slot takes a row of its own and spans the layout width. With
 * `data-view-layout-span="auto"`, it's aligned with the content column, or spans the
 * layout width like a content element. It goes above the other header or footer
 * elements, or below them when it comes after any of them in the DOM. Use it for tabs
 * in the header, for example. A full-width span in the first or the last row sits flush
 * against the edge of the header or the footer.
 *
 * A direct content element can span wider than the content column with the
 * `data-view-layout-span` attribute:
 *
 * - `data-view-layout-span` without a value spans the full layout width. The element loses its
 *   inline borders and rounded corners, so it sits flush against the layout edges.
 *   As the first content element, it also sits flush under the header, and as the last
 *   content element, flush above the footer.
 * - `data-view-layout-span="auto"` spans the content column while the layout has space
 *   outside the gutters, and the full layout width when it doesn't, that is, when the
 *   layout is no wider than the maximum content width and the gutters. At the full width,
 *   it loses its inline borders and rounded corners. Use it for a bordered element, such
 *   as a grid or a card, that fills the width on a narrow layout.
 * - `data-view-layout-span="content"` spans the content column. It's for the two-column
 *   variant, where it spans both columns. In the `header` or the `footer` slot, it takes
 *   a row of its own, aligned with the content column.
 *
 * A spanning `<vaadin-grid>` uses the gutter width as the outer padding of its first
 * and last column, so the cell content aligns with the content column when the grid
 * reaches the layout edges. Spanning horizontal `<vaadin-tabs>` align the first tab with
 * the content column. An auto span stretches the tab strip to the content column, and its
 * padding extends into the gutter. Horizontal `<vaadin-tabs>` that don't span keep the
 * width of their tabs, and their padding extends into the gutter.
 *
 * A `<vaadin-header-layout>` in the content starts a section, so it gets the content gap
 * as extra space above it. The first content element, and a Header Layout after an `<hr>`
 * or after a full-width span, don't get the extra space.
 *
 * With `theme="two-column"`, the content column splits into a start column and an end
 * column, for example for a settings form with the section headers beside their fields.
 * Header Layouts go to the start column, and the other content elements to the end column.
 * A section header and the element after it share a row, and the next elements go below.
 * Elements with `data-view-layout-span="content"`, such as the page header, and `<hr>`
 * elements span both columns. When the end column would be narrower than the start
 * column, the layout falls back to a single column.
 *
 * When the only content element has the `data-view-layout-fill` attribute, it fills the
 * height between the header and the footer, and the layout itself doesn't scroll. Use it
 * for an element that scrolls its own content, such as `<vaadin-grid>`. The layout sets
 * its height. When the layout is too short, its `min-height` applies.
 *
 * The header and the footer stay in place when the content scrolls. With
 * `theme="static-bars"`, they scroll with the content instead. A header or footer
 * that has no content is hidden, and so is one that has only drawer toggles with
 * `theme="overlay-only"` while they are hidden. When the content is shorter than the
 * layout, the footer stays at the bottom of the layout.
 *
 * When content scrolls under the header or the footer, it gets a semi-transparent
 * background, a backdrop blur and a border. The change follows the scroll position
 * over the first and the last 48 pixels of scrolling. Without support for scroll-driven
 * animations, and with reduced motion, the change is instant. With `theme="static-bars"`,
 * content never scrolls under them.
 *
 * Add the `view-layout-title` class to the title of the view in the header, such as a
 * heading, to give it the title text styles of the layout. The class works on any
 * direct child of the layout.
 *
 * Add the `view-layout-header-reveal` class to a header element to show it only when
 * content scrolls under the header, for example a compact title for a large heading
 * in the content. The element fades in with the header background, and it's hidden
 * before that. Without support for scroll-driven animations, it's always visible.
 *
 * Add the `view-layout-header-reveal-trigger` class to that large heading, or another
 * element in the content, to time the header change to it. The change then starts when
 * the element reaches the bottom of the header, and ends when it's fully under the
 * header, instead of following the first 48 pixels of scrolling. Use one trigger, and
 * don't place it inside another scrolling element. Without support for scroll-driven
 * view timelines, and with reduced motion, the change happens when the layout scrolls.
 *
 * Set `--vaadin-view-layout-enter-duration` to make the content elements fade and slide
 * in when the layout appears. Elements inside them can join the animation with the
 * `view-layout-enter` class. The animation replaces the own animation of the element,
 * and it doesn't run with reduced motion.
 *
 * The component is experimental and its API may change. To use it, enable
 * the following feature flag:
 *
 * ```js
 * window.Vaadin.featureFlags.viewLayoutComponent = true;
 * ```
 *
 * ### Styling
 *
 * The following shadow DOM parts are available for styling:
 *
 * Part name | Description
 * ----------|-------------
 * `header`  | The container for the header slots
 * `content` | The container for the content
 * `footer`  | The container for the footer slots
 *
 * The following state attributes are available for styling:
 *
 * Attribute        | Description
 * -----------------|-------------
 * `focus-ring`     | Set when the element is focused using the keyboard.
 * `focused`        | Set when the element is focused.
 * `has-header`     | Set when the `header` slot has content.
 * `has-header-end` | Set when the `header-end` slot has content.
 * `has-footer`     | Set when the `footer` slot has content.
 * `has-footer-end` | Set when the `footer-end` slot has content.
 * `overflow`       | Set to `top`, `bottom`, `start`, `end`, all of them, or none.
 *
 * The following custom CSS properties are available for styling:
 *
 * Custom CSS property                        | Description
 * :------------------------------------------|:-------------
 * `--vaadin-view-layout-background`          | The background of the layout. The header and the footer use it at 80% opacity when content scrolls under them.
 * `--vaadin-view-layout-bar-padding-block`   | The vertical padding of the header and the footer
 * `--vaadin-view-layout-column-gap`          | The space between the start and the end column of the two-column variant
 * `--vaadin-view-layout-content-max-width`   | The maximum width of the content column, excluding the gutters. Must be a length.
 * `--vaadin-view-layout-enter-duration`      | The duration of the entry animation of the content elements. The animation runs only when this is set.
 * `--vaadin-view-layout-enter-stagger`       | The delay between the entry animations of sibling elements
 * `--vaadin-view-layout-enter-translate`     | The `translate` value that the content elements slide in from
 * `--vaadin-view-layout-gap`                 | The space between the content elements
 * `--vaadin-view-layout-padding-block`       | The vertical padding of the content. Falls back to `--vaadin-scroller-padding-block`.
 * `--vaadin-view-layout-padding-inline`      | The width of the gutter on both sides of the content column. Falls back to `--vaadin-scroller-padding-inline`.
 * `--vaadin-view-layout-start-column-width` | The width of the start column of the two-column variant
 * `--vaadin-view-layout-title-color`         | The text color of the `view-layout-title` element
 * `--vaadin-view-layout-title-font-size`     | The font size of the `view-layout-title` element
 * `--vaadin-view-layout-title-font-weight`   | The font weight of the `view-layout-title` element
 * `--vaadin-view-layout-title-line-height`   | The line height of the `view-layout-title` element
 *
 * The following read-only custom CSS properties are available to the content elements,
 * for example to align their own content with the content column:
 *
 * Custom CSS property                        | Description
 * :------------------------------------------|:-------------
 * `--vaadin-view-layout-content-inset`       | The distance from the layout edge to the content column
 * `--vaadin-view-layout-gutter`              | The width of the gutter
 *
 * The following read-only custom CSS properties are available to all elements in the
 * layout, for example to change the header content when content scrolls under it:
 *
 * Custom CSS property                        | Description
 * :------------------------------------------|:-------------
 * `--vaadin-view-layout-header-progress`     | From 0 to 1 as content scrolls under the header
 * `--vaadin-view-layout-footer-progress`     | From 0 to 1 as content scrolls under the footer
 *
 * See [Styling Components](https://vaadin.com/docs/latest/styling/styling-components) documentation.
 */
declare class ViewLayout extends Scroller {}

declare global {
  interface HTMLElementTagNameMap {
    'vaadin-view-layout': ViewLayout;
  }
}

export { ViewLayout };
