/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import { html, LitElement } from 'lit';
import { defineCustomElement } from '@vaadin/component-base/src/define.js';
import { ElementMixin } from '@vaadin/component-base/src/element-mixin.js';
import { PolylitMixin } from '@vaadin/component-base/src/polylit-mixin.js';
import { LumoInjectionMixin } from '@vaadin/vaadin-themable-mixin/lumo-injection-mixin.js';
import { appSidebarStyles } from './styles/vaadin-app-sidebar-base-styles.js';

/**
 * `<vaadin-app-sidebar>` is a sidebar for application navigation.
 *
 * ```html
 * <vaadin-app-sidebar></vaadin-app-sidebar>
 * ```
 *
 * The component is experimental and its API may change. To use it, enable
 * the following feature flag:
 *
 * ```js
 * window.Vaadin.featureFlags.appSidebarComponent = true;
 * ```
 *
 * @customElement vaadin-app-sidebar
 * @extends HTMLElement
 */
class AppSidebar extends ElementMixin(PolylitMixin(LumoInjectionMixin(LitElement))) {
  static get is() {
    return 'vaadin-app-sidebar';
  }

  static get experimental() {
    return true;
  }

  static get styles() {
    return appSidebarStyles;
  }

  /** @protected */
  render() {
    return html``;
  }
}

defineCustomElement(AppSidebar);

export { AppSidebar };
