/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import { ElementMixin } from '@vaadin/component-base/src/element-mixin.js';
import { ThemableMixin } from '@vaadin/vaadin-themable-mixin/vaadin-themable-mixin.js';

/**
 * `<vaadin-header-layout>` lays out the header of a view or a section: a title and a
 * subtitle, with elements before and after them, and other content above and below them.
 *
 * ```html
 * <vaadin-header-layout>
 *   <vaadin-avatar slot="prefix" name="Ada Lovelace"></vaadin-avatar>
 *   <h1 slot="title">Ada Lovelace</h1>
 *   <span slot="subtitle">Guest since 2024</span>
 *   <vaadin-button slot="suffix">Edit</vaadin-button>
 * </vaadin-header-layout>
 * ```
 *
 * The title and the subtitle get the text styles of the layout. The overline, such as
 * breadcrumbs, spans the full width above them. The other content, such as details of
 * the item, spans the full width below them:
 *
 * ```html
 * <vaadin-header-layout>
 *   <vaadin-breadcrumbs slot="overline">
 *     <vaadin-breadcrumbs-item path="/bookings">Bookings</vaadin-breadcrumbs-item>
 *   </vaadin-breadcrumbs>
 *   <h1 slot="title">Booking 204</h1>
 *   <dl>…</dl>
 * </vaadin-header-layout>
 * ```
 *
 * The heading level of the title doesn't affect its size. Set the `xsmall` theme variant
 * on the title for subsection headers, the `small` variant for section headers, and the
 * `large` variant for prominent page headers:
 *
 * ```html
 * <vaadin-header-layout>
 *   <h2 slot="title" theme="small">Upcoming stays</h2>
 *   <vaadin-button slot="suffix">Add booking</vaadin-button>
 * </vaadin-header-layout>
 * ```
 *
 * The suffix moves below the title and the subtitle when the layout doesn't have room for
 * the prefix, the suffix and the minimum width of the title.
 *
 * A prefix that has only drawer toggles with `theme="overlay-only"` is hidden while they
 * are, so that it leaves no gap before the title.
 *
 * This component is experimental. Enable it with the `viewLayoutComponent` feature flag:
 *
 * ```js
 * window.Vaadin.featureFlags.viewLayoutComponent = true;
 * ```
 *
 * ### Styling
 *
 * The following state attributes are available for styling:
 *
 * Attribute      | Description
 * ---------------|-------------
 * `has-content`  | Set when the default slot has content
 * `has-overline` | Set when the `overline` slot has content
 * `has-prefix`   | Set when the `prefix` slot has content
 * `has-suffix`   | Set when the `suffix` slot has content
 *
 * The following custom CSS properties are available for styling:
 *
 * Custom CSS property                            | Description
 * :----------------------------------------------|:-------------
 * `--vaadin-header-layout-gap`                   | The space between the prefix, the title and the suffix, and above the other content
 * `--vaadin-header-layout-subtitle-color`        | The text color of the subtitle
 * `--vaadin-header-layout-subtitle-font-size`    | The font size of the subtitle
 * `--vaadin-header-layout-subtitle-font-weight`  | The font weight of the subtitle
 * `--vaadin-header-layout-subtitle-line-height`  | The line height of the subtitle
 * `--vaadin-header-layout-title-color`           | The text color of the title
 * `--vaadin-header-layout-title-font-size`       | The font size of the title
 * `--vaadin-header-layout-title-font-weight`     | The font weight of the title
 * `--vaadin-header-layout-title-line-height`     | The line height of the title
 * `--vaadin-header-layout-title-min-width`       | The minimum width of the title and the subtitle before the suffix moves below them
 *
 * See [Styling Components](https://vaadin.com/docs/latest/styling/styling-components) documentation.
 *
 * @slot - Other content, below the title, the subtitle, the prefix and the suffix
 * @slot overline - Content above the title, the prefix and the suffix, such as breadcrumbs
 * @slot prefix - Elements before the title, such as an avatar or an icon
 * @slot title - The title, such as a heading
 * @slot subtitle - The subtitle, below the title
 * @slot suffix - Elements after the title, such as actions
 */
declare class HeaderLayout extends ElementMixin(ThemableMixin(HTMLElement)) {}

declare global {
  interface HTMLElementTagNameMap {
    'vaadin-header-layout': HeaderLayout;
  }
}

export { HeaderLayout };
