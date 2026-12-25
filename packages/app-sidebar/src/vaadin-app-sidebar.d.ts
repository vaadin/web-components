/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import { ElementMixin } from '@vaadin/component-base/src/element-mixin.js';
import type { SideNavMode } from '@vaadin/side-nav/src/vaadin-side-nav.js';

/**
 * Fired when the `rail` property changes.
 */
export type AppSidebarRailChangedEvent = CustomEvent<{ value: boolean }>;

export interface AppSidebarCustomEventMap {
  'rail-changed': AppSidebarRailChangedEvent;
}

export type AppSidebarEventMap = AppSidebarCustomEventMap & HTMLElementEventMap;

/**
 * `<vaadin-app-sidebar>` is a sidebar for application navigation, with a header,
 * a scrollable content area and a footer.
 *
 * ```html
 * <vaadin-app-sidebar header-title="My App">
 *   <img slot="logo" src="logo.svg" alt="">
 *
 *   <vaadin-side-nav>
 *     <vaadin-side-nav-item path="/">Home</vaadin-side-nav-item>
 *   </vaadin-side-nav>
 *
 *   <vaadin-side-nav slot="footer">
 *     <vaadin-side-nav-item path="/support">Support</vaadin-side-nav-item>
 *   </vaadin-side-nav>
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
 * The following shadow DOM parts are available for styling:
 *
 * Part name | Description
 * ----------|-------------
 * `header`  | The container for the header content.
 * `brand`   | The container for the logo and the title.
 * `content` | The scrollable container for the main content.
 * `footer`  | The container for the footer content.
 *
 * The following state attributes are available for styling:
 *
 * Attribute    | Description
 * -------------|-------------
 * `has-header` | Set when the element has header content, a logo or a title.
 * `has-footer` | Set when the element has footer content.
 * `overflow`   | Set to `top`, `bottom`, both, or none, depending on where the content overflows.
 * `rail`       | Set when the sidebar is shown as a rail.
 *
 * The following attributes are set on the direct children of the sidebar:
 *
 * Attribute               | Description
 * ------------------------|-------------
 * `data-app-sidebar-rail` | Set to the current `railMode` when the sidebar is shown as a rail.
 *
 * The following custom CSS properties are available for styling:
 *
 * Custom CSS property                      |
 * :----------------------------------------|
 * `--vaadin-app-sidebar-brand-gap`         |
 * `--vaadin-app-sidebar-brand-padding`     |
 * `--vaadin-app-sidebar-content-padding`   |
 * `--vaadin-app-sidebar-divider-color`     |
 * `--vaadin-app-sidebar-divider-width`     |
 * `--vaadin-app-sidebar-footer-padding`    |
 * `--vaadin-app-sidebar-header-padding`    |
 * `--vaadin-app-sidebar-logo-size`         |
 * `--vaadin-app-sidebar-title-font-size`   |
 * `--vaadin-app-sidebar-title-font-weight` |
 *
 * See [Styling Components](https://vaadin.com/docs/latest/styling/styling-components) documentation.
 *
 * @slot - The main navigation content, such as a side nav. Scrolls when it does not fit.
 * @slot logo - The app logo: an `<img>`, `<svg>` or `<vaadin-icon>` element.
 * @slot title - Custom title content that replaces the `headerTitle` property.
 * @slot header - Custom content above the main content. Replaces the logo and the title.
 * @slot footer - The content below the main content, such as a side nav with secondary links.
 *
 * @fires {CustomEvent} rail-changed - Fired when the `rail` property changes.
 */
declare class AppSidebar extends ElementMixin(HTMLElement) {
  /**
   * The title shown next to the logo, such as the application name.
   *
   * @attr {string} header-title
   */
  headerTitle: string | null | undefined;

  /**
   * Whether the sidebar is shown as a rail. When enabled, the title and
   * the content that supports it look as defined by `railMode`.
   */
  rail: boolean;

  /**
   * How the sidebar content looks when `rail` is enabled. Supported values:
   * - `icon-only`: only the icons are shown. The labels show as tooltips
   *   on hover and keyboard focus. The title is visually hidden.
   * - `icon-on-top`: the labels are shown under the icons, in a smaller font.
   *   The title is shown under the logo.
   *
   * Components that support it, such as `<vaadin-side-nav>`, adapt
   * automatically, and custom content can be styled using the
   * `data-app-sidebar-rail` attribute set on each direct child.
   * For example, to hide the label of a custom element in `icon-only`
   * mode, add this to its styles:
   *
   * ```css
   * :host([data-app-sidebar-rail='icon-only']) .label {
   *   display: none;
   * }
   * ```
   *
   * @attr {string} rail-mode
   */
  railMode: SideNavMode;

  addEventListener<K extends keyof AppSidebarEventMap>(
    type: K,
    listener: (this: AppSidebar, ev: AppSidebarEventMap[K]) => void,
    options?: AddEventListenerOptions | boolean,
  ): void;

  removeEventListener<K extends keyof AppSidebarEventMap>(
    type: K,
    listener: (this: AppSidebar, ev: AppSidebarEventMap[K]) => void,
    options?: EventListenerOptions | boolean,
  ): void;
}

declare global {
  interface HTMLElementTagNameMap {
    'vaadin-app-sidebar': AppSidebar;
  }
}

export { AppSidebar };
