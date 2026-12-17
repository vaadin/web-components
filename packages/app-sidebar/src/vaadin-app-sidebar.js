/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import { html, LitElement } from 'lit';
import { defineCustomElement } from '@vaadin/component-base/src/define.js';
import { ElementMixin } from '@vaadin/component-base/src/element-mixin.js';
import { OverflowController } from '@vaadin/component-base/src/overflow-controller.js';
import { PolylitMixin } from '@vaadin/component-base/src/polylit-mixin.js';
import { LumoInjectionMixin } from '@vaadin/vaadin-themable-mixin/lumo-injection-mixin.js';
import { appSidebarStyles } from './styles/vaadin-app-sidebar-base-styles.js';

/**
 * `<vaadin-app-sidebar>` is a sidebar for application navigation, with a header,
 * a scrollable content area and a footer.
 *
 * ```html
 * <vaadin-app-sidebar>
 *   <div slot="header">My App</div>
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
 * `content` | The container for the main content.
 * `footer`  | The container for the footer content.
 *
 * The following state attributes are available for styling:
 *
 * Attribute    | Description
 * -------------|-------------
 * `has-header` | Set when the element has header content.
 * `has-footer` | Set when the element has footer content.
 * `overflow`   | Set to `top`, `bottom`, both, or none, depending on where the content overflows.
 *
 * The following custom CSS properties are available for styling:
 *
 * Custom CSS property                    |
 * :--------------------------------------|
 * `--vaadin-app-sidebar-content-padding` |
 * `--vaadin-app-sidebar-divider-color`   |
 * `--vaadin-app-sidebar-divider-width`   |
 * `--vaadin-app-sidebar-footer-padding`  |
 * `--vaadin-app-sidebar-header-padding`  |
 *
 * See [Styling Components](https://vaadin.com/docs/latest/styling/styling-components) documentation.
 *
 * @slot - The main navigation content, such as a side nav. Scrolls when it does not fit.
 * @slot header - The content above the main content, such as an app logo and name.
 * @slot footer - The content below the main content, such as a side nav with secondary links.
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
    return html`
      <div part="header"><slot name="header" @slotchange="${this.#onSlotChange}"></slot></div>
      <div id="content" part="content"><slot></slot></div>
      <div part="footer"><slot name="footer" @slotchange="${this.#onSlotChange}"></slot></div>
    `;
  }

  /** @protected */
  ready() {
    super.ready();

    this.addController(new OverflowController(this));

    // Keep focused content from being scrolled under the sticky header and footer
    const header = this.shadowRoot.querySelector('[part~="header"]');
    const footer = this.shadowRoot.querySelector('[part~="footer"]');
    const resizeObserver = new ResizeObserver(() => {
      this.style.scrollPaddingBlock = `${header.offsetHeight}px ${footer.offsetHeight}px`;
    });
    resizeObserver.observe(header);
    resizeObserver.observe(footer);
  }

  #onSlotChange() {
    this.toggleAttribute('has-header', !!this.querySelector(':scope > [slot="header"]'));
    this.toggleAttribute('has-footer', !!this.querySelector(':scope > [slot="footer"]'));
  }
}

defineCustomElement(AppSidebar);

export { AppSidebar };
