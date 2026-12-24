/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import { html, LitElement, nothing } from 'lit';
import { screenReaderOnly } from '@vaadin/a11y-base/src/styles/sr-only-styles.js';
import { defineCustomElement } from '@vaadin/component-base/src/define.js';
import { slotContent } from '@vaadin/component-base/src/directives/slot-content.js';
import { ElementMixin } from '@vaadin/component-base/src/element-mixin.js';
import { OverflowController } from '@vaadin/component-base/src/overflow-controller.js';
import { PolylitMixin } from '@vaadin/component-base/src/polylit-mixin.js';
import { SideNav } from '@vaadin/side-nav/src/vaadin-side-nav.js';
import { LumoInjectionMixin } from '@vaadin/vaadin-themable-mixin/lumo-injection-mixin.js';
import { appSidebarStyles } from './styles/vaadin-app-sidebar-base-styles.js';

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
    return [appSidebarStyles, screenReaderOnly];
  }

  static get lumoInjector() {
    return { ...super.lumoInjector, includeBaseStyles: true };
  }

  static get properties() {
    return {
      /**
       * The title shown next to the logo, such as the application name.
       *
       * @attr {string} header-title
       */
      headerTitle: {
        type: String,
      },

      /**
       * Whether the sidebar is shown as a rail. When enabled, the title and
       * the content that supports it look as defined by `railMode`.
       */
      rail: {
        type: Boolean,
        value: false,
        reflectToAttribute: true,
        notify: true,
      },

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
      railMode: {
        type: String,
        value: 'icon-only',
      },
    };
  }

  /** @protected */
  render() {
    return html`
      <div part="header">
        <slot name="header" @slotchange="${this.#onSlotChange}">
          <div part="brand">
            <slot name="logo" @slotchange="${this.#onSlotChange}"></slot>
            <slot
              name="title"
              class="${this.rail && this.railMode === 'icon-only' ? 'sr-only' : nothing}"
              @slotchange="${this.#onSlotChange}"
              ${slotContent(this.#renderTitle(), { replaceable: true })}
            ></slot>
          </div>
        </slot>
      </div>
      <div id="content" part="content"><slot @slotchange="${this.#onSlotChange}"></slot></div>
      <div part="footer"><slot name="footer" @slotchange="${this.#onSlotChange}"></slot></div>
    `;
  }

  /** @protected */
  ready() {
    super.ready();

    this.addController(new OverflowController(this, this.$.content));
  }

  /** @protected */
  updated(props) {
    super.updated(props);

    if (props.has('rail') || props.has('railMode')) {
      this.#updateChildren();
    }
  }

  #renderTitle() {
    return this.headerTitle ? html`<span slot="title">${this.headerTitle}</span>` : nothing;
  }

  #onSlotChange() {
    this.toggleAttribute(
      'has-header',
      !!this.querySelector(':scope > :is([slot="header"], [slot="logo"], [slot="title"])'),
    );
    this.toggleAttribute('has-footer', !!this.querySelector(':scope > [slot="footer"]'));
    this.#updateChildren();
  }

  #updateChildren() {
    [...this.children].forEach((child) => {
      if (this.rail) {
        child.setAttribute('data-app-sidebar-rail', this.railMode);
      } else {
        child.removeAttribute('data-app-sidebar-rail');
      }

      if (child instanceof SideNav) {
        child.mode = this.rail ? this.railMode : undefined;
      }
    });
  }
}

defineCustomElement(AppSidebar);

export { AppSidebar };
