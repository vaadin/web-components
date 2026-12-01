/**
 * @license
 * Copyright (c) 2018 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import './detect-ios-navbar.js';
import { html, LitElement } from 'lit';
import { defineCustomElement } from '@vaadin/component-base/src/define.js';
import { ElementMixin } from '@vaadin/component-base/src/element-mixin.js';
import { PolylitMixin } from '@vaadin/component-base/src/polylit-mixin.js';
import { LumoInjectionMixin } from '@vaadin/vaadin-themable-mixin/lumo-injection-mixin.js';
import { ThemableMixin } from '@vaadin/vaadin-themable-mixin/vaadin-themable-mixin.js';
import { appLayoutStyles } from './styles/vaadin-app-layout-base-styles.js';
import { AppLayoutMixin } from './vaadin-app-layout-mixin.js';

/**
 * `<vaadin-app-layout>` is a Web Component providing a quick and easy way to get a common application layout structure done.
 *
 * ```html
 * <vaadin-app-layout primary-section="navbar|drawer">
 *  <vaadin-drawer-toggle slot="navbar [touch-optimized]"></vaadin-drawer-toggle>
 *  <h3 slot="navbar [touch-optimized]">Company Name</h3>
 *  <vaadin-tabs orientation="vertical" slot="drawer">
 *    <vaadin-tab>Menu item 1</vaadin-tab>
 *  </vaadin-tabs>
 *  <!-- Everything else will be the page content -->
 *  <div>
 *    <h3>Page title</h3>
 *    <p>Page content</p>
 *  </div>
 * </vaadin-app-layout>
 * ```
 *
 * For best results, the component should be added to the root level of your application (i.e., as a direct child of `<body>`).
 *
 * The page should include a viewport meta tag which contains `viewport-fit=cover`, like the following:
 * ```html
 * <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
 * ```
 *
 * This causes the viewport to be scaled to fill the device display.
 * To ensure that important content is displayed, use the provided css variables:
 *
 * - `--safe-area-inset-top`
 * - `--safe-area-inset-right`
 * - `--safe-area-inset-bottom`
 * - `--safe-area-inset-left`
 *
 * ### Styling
 *
 * The following shadow DOM parts are available for styling:
 *
 * Part name        | Description
 * -----------------|---------------------------------------------------------|
 * `backdrop`       | Backdrop covering the layout when drawer is open as an overlay
 * `navbar`         | Container for the navigation bar
 * `navbar-top`     | Container for the top navigation bar
 * `navbar-bottom`  | Container for the bottom navigation bar
 * `drawer`         | Container for the drawer area
 * `drawer-scroll`  | Scrolling container for the drawer slot, between the nav regions
 * `content`        | Container for the content area
 *
 * The following state attributes are available for styling:
 *
 * Attribute      | Description
 * ---------------|-------------
 * `has-drawer`   | Set when the element has light DOM content in the drawer slot.
 * `has-navbar`   | Set when the element has light DOM content in the navbar slot.
 * `nav-placement` | Set to the slot of the first slotted `vaadin-side-nav`.
 *
 * The following custom CSS properties are available for styling:
 *
 * Custom CSS property                                  |
 * :----------------------------------------------------|
 * | `--vaadin-app-layout-drawer-background`            |
 * | `--vaadin-app-layout-drawer-width`                 |
 * | `--vaadin-app-layout-navbar-background`            |
 * | `--vaadin-app-layout-navbar-gap`                   |
 * | `--vaadin-app-layout-navbar-padding-bottom`        |
 * | `--vaadin-app-layout-navbar-padding-inline-end`    |
 * | `--vaadin-app-layout-navbar-padding-inline-start`  |
 * | `--vaadin-app-layout-navbar-padding-top`           |
 * | `--vaadin-app-layout-transition-duration`          |
 * | `--vaadin-overlay-backdrop-background`             |
 * | `--vaadin-overlay-shadow`                          |
 *
 * See [Styling Components](https://vaadin.com/docs/latest/styling/styling-components) documentation.
 *
 * ### Component's slots
 *
 * The following slots are available to be set
 *
 * Slot name          | Description
 * -------------------|---------------------------------------------------|
 * no name            | Default container for the page content
 * `navbar `          | Container for the top navbar area
 * `drawer`           | Container for an application menu
 * `nav-start`        | Content before the nav: drawer top, or navbar start
 * `nav-end`          | Content after the nav: drawer bottom, or navbar end
 * `touch-optimized`  | Container for the bottom navbar area (only visible for mobile devices)
 *
 * #### Touch optimized
 *
 * App Layout has a pseudo-slot `touch-optimized` in order to give more control of the presentation of
 * elements with `slot[navbar]`. Internally, when the user is interacting with App Layout from a
 * touchscreen device, the component will search for elements with `slot[navbar touch-optimized]` and move
 * them to the bottom of the page.
 *
 * ### Navigation
 *
 * As the drawer opens as an overlay in small devices, it makes sense to close it once a navigation happens.
 * If you are using Vaadin Router, this will happen automatically unless you change the `closeDrawerOn` event name.
 *
 * In order to do so, there are two options:
 * - If the `vaadin-app-layout` instance is available, then `drawerOpened` can be set to `false`
 * - If not, a custom event `close-overlay-drawer` can be dispatched either by calling
 *  `window.dispatchEvent(new CustomEvent('close-overlay-drawer'))` or by calling
 *  `AppLayout.dispatchCloseOverlayDrawerEvent()`
 *
 * ### Scrolling areas
 *
 * By default, the component will act with the "body scrolling", so on mobile (iOS Safari and Android Chrome),
 * the toolbars will collapse when a scroll happens.
 *
 * To use the "content scrolling", in case of the content of the page relies on a pre-defined height (for instance,
 * it has a `height:100%`), then the developer can set `height: 100%` to both `html` and `body`.
 * That makes the content part of App Layout scrollable.
 * In that case, the toolbars on mobile device won't collapse.
 *
 * @fires {CustomEvent} drawer-opened-changed - Fired when the `drawerOpened` property changes.
 * @fires {CustomEvent} overlay-changed - Fired when the `overlay` property changes.
 * @fires {CustomEvent} primary-section-changed - Fired when the `primarySection` property changes.
 *
 * @attr {string} theme - The theme variants to apply to the component.
 * @customElement vaadin-app-layout
 * @extends HTMLElement
 */
class AppLayout extends AppLayoutMixin(ElementMixin(ThemableMixin(PolylitMixin(LumoInjectionMixin(LitElement))))) {
  static get is() {
    return 'vaadin-app-layout';
  }

  static get styles() {
    return appLayoutStyles;
  }

  /** @protected */
  render() {
    const navInNavbar = this._navPlacement === 'navbar' || this._navPlacement === 'navbar-bottom';
    return html`
      <div part="navbar navbar-top" id="navbarTop">
        ${navInNavbar ? html`<slot name="nav-start" @slotchange="${this.__onNavbarSlotChange}"></slot>` : ''}
        <slot name="navbar" @slotchange="${this.__onNavbarSlotChange}"></slot>
        ${navInNavbar ? html`<slot name="nav-end" @slotchange="${this.__onNavbarSlotChange}"></slot>` : ''}
      </div>
      <div part="backdrop" @click="${this._onBackdropClick}" @touchend="${this._onBackdropTouchend}"></div>
      <div part="drawer" id="drawer">
        ${navInNavbar ? '' : html`<slot name="nav-start" @slotchange="${this.__onDrawerSlotChange}"></slot>`}
        <div part="drawer-scroll">
          <slot name="drawer" id="drawerSlot" @slotchange="${this.__onDrawerSlotChange}"></slot>
        </div>
        ${navInNavbar ? '' : html`<slot name="nav-end" @slotchange="${this.__onDrawerSlotChange}"></slot>`}
      </div>
      <div part="content">
        <slot></slot>
      </div>
      <div part="navbar navbar-bottom" id="navbarBottom" hidden>
        <slot name="navbar-bottom"></slot>
      </div>
      <div hidden>
        <slot id="touchSlot" name="navbar touch-optimized" @slotchange="${this.__onNavbarSlotChange}"></slot>
      </div>
    `;
  }
}

defineCustomElement(AppLayout);

export { AppLayout };
