/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import { ElementMixin } from '@vaadin/component-base/src/element-mixin.js';
import { I18nMixin } from '@vaadin/component-base/src/i18n-mixin.js';
import type { SideNavMode } from '@vaadin/side-nav/src/vaadin-side-nav.js';

export interface AppSidebarRailToggleI18n {
  /**
   * The label shown while the sidebar is expanded.
   */
  collapse?: string;

  /**
   * The label shown while the sidebar is a rail.
   */
  expand?: string;
}

/**
 * `<vaadin-app-sidebar-rail-toggle>` is a button that toggles the `rail` property
 * of its parent `<vaadin-app-sidebar>`. Its icon and label follow the state of
 * the sidebar, and it looks like a side nav item. The toggle only works as
 * a direct child of the sidebar.
 *
 * ```html
 * <vaadin-app-sidebar>
 *   <vaadin-side-nav>
 *     <vaadin-side-nav-item path="/">Home</vaadin-side-nav-item>
 *   </vaadin-side-nav>
 *
 *   <vaadin-app-sidebar-rail-toggle slot="footer"></vaadin-app-sidebar-rail-toggle>
 * </vaadin-app-sidebar>
 * ```
 *
 * The component is experimental and its API may change. To use it, enable
 * the following feature flag:
 *
 * ```js
 * window.Vaadin.featureFlags.appSidebarComponent = true;
 * ```
 *
 * ### Styling
 *
 * The following state attributes are available for styling:
 *
 * Attribute | Description
 * ----------|-------------
 * `rail`    | Set when the `rail` property is enabled.
 * `mode`    | Set to the value of `railMode` when `rail` is enabled.
 *
 * The following custom CSS properties are available for styling:
 *
 * Custom CSS property                              |
 * :------------------------------------------------|
 * `--vaadin-app-sidebar-rail-toggle-background`    |
 * `--vaadin-app-sidebar-rail-toggle-border-color`  |
 * `--vaadin-app-sidebar-rail-toggle-border-radius` |
 * `--vaadin-app-sidebar-rail-toggle-border-width`  |
 * `--vaadin-app-sidebar-rail-toggle-font-size`     |
 * `--vaadin-app-sidebar-rail-toggle-font-weight`   |
 * `--vaadin-app-sidebar-rail-toggle-gap`           |
 * `--vaadin-app-sidebar-rail-toggle-line-height`   |
 * `--vaadin-app-sidebar-rail-toggle-padding`       |
 * `--vaadin-app-sidebar-rail-toggle-text-color`    |
 * `--vaadin-icon-size`                             |
 *
 * Each `--vaadin-app-sidebar-rail-toggle-*` property falls back to the matching
 * `--vaadin-side-nav-item-*` property when it is not set.
 *
 * See [Styling Components](https://vaadin.com/docs/latest/styling/styling-components) documentation.
 *
 * @csspart content - The element that wraps the button.
 * @csspart button - The native button element.
 * @csspart icon - The icon, which depends on the state of the sidebar.
 * @csspart label - The label, which depends on the state of the sidebar.
 */
declare class AppSidebarRailToggle extends I18nMixin<typeof HTMLElement, AppSidebarRailToggleI18n>(
  ElementMixin(HTMLElement),
) {
  /**
   * Whether the toggle shows the state of a sidebar that is shown as a rail:
   * the icon and the label for expanding it, in the look defined by
   * `railMode`. The parent sidebar sets this automatically. Set it manually
   * only when the toggle is used without a sidebar, for example in tests.
   */
  rail: boolean;

  /**
   * How the toggle looks when `rail` is enabled. Supported values:
   * - `icon-only`: the toggle only shows the icon. The label is visually
   *   hidden but stays in the accessibility tree.
   * - `icon-on-top`: the toggle shows the label under the icon, in a
   *   smaller font.
   *
   * The parent sidebar sets this automatically to its own `railMode`.
   * Set it manually only when the toggle is used without a sidebar,
   * for example in tests.
   *
   * @attr {string} rail-mode
   */
  railMode: SideNavMode;

  /**
   * The object used to localize this component. To change the default
   * localization, set this to an object that provides all properties, or
   * just the individual properties you want to change.
   *
   * The object has the following structure and default values:
   * ```js
   * {
   *   // The label shown while the sidebar is expanded.
   *   collapse: 'Collapse sidebar',
   *   // The label shown while the sidebar is a rail.
   *   expand: 'Expand sidebar'
   * }
   * ```
   */
  i18n: AppSidebarRailToggleI18n | undefined;
}

declare global {
  interface HTMLElementTagNameMap {
    'vaadin-app-sidebar-rail-toggle': AppSidebarRailToggle;
  }
}

export { AppSidebarRailToggle };
