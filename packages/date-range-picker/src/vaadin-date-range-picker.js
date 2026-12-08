/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import '@vaadin/input-container/src/vaadin-input-container.js';
import { html, LitElement } from 'lit';
import { DisabledMixin } from '@vaadin/a11y-base/src/disabled-mixin.js';
import { FocusMixin } from '@vaadin/a11y-base/src/focus-mixin.js';
import { isElementFocused, isKeyboardActive } from '@vaadin/a11y-base/src/focus-utils.js';
import { defineCustomElement } from '@vaadin/component-base/src/define.js';
import { slotContent } from '@vaadin/component-base/src/directives/slot-content.js';
import { ElementMixin } from '@vaadin/component-base/src/element-mixin.js';
import { PolylitMixin } from '@vaadin/component-base/src/polylit-mixin.js';
import { TooltipController } from '@vaadin/component-base/src/tooltip-controller.js';
import { FieldMixin } from '@vaadin/field-base/src/field-mixin.js';
import { inputFieldShared } from '@vaadin/field-base/src/styles/input-field-shared-styles.js';
import { LumoInjectionMixin } from '@vaadin/vaadin-themable-mixin/lumo-injection-mixin.js';
import { dateRangePickerStyles } from './styles/vaadin-date-range-picker-base-styles.js';

/**
 * `<vaadin-date-range-picker>` is an input field that allows to enter a date range
 * by typing or by picking the dates from a calendar.
 *
 * ```html
 * <vaadin-date-range-picker label="Trip dates"></vaadin-date-range-picker>
 * ```
 *
 * The component is experimental and its API may change. To use it, enable
 * the following feature flag:
 *
 * ```js
 * window.Vaadin.featureFlags.dateRangePickerComponent = true;
 * ```
 *
 * ### Styling
 *
 * The following shadow DOM parts are available for styling:
 *
 * Part name            | Description
 * ---------------------|----------------
 * `label`              | The label element
 * `input-field`        | The element that wraps prefix, inputs and toggle button
 * `separator`          | The separator between the start and the end input
 * `field-button`       | Set on the toggle button
 * `toggle-button`      | The toggle button
 * `error-message`      | The error message element
 * `helper-text`        | The helper text element wrapper
 * `required-indicator` | The `required` state indicator element
 *
 * The following state attributes are available for styling:
 *
 * Attribute            | Description
 * ---------------------|---------------------------------
 * `disabled`           | Set when the element is disabled
 * `has-label`          | Set when the element has a label
 * `has-helper`         | Set when the element has helper text or slot
 * `has-error-message`  | Set when the element has an error message
 * `has-tooltip`        | Set when the element has a slotted tooltip
 * `invalid`            | Set when the element is invalid
 * `focused`            | Set when the element is focused
 * `focus-ring`         | Set when the element is keyboard focused
 * `readonly`           | Set when the element is readonly
 *
 * The following custom CSS properties are available for styling:
 *
 * Custom CSS property                                |
 * :--------------------------------------------------|
 * | `--vaadin-input-field-background`                |
 * | `--vaadin-input-field-border-color`              |
 * | `--vaadin-input-field-border-radius`             |
 * | `--vaadin-input-field-border-width`              |
 * | `--vaadin-input-field-bottom-end-radius`         |
 * | `--vaadin-input-field-bottom-start-radius`       |
 * | `--vaadin-input-field-button-text-color`         |
 * | `--vaadin-input-field-container-gap`             |
 * | `--vaadin-input-field-disabled-background`       |
 * | `--vaadin-input-field-disabled-text-color`       |
 * | `--vaadin-input-field-error-color`               |
 * | `--vaadin-input-field-error-font-size`           |
 * | `--vaadin-input-field-error-font-weight`         |
 * | `--vaadin-input-field-error-line-height`         |
 * | `--vaadin-input-field-gap`                       |
 * | `--vaadin-input-field-height`                    |
 * | `--vaadin-input-field-helper-color`              |
 * | `--vaadin-input-field-helper-font-size`          |
 * | `--vaadin-input-field-helper-font-weight`        |
 * | `--vaadin-input-field-helper-line-height`        |
 * | `--vaadin-input-field-label-aside-gap`           |
 * | `--vaadin-input-field-label-aside-text-align`    |
 * | `--vaadin-input-field-label-aside-width`         |
 * | `--vaadin-input-field-label-color`               |
 * | `--vaadin-input-field-label-font-size`           |
 * | `--vaadin-input-field-label-font-weight`         |
 * | `--vaadin-input-field-label-line-height`         |
 * | `--vaadin-input-field-padding`                   |
 * | `--vaadin-input-field-placeholder-color`         |
 * | `--vaadin-input-field-required-indicator`        |
 * | `--vaadin-input-field-required-indicator-color`  |
 * | `--vaadin-input-field-top-end-radius`            |
 * | `--vaadin-input-field-top-start-radius`          |
 * | `--vaadin-input-field-value-color`               |
 * | `--vaadin-input-field-value-font-size`           |
 * | `--vaadin-input-field-value-font-weight`         |
 * | `--vaadin-input-field-value-line-height`         |
 *
 * See [Styling Components](https://vaadin.com/docs/latest/styling/styling-components) documentation.
 *
 * @fires {CustomEvent} invalid-changed - Fired when the `invalid` property changes.
 * @fires {CustomEvent} validated - Fired whenever the field is validated.
 *
 * @attr {string} theme - The theme variants to apply to the component.
 * @customElement vaadin-date-range-picker
 * @extends HTMLElement
 */
class DateRangePicker extends FieldMixin(
  FocusMixin(DisabledMixin(ElementMixin(PolylitMixin(LumoInjectionMixin(LitElement))))),
) {
  static get is() {
    return 'vaadin-date-range-picker';
  }

  static get experimental() {
    return true;
  }

  static get styles() {
    return [inputFieldShared, dateRangePickerStyles];
  }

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

  #startInput;

  #tooltipController;

  /** @protected */
  render() {
    return html`
      <div class="vaadin-date-range-picker-container" @click="${this.#onContainerClick}">
        <div part="label" @click="${this.#onLabelClick}">
          <slot name="label"></slot>
          <span part="required-indicator" aria-hidden="true"></span>
        </div>

        <vaadin-input-container
          part="input-field"
          .readonly="${this.readonly}"
          .disabled="${this.disabled}"
          .invalid="${this.invalid}"
        >
          <slot name="prefix" slot="prefix"></slot>
          <slot name="start-input" ${slotContent(this.#renderInput('start-input'))}></slot>
          <span part="separator" aria-hidden="true">–</span>
          <slot name="end-input" ${slotContent(this.#renderInput('end-input'))}></slot>
          <div part="field-button toggle-button" slot="suffix" aria-hidden="true"></div>
        </vaadin-input-container>

        <div part="helper-text">
          <slot name="helper"></slot>
        </div>

        <div part="error-message">
          <slot name="error-message"></slot>
        </div>

        <slot name="tooltip"></slot>
      </div>
    `;
  }

  /** @protected */
  firstUpdated(props) {
    super.firstUpdated(props);

    this.#startInput = this.querySelector('[slot="start-input"]');

    this.#tooltipController = new TooltipController(this);
    this.#tooltipController.setPosition('top');
    this.addController(this.#tooltipController);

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
    if (!this.#startInput || this.disabled) {
      return;
    }

    // Only forward the native option, `focusVisible` is handled below.
    this.#startInput.focus({ preventScroll: !!options?.preventScroll });

    // Focus did not move, e.g. while hidden in a closed dialog
    if (!isElementFocused(this.#startInput)) {
      return;
    }

    // Set focus-ring attribute on programmatic focus by default
    // unless explicitly disabled by `{ focusVisible: false }`.
    if (options?.focusVisible !== false) {
      this.setAttribute('focus-ring', '');
    }
  }

  #renderInput(slot) {
    return html`
      <input type="text" slot="${slot}" autocomplete="off" .disabled="${this.disabled}" .readOnly="${this.readonly}" />
    `;
  }

  #onLabelClick() {
    this.focus({ focusVisible: isKeyboardActive() });
  }

  #onContainerClick(event) {
    // A click on the input field outside of the inputs focuses the start input.
    // Without this, the input container focuses the last input in its default slot.
    if (event.target.part.contains('input-field')) {
      this.focus({ focusVisible: isKeyboardActive() });
    }
  }
}

defineCustomElement(DateRangePicker);

export { DateRangePicker };
