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
 * Attribute           | Description
 * --------------------|------------
 * `compact`           | Set when the layout is compact
 * `effective-compact` | Set when the layout is compact and not in the overlay drawer
 * `orientation`       | `horizontal` in a navbar slot, `vertical` otherwise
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

      /**
       * The orientation of the layout, derived from its `slot`:
       * `horizontal` when the slot starts with `navbar`, `vertical` otherwise.
       */
      orientation: {
        type: String,
        value: 'vertical',
        reflectToAttribute: true,
        readOnly: true,
        sync: true,
      },

      /**
       * True when the layout is compact and not in the overlay drawer
       * of the closest `vaadin-app-layout`. This is the value pushed
       * to the slotted side-navs as `compact`.
       */
      effectiveCompact: {
        type: Boolean,
        value: false,
        reflectToAttribute: true,
        readOnly: true,
        sync: true,
      },
    };
  }

  static get observedAttributes() {
    return [...super.observedAttributes, 'slot'];
  }

  constructor() {
    super();
    this.__onOverlayChanged = this.__onOverlayChanged.bind(this);
  }

  /** @protected */
  connectedCallback() {
    super.connectedCallback();
    this.__appLayout = this.closest('vaadin-app-layout');
    if (this.__appLayout) {
      this.__appLayout.addEventListener('overlay-changed', this.__onOverlayChanged);
    }
    this.__updateState();
  }

  /** @protected */
  disconnectedCallback() {
    super.disconnectedCallback();
    if (this.__appLayout) {
      this.__appLayout.removeEventListener('overlay-changed', this.__onOverlayChanged);
      this.__appLayout = null;
    }
  }

  /** @protected */
  attributeChangedCallback(name, oldValue, newValue) {
    super.attributeChangedCallback(name, oldValue, newValue);
    if (name === 'slot') {
      this.__updateState();
    }
  }

  /** @protected */
  updated(props) {
    super.updated(props);
    if (props.has('compact')) {
      this.__updateState();
    }
    if (props.has('orientation') || props.has('effectiveCompact')) {
      this.__updateSideNavs();
    }
  }

  /** @private */
  __onOverlayChanged() {
    this.__updateState();
  }

  /** @private */
  __updateState() {
    const slot = this.getAttribute('slot') || '';
    this._setOrientation(slot.startsWith('navbar') ? 'horizontal' : 'vertical');
    const overlay = !!(this.__appLayout && this.__appLayout.overlay);
    this._setEffectiveCompact(this.compact && !(overlay && slot === 'drawer'));
  }

  /** @private */
  __updateSideNavs() {
    const slot = this.shadowRoot && this.shadowRoot.querySelector('slot:not([name])');
    if (!slot) {
      return;
    }
    slot
      .assignedElements()
      .filter((el) => el.localName === 'vaadin-side-nav')
      .forEach((sideNav) => {
        sideNav.orientation = this.orientation;
        sideNav.compact = this.effectiveCompact;
      });
  }

  /** @protected */
  render() {
    return html`
      <div part="start">
        <slot name="start"></slot>
      </div>
      <vaadin-scroller part="content" scroll-direction="${this.orientation}">
        <slot @slotchange="${this.__updateSideNavs}"></slot>
      </vaadin-scroller>
      <div part="end">
        <slot name="end"></slot>
      </div>
    `;
  }
}

defineCustomElement(NavLayout);

export { NavLayout };
