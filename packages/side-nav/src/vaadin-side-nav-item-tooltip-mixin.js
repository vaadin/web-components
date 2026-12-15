/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import '@vaadin/tooltip/src/vaadin-tooltip.js';
import { html, nothing } from 'lit';
import { TooltipController } from '@vaadin/component-base/src/tooltip-controller.js';

/**
 * A mixin that shows the item label in a tooltip when `icon-only` mode hides it.
 */
export const SideNavItemTooltipMixin = (superClass) =>
  class SideNavItemTooltipMixin extends superClass {
    static get properties() {
      return {
        /** @private */
        __tooltipText: {
          type: String,
        },

        /** @private */
        __hasPrefix: {
          type: Boolean,
          reflectToAttribute: true,
          attribute: 'has-prefix',
        },

        /** @private */
        __labelText: {
          type: String,
        },

        /** @private */
        __hasCustomTooltip: {
          type: Boolean,
        },
      };
    }

    constructor() {
      super();

      this.__boundShouldShowTooltip = this.__shouldShowTooltip.bind(this);
    }

    /** @protected */
    ready() {
      super.ready();

      this._tooltipController = new TooltipController(this);
      this._tooltipController.setTarget(this.$.content);
      this._tooltipController.setAriaTarget(null);
      this._tooltipController.setShouldShow(this.__boundShouldShowTooltip);
      this._tooltipController.addEventListener('tooltip-changed', (event) => {
        const { node } = event.detail;
        node?.setAttribute('aria-hidden', 'true');
        this.__hasCustomTooltip = !!node;
        this.__tooltipText = node ? node.textContent.trim() : '';
      });
      this.addController(this._tooltipController);
    }

    /**
     * Returns whether the tooltip can show.
     * @return {boolean}
     * @protected
     */
    _shouldShowTooltip() {
      return true;
    }

    /** @private */
    __updateLabelText() {
      this.__labelText = this.shadowRoot
        .querySelector('slot:not([name])')
        .assignedNodes({ flatten: true })
        .map((node) => node.textContent)
        .join('')
        .trim();
    }

    /** @private */
    __onSlotChange(event) {
      const slot = event.target;
      this.toggleAttribute(`has-${slot.name}`, slot.assignedElements().length > 0);
    }

    /** @private */
    __renderLabelTooltip() {
      const isLabelHidden = this.mode === 'icon-only' && this.__hasPrefix;
      if (!isLabelHidden || !this.__labelText || this.__hasCustomTooltip) {
        return nothing;
      }

      return html`
        <vaadin-tooltip
          slot="tooltip"
          data-slot-ignore
          aria-hidden="true"
          position="end"
          .target="${this.$.content}"
          .ariaTarget="${null}"
          .text="${this.__labelText}"
          .shouldShow="${this.__boundShouldShowTooltip}"
        ></vaadin-tooltip>
      `;
    }

    /** @private */
    __shouldShowTooltip() {
      // Make sure label tooltip text is up to date
      this.__updateLabelText();
      return this._shouldShowTooltip();
    }
  };
