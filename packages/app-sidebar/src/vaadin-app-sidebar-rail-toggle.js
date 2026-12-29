/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import { html, LitElement } from 'lit';
import { defineCustomElement } from '@vaadin/component-base/src/define.js';
import { ElementMixin } from '@vaadin/component-base/src/element-mixin.js';
import { I18nMixin } from '@vaadin/component-base/src/i18n-mixin.js';
import { PolylitMixin } from '@vaadin/component-base/src/polylit-mixin.js';
import { sideNavItemContentStyles } from '@vaadin/side-nav/src/styles/vaadin-side-nav-item-content-base-styles.js';
import { sharedStyles } from '@vaadin/side-nav/src/styles/vaadin-side-nav-shared-base-styles.js';
import { LumoInjectionMixin } from '@vaadin/vaadin-themable-mixin/lumo-injection-mixin.js';
import { appSidebarRailToggleStyles } from './styles/vaadin-app-sidebar-rail-toggle-base-styles.js';
import { AppSidebar } from './vaadin-app-sidebar.js';

const DEFAULT_I18N = {
  collapse: 'Collapse sidebar',
  expand: 'Expand sidebar',
};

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
 *
 * @customElement vaadin-app-sidebar-rail-toggle
 * @extends HTMLElement
 */
class AppSidebarRailToggle extends I18nMixin(ElementMixin(PolylitMixin(LumoInjectionMixin(LitElement)))) {
  static get is() {
    return 'vaadin-app-sidebar-rail-toggle';
  }

  static get experimental() {
    return 'appSidebarComponent';
  }

  static get shadowRootOptions() {
    return { ...LitElement.shadowRootOptions, delegatesFocus: true };
  }

  static get styles() {
    return [sharedStyles, sideNavItemContentStyles, appSidebarRailToggleStyles];
  }

  static get lumoInjector() {
    return { ...super.lumoInjector, includeBaseStyles: true };
  }

  static get properties() {
    return {
      /**
       * Whether the toggle shows the state of a sidebar that is shown as a rail:
       * the icon and the label for expanding it, in the look defined by
       * `railMode`. The parent sidebar sets this automatically. Set it manually
       * only when the toggle is used without a sidebar, for example in tests.
       */
      rail: {
        type: Boolean,
        value: false,
        reflectToAttribute: true,
      },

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
      railMode: {
        type: String,
        value: 'icon-only',
      },
    };
  }

  static get defaultI18n() {
    return DEFAULT_I18N;
  }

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
   * @type {AppSidebarRailToggleI18n | undefined}
   */
  get i18n() {
    return super.i18n;
  }

  set i18n(value) {
    super.i18n = value;
  }

  constructor() {
    super();

    this.addEventListener('click', () => this.#onClick());
  }

  /** @protected */
  updated(props) {
    super.updated(props);

    if (props.has('rail') || props.has('railMode')) {
      if (this.rail && this.railMode) {
        this.setAttribute('mode', this.railMode);
      } else {
        this.removeAttribute('mode');
      }
    }
  }

  /** @protected */
  render() {
    return html`
      <div part="content">
        <button id="button" part="button" type="button">
          <span part="icon"></span>
          <span part="label">${this.rail ? this.__effectiveI18n.expand : this.__effectiveI18n.collapse}</span>
        </button>
      </div>
    `;
  }

  #onClick() {
    const sidebar = this.parentElement;
    if (sidebar instanceof AppSidebar) {
      sidebar.rail = !sidebar.rail;
    }
  }
}

defineCustomElement(AppSidebarRailToggle);

export { AppSidebarRailToggle };
