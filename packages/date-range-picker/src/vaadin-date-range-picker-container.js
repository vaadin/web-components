/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import { isElementFocused } from '@vaadin/a11y-base/src/focus-utils.js';
import { defineCustomElement } from '@vaadin/component-base/src/define.js';
import { InputContainer } from '@vaadin/input-container/src/vaadin-input-container.js';

/**
 * An element used internally by `<vaadin-date-range-picker>`. Not intended to be used separately.
 *
 * @customElement vaadin-date-range-picker-container
 * @extends InputContainer
 * @private
 */
class DateRangePickerContainer extends InputContainer {
  static get is() {
    return 'vaadin-date-range-picker-container';
  }

  static get properties() {
    return {
      /**
       * Set to true to not focus the closest input on a click on the container.
       */
      noFocusOnClick: {
        type: Boolean,
        value: false,
        attribute: false,
      },
    };
  }

  #pointerDownOnContainer = false;

  /**
   * Override method from `InputContainer` to remember whether
   * the event was on the container itself, outside of the inputs.
   *
   * @param {PointerEvent} event
   * @protected
   * @override
   */
  _onPointerDown(event) {
    super._onPointerDown(event);

    this.#pointerDownOnContainer = event.target === this;
  }

  /**
   * Override method from `InputContainer` to focus
   * the input that is closest to the click position.
   *
   * @param {MouseEvent} event
   * @protected
   * @override
   */
  _onClick(event) {
    // A text selection that starts in an input and ends outside of it also
    // results in a click on the container, and must not move focus.
    if (this.noFocusOnClick || event.target !== this || !this.#pointerDownOnContainer) {
      return;
    }

    const input = this.#getClosestInput(event.clientX);
    if (input && !isElementFocused(input)) {
      input.focus();
    }
  }

  #getClosestInput(x) {
    const distance = (input) => {
      const { left, right } = input.getBoundingClientRect();
      return Math.max(left - x, x - right, 0);
    };

    const inputs = this.shadowRoot
      .querySelector('slot:not([name])')
      .assignedElements({ flatten: true })
      .filter((element) => element instanceof HTMLInputElement);

    return inputs.reduce((closest, input) => (distance(input) < distance(closest) ? input : closest), inputs[0]);
  }
}

defineCustomElement(DateRangePickerContainer);

export { DateRangePickerContainer };
