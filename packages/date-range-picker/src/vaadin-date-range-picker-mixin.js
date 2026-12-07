/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import { DisabledMixin } from '@vaadin/a11y-base/src/disabled-mixin.js';
import { FocusMixin } from '@vaadin/a11y-base/src/focus-mixin.js';
import { isElementFocused } from '@vaadin/a11y-base/src/focus-utils.js';
import { TooltipController } from '@vaadin/component-base/src/tooltip-controller.js';
import { FieldMixin } from '@vaadin/field-base/src/field-mixin.js';

/**
 * A mixin providing common date range picker functionality.
 *
 * @polymerMixin
 * @mixes DisabledMixin
 * @mixes FieldMixin
 * @mixes FocusMixin
 */
export const DateRangePickerMixin = (superClass) =>
  class DateRangePickerMixinClass extends FieldMixin(FocusMixin(DisabledMixin(superClass))) {
    static get properties() {
      return {
        /**
         * When present, it specifies that the field is read-only.
         */
        readonly: {
          type: Boolean,
          value: false,
          reflectToAttribute: true,
        },

        /**
         * Specify that this control should have input focus when the page loads.
         */
        autofocus: {
          type: Boolean,
        },
      };
    }

    /** @protected */
    firstUpdated(props) {
      super.firstUpdated(props);

      /** @protected */
      this._startInput = this.querySelector('[slot="start-input"]');

      this._tooltipController = new TooltipController(this);
      this._tooltipController.setPosition('top');
      this.addController(this._tooltipController);

      if (this.autofocus && !this.disabled) {
        requestAnimationFrame(() => this.focus());
      }
    }

    /**
     * Override method from `FocusMixin` to focus the start input.
     *
     * @param {FocusOptions=} options
     * @protected
     * @override
     */
    focus(options) {
      if (!this._startInput || this.disabled) {
        return;
      }

      // Only forward the native option, `focusVisible` is handled below.
      this._startInput.focus({ preventScroll: !!options?.preventScroll });

      // Focus did not move, e.g. while hidden in a closed dialog
      if (!isElementFocused(this._startInput)) {
        return;
      }

      // Set focus-ring attribute on programmatic focus by default
      // unless explicitly disabled by `{ focusVisible: false }`.
      if (options?.focusVisible !== false) {
        this.setAttribute('focus-ring', '');
      }
    }
  };
