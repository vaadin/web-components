/**
 * @license
 * Copyright (c) 2000 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import '@vaadin/scroller/src/vaadin-scroller.js';
import { html, LitElement } from 'lit';
import { defineCustomElement } from '@vaadin/component-base/src/define.js';
import { ElementMixin } from '@vaadin/component-base/src/element-mixin.js';
import { PolylitMixin } from '@vaadin/component-base/src/polylit-mixin.js';
import { LumoInjectionMixin } from '@vaadin/vaadin-themable-mixin/lumo-injection-mixin.js';
import { ThemableMixin } from '@vaadin/vaadin-themable-mixin/vaadin-themable-mixin.js';
import { navLayoutStyles } from './styles/vaadin-nav-layout-base-styles.js';

/**
 * `<vaadin-nav-layout>` is a layout for navigation content, with optional
 * fixed areas at the start and end, and a scrollable area in between.
 *
 * ```html
 * <vaadin-nav-layout>
 *   <div slot="start">Brand</div>
 *   <vaadin-side-nav>...</vaadin-side-nav>
 *   <div slot="end">Footer</div>
 * </vaadin-nav-layout>
 * ```
 *
 * ### Styling
 *
 * The following shadow DOM parts are available for styling:
 *
 * Part name | Description
 * ----------|------------
 * `start`   | The container wrapping the `start` slot
 * `content` | The scroller wrapping the default slot
 * `end`     | The container wrapping the `end` slot
 *
 * The following state attributes are available for styling:
 *
 * Attribute | Description
 * ----------|------------
 * `compact` | Set when the layout is compact
 *
 * See [Styling Components](https://vaadin.com/docs/latest/styling/styling-components) documentation.
 *
 * @customElement vaadin-nav-layout
 * @extends HTMLElement
 */
class NavLayout extends ElementMixin(ThemableMixin(PolylitMixin(LumoInjectionMixin(LitElement)))) {
  static get is() {
    return 'vaadin-nav-layout';
  }

  static get styles() {
    return navLayoutStyles;
  }

  static get properties() {
    return {
      /**
       * When true, the layout is compact: navigation items only show their icons.
       */
      compact: {
        type: Boolean,
        value: false,
        reflectToAttribute: true,
        sync: true,
      },
    };
  }

  /** @protected */
  render() {
    return html`
      <div part="start">
        <slot name="start"></slot>
      </div>
      <vaadin-scroller part="content">
        <slot></slot>
      </vaadin-scroller>
      <div part="end">
        <slot name="end"></slot>
      </div>
    `;
  }
}

defineCustomElement(NavLayout);

export { NavLayout };
