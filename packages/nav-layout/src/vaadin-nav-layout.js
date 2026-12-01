/**
 * @license
 * Copyright (c) 2000 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import '@vaadin/scroller/src/vaadin-scroller.js';
import '@vaadin/side-nav/src/vaadin-side-nav.js';
import { html, LitElement } from 'lit';
import { defineCustomElement } from '@vaadin/component-base/src/define.js';
import { ElementMixin } from '@vaadin/component-base/src/element-mixin.js';
import { PolylitMixin } from '@vaadin/component-base/src/polylit-mixin.js';
import { SlotStylesMixin } from '@vaadin/component-base/src/slot-styles-mixin.js';
import { LumoInjectionMixin } from '@vaadin/vaadin-themable-mixin/lumo-injection-mixin.js';
import { ThemableMixin } from '@vaadin/vaadin-themable-mixin/vaadin-themable-mixin.js';
import { navLayoutSlotStyles, navLayoutStyles } from './styles/vaadin-nav-layout-base-styles.js';

/**
 * `<vaadin-nav-layout>` is a layout for app navigation. It renders an internal
 * `<vaadin-side-nav>` for the items, with optional fixed areas at the start
 * and end, and a scrollable area in between.
 *
 * ```html
 * <vaadin-app-layout>
 *   <vaadin-nav-layout slot="drawer">
 *     <div slot="start">Brand</div>
 *     <vaadin-side-nav-item path="/">Home</vaadin-side-nav-item>
 *     <vaadin-side-nav-item path="/inbox">Inbox</vaadin-side-nav-item>
 *     <div slot="end">User</div>
 *   </vaadin-nav-layout>
 * </vaadin-app-layout>
 * ```
 *
 * In an app-layout `navbar` or `navbar-bottom` slot, the orientation is
 * `horizontal`. Otherwise it is `vertical`.
 *
 * ### Styling
 *
 * The following shadow DOM parts are available for styling:
 *
 * Part name | Description
 * ----------|------------
 * `start`   | The container wrapping the `start` slot
 * `content` | The scroller wrapping the side nav
 * `nav`     | The internal side nav
 * `end`     | The container wrapping the `end` slot
 *
 * The following state attributes are available for styling:
 *
 * Attribute           | Description
 * --------------------|------------
 * `compact`           | Set when the user sets the layout compact
 * `effective-compact` | Set when the layout renders compact (never in an overlay drawer)
 * `orientation`       | Set to `vertical` or `horizontal`, based on the slot
 *
 * @customElement vaadin-nav-layout
 * @extends HTMLElement
 */
class NavLayout extends SlotStylesMixin(ElementMixin(ThemableMixin(PolylitMixin(LumoInjectionMixin(LitElement))))) {
  static get is() {
    return 'vaadin-nav-layout';
  }

  static get styles() {
    return navLayoutStyles;
  }

  static get properties() {
    return {
      /**
       * When true, the items only show their icons and render their child
       * items in a popover. Ignored in the app-layout overlay drawer.
       */
      compact: {
        type: Boolean,
        value: false,
        reflectToAttribute: true,
        sync: true,
      },

      /**
       * The orientation of the layout, based on its `slot`.
       * @type {string}
       */
      orientation: {
        type: String,
        value: 'vertical',
        reflectToAttribute: true,
        readOnly: true,
        sync: true,
      },

      /**
       * True when the layout renders compact: `compact` is set and the
       * layout is not in the app-layout overlay drawer.
       */
      effectiveCompact: {
        type: Boolean,
        value: false,
        reflectToAttribute: true,
        readOnly: true,
      },

      /**
       * The label of the internal side nav.
       */
      label: {
        type: String,
      },

      /**
       * Forwarded to the internal side nav `onNavigate`.
       * @type {function(Object): boolean | undefined}
       */
      onNavigate: {
        attribute: false,
      },

      /**
       * Forwarded to the internal side nav `location`.
       * @type {any}
       */
      location: {
        attribute: false,
      },

      /**
       * Forwarded to the internal side nav `i18n`.
       * @type {SideNavI18n | undefined}
       */
      i18n: {
        attribute: false,
      },

      /** @private */
      __overlay: {
        type: Boolean,
        value: false,
      },
    };
  }

  static get observedAttributes() {
    return [...super.observedAttributes, 'slot'];
  }

  /** @protected */
  get slotStyles() {
    return [navLayoutSlotStyles];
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
      this.__overlay = !!this.__appLayout.overlay;
    }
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
      this.__updateEffectiveCompact();
      this._setOrientation(newValue && newValue.startsWith('navbar') ? 'horizontal' : 'vertical');
    }
  }

  /** @protected */
  willUpdate(props) {
    super.willUpdate(props);
    if (props.has('compact') || props.has('__overlay')) {
      this.__updateEffectiveCompact();
    }
  }

  /** @protected */
  render() {
    return html`
      <div part="start">
        <slot name="start" @slotchange="${this.__onRegionSlotChange}"></slot>
      </div>
      <vaadin-scroller part="content" scroll-direction="${this.orientation}">
        <vaadin-side-nav
          part="nav"
          .orientation="${this.orientation}"
          .compact="${this.effectiveCompact}"
          .onNavigate="${this.onNavigate}"
          .location="${this.location}"
          .i18n="${this.i18n}"
        >
          ${this.label ? html`<span slot="label">${this.label}</span>` : ''}
          <slot></slot>
        </vaadin-side-nav>
      </vaadin-scroller>
      <div part="end">
        <slot name="end" @slotchange="${this.__onRegionSlotChange}"></slot>
      </div>
    `;
  }

  /** @private */
  __onRegionSlotChange(event) {
    const slot = event.target;
    this.toggleAttribute(`has-${slot.name}`, slot.assignedNodes().length > 0);
  }

  /** @private */
  __onOverlayChanged(event) {
    this.__overlay = event.detail.value;
  }

  /** @private */
  __updateEffectiveCompact() {
    this._setEffectiveCompact(this.compact && !(this.__overlay && this.slot === 'drawer'));
  }
}

defineCustomElement(NavLayout);

export { NavLayout };
