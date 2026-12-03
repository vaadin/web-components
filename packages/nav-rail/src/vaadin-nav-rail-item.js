/**
 * @license
 * Copyright (c) 2000 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import '@vaadin/tooltip/src/vaadin-tooltip.js';
import { html, LitElement, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { defineCustomElement } from '@vaadin/component-base/src/define.js';
import { ElementMixin } from '@vaadin/component-base/src/element-mixin.js';
import { PolylitMixin } from '@vaadin/component-base/src/polylit-mixin.js';
import { SideNavItemTooltipController } from '@vaadin/side-nav/src/vaadin-side-nav-item-tooltip-controller.js';
import { ThemableMixin } from '@vaadin/vaadin-themable-mixin/vaadin-themable-mixin.js';
import { navRailItemStyles } from './styles/vaadin-nav-rail-item-base-styles.js';

/**
 * An item of `<vaadin-nav-rail>`. Shows an icon that links to `path`.
 * Content in the `panel` slot makes up the section panel of the item.
 * Not intended to be used separately.
 *
 * ```html
 * <vaadin-nav-rail-item path="/people/directory">
 *   <vaadin-icon slot="prefix" icon="vaadin:users"></vaadin-icon>
 *   People
 *   <vaadin-side-nav slot="panel">...</vaadin-side-nav>
 * </vaadin-nav-rail-item>
 * ```
 *
 * ### Customization
 *
 * Slot name      | Description
 * ---------------|-------------
 * `prefix`       | The icon of the item.
 * `suffix`       | A badge, shown as a small dot on the icon. The content stays in the link name.
 * `panel`        | The content of the section panel.
 * `panel-action` | An action in the panel header, before the pin button.
 *
 * ### Styling
 *
 * The following shadow DOM parts are available for styling:
 *
 * Part name      | Description
 * ---------------|----------------
 * `link`         | The anchor that holds the icon and the visually hidden label
 * `toggle`       | The button that opens the section panel
 * `panel`        | The section panel, shown as an overlay or docked in the rail
 * `panel-header` | The header of the section panel
 * `panel-label`  | The label in the panel header
 * `pin`          | The button that pins the panel
 *
 * The following state attributes are available for styling:
 *
 * Attribute   | Description
 * ------------|-------------
 * `current`   | Set when the item is the current section.
 * `has-panel` | Set when the item has content in the `panel` slot.
 *
 * See [Styling Components](https://vaadin.com/docs/latest/styling/styling-components) documentation.
 *
 * @customElement vaadin-nav-rail-item
 * @extends HTMLElement
 */
class NavRailItem extends ElementMixin(ThemableMixin(PolylitMixin(LitElement))) {
  static get is() {
    return 'vaadin-nav-rail-item';
  }

  static get styles() {
    return navRailItemStyles;
  }

  static get properties() {
    return {
      /**
       * The path to navigate to.
       */
      path: {
        type: String,
      },

      /**
       * Whether the item is the current section. Set by the rail.
       */
      current: {
        type: Boolean,
        value: false,
        readOnly: true,
        reflectToAttribute: true,
      },

      /** @private */
      _hasPanel: {
        type: Boolean,
        value: false,
      },

      /** @private */
      _panelShown: {
        type: Boolean,
        value: false,
      },

      /** @private */
      _panelOverlay: {
        type: Boolean,
        value: false,
      },

      /** @private */
      _pinned: {
        type: Boolean,
        value: false,
      },

      /** @private */
      _exactMatch: {
        type: Boolean,
        value: false,
      },

      /** @private */
      __labelText: {
        type: String,
        value: '',
      },
    };
  }

  /** @protected */
  get _toggleButton() {
    return this.shadowRoot.querySelector('[part~="toggle"]');
  }

  /** @protected */
  get _pinButton() {
    return this.shadowRoot.querySelector('[part~="pin"]');
  }

  /** @protected */
  get _panel() {
    return this.shadowRoot.querySelector('[part~="panel"]');
  }

  /** @protected */
  get _link() {
    return this.shadowRoot.querySelector('[part~="link"]');
  }

  /** @protected */
  render() {
    return html`
      <a
        id="link"
        part="link"
        href="${ifDefined(this.path)}"
        aria-current="${this._exactMatch ? 'page' : 'false'}"
        @click="${this.__onLinkClick}"
      >
        <slot name="prefix"></slot>
        <span class="sr-only"><slot @slotchange="${this.__onLabelSlotChange}"></slot></span>
        <slot name="suffix"></slot>
      </a>
      ${
        this._hasPanel
          ? html`
              <button
                part="toggle"
                aria-expanded="${this._panelShown ? 'true' : 'false'}"
                aria-controls="panel"
                aria-label="${this.__labelText}"
                @click="${this.__onToggleClick}"
              ></button>
            `
          : nothing
      }
      <div
        id="panel"
        part="panel"
        role="group"
        aria-labelledby="panel-label"
        popover="${ifDefined(this._panelOverlay ? 'manual' : undefined)}"
        ?hidden="${!this._panelShown}"
      >
        <div part="panel-header">
          <span id="panel-label" part="panel-label">${this.__labelText}</span>
          <slot name="panel-action"></slot>
          <button
            part="pin"
            aria-pressed="${this._pinned ? 'true' : 'false'}"
            aria-label="${this._pinned ? 'Unpin panel' : 'Pin panel'}"
            @click="${this.__onPinClick}"
          ></button>
        </div>
        <slot name="panel" @slotchange="${this.__onPanelSlotChange}"></slot>
      </div>
      <slot name="tooltip"></slot>
    `;
  }

  /**
   * @protected
   * @override
   */
  firstUpdated() {
    super.firstUpdated();

    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'listitem');
    }
  }

  /** @protected */
  ready() {
    super.ready();

    this._tooltipController = new SideNavItemTooltipController(this, this.$.link);
    this.addController(this._tooltipController);
  }

  /**
   * @protected
   * @override
   */
  updated(props) {
    super.updated(props);

    if (props.has('_hasPanel') || props.has('__labelText')) {
      // The panel header shows the label, so only leaf items get a tooltip
      this._tooltipController.setLabel(this._hasPanel ? null : this.__labelText);
    }

    if (props.has('_panelShown') || props.has('_panelOverlay')) {
      const panel = this._panel;
      if (this._panelOverlay && this._panelShown) {
        if (!panel.matches(':popover-open')) {
          panel.showPopover();
        }
      } else if (panel.hasAttribute('popover') && panel.matches(':popover-open')) {
        panel.hidePopover();
      }
    }
  }

  /**
   * Returns true when the focused element is inside the panel.
   * @protected
   */
  _isFocusInPanel() {
    const active = this.shadowRoot.activeElement;
    if (active && this._panel.contains(active)) {
      return true;
    }
    return [...this.querySelectorAll(':scope > :is([slot="panel"], [slot="panel-action"])')].some((el) =>
      el.contains(document.activeElement),
    );
  }

  /** @private */
  __onLabelSlotChange(event) {
    this.__labelText = event.target
      .assignedNodes({ flatten: true })
      .map((node) => node.textContent)
      .join('')
      .trim();
  }

  /** @private */
  __onPanelSlotChange(event) {
    this._hasPanel = event.target.assignedElements().length > 0;
    this.toggleAttribute('has-panel', this._hasPanel);
    /** @internal to not document it in CEM */
    this.dispatchEvent(new CustomEvent('nav-rail-item-panel-changed', { bubbles: true }));
  }

  /** @private */
  __onLinkClick(event) {
    // Without hover, a tap opens the panel instead of navigating
    if (this._hasPanel && window.matchMedia('(any-hover: none)').matches) {
      event.preventDefault();
      this.__dispatchToggle(false);
    }
  }

  /** @private */
  __onToggleClick(event) {
    const isMouse = event.detail > 0 && window.matchMedia('(any-hover: hover)').matches;
    this.__dispatchToggle(isMouse);
  }

  /** @private */
  __dispatchToggle(isMouse) {
    /** @internal to not document it in CEM */
    this.dispatchEvent(new CustomEvent('nav-rail-item-toggle', { bubbles: true, detail: { isMouse } }));
  }

  /** @private */
  __onPinClick() {
    /** @internal to not document it in CEM */
    this.dispatchEvent(new CustomEvent('nav-rail-item-pin', { bubbles: true }));
  }
}

defineCustomElement(NavRailItem);

export { NavRailItem };
