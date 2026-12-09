/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import '@vaadin/input-container/src/vaadin-input-container.js';
import { html, LitElement } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { DisabledMixin } from '@vaadin/a11y-base/src/disabled-mixin.js';
import { FocusMixin } from '@vaadin/a11y-base/src/focus-mixin.js';
import { isElementFocused, isKeyboardActive } from '@vaadin/a11y-base/src/focus-utils.js';
import { KeyboardMixin } from '@vaadin/a11y-base/src/keyboard-mixin.js';
import { defineCustomElement } from '@vaadin/component-base/src/define.js';
import { slotContent } from '@vaadin/component-base/src/directives/slot-content.js';
import { ElementMixin } from '@vaadin/component-base/src/element-mixin.js';
import { I18nMixin } from '@vaadin/component-base/src/i18n-mixin.js';
import { PolylitMixin } from '@vaadin/component-base/src/polylit-mixin.js';
import { TooltipController } from '@vaadin/component-base/src/tooltip-controller.js';
import { extractDateParts, formatISODate, parseDate } from '@vaadin/date-picker/src/vaadin-date-picker-helper.js';
import { datePickerI18nDefaults } from '@vaadin/date-picker/src/vaadin-date-picker-mixin.js';
import { FieldMixin } from '@vaadin/field-base/src/field-mixin.js';
import { inputFieldShared } from '@vaadin/field-base/src/styles/input-field-shared-styles.js';
import { LumoInjectionMixin } from '@vaadin/vaadin-themable-mixin/lumo-injection-mixin.js';
import { dateRangePickerStyles } from './styles/vaadin-date-range-picker-base-styles.js';

const DEFAULT_I18N = Object.freeze({
  referenceDate: datePickerI18nDefaults.referenceDate,
  formatDate: datePickerI18nDefaults.formatDate,
  parseDate: datePickerI18nDefaults.parseDate,
});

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
 * `has-value`          | Set when the element has a value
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
 * @fires {Event} change - Fired when the user commits a value change.
 * @fires {CustomEvent} invalid-changed - Fired when the `invalid` property changes.
 * @fires {CustomEvent} value-changed - Fired when the `value` property changes.
 * @fires {CustomEvent} validated - Fired whenever the field is validated.
 *
 * @attr {string} theme - The theme variants to apply to the component.
 * @customElement vaadin-date-range-picker
 * @extends HTMLElement
 */
class DateRangePicker extends I18nMixin(
  FieldMixin(FocusMixin(DisabledMixin(KeyboardMixin(ElementMixin(PolylitMixin(LumoInjectionMixin(LitElement))))))),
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
       * The selected range as an ISO 8601 time interval of two dates,
       * `"YYYY-MM-DD/YYYY-MM-DD"`, or an empty string when no range is selected.
       * Both the start and the end date are part of the range.
       *
       * The value only holds complete ranges. While only one of the dates is
       * entered, or text that cannot be parsed, the value is an empty string.
       * Setting a value that cannot be parsed has no effect, and the previous value is kept.
       */
      value: {
        type: String,
        value: '',
        notify: true,
        sync: true,
      },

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

      /**
       * A hint to the user of what can be entered in the start input.
       * @attr {string} start-placeholder
       */
      startPlaceholder: {
        type: String,
      },

      /**
       * A hint to the user of what can be entered in the end input.
       * @attr {string} end-placeholder
       */
      endPlaceholder: {
        type: String,
      },

      /** @private */
      __startText: {
        type: String,
        value: '',
        attribute: false,
      },

      /** @private */
      __endText: {
        type: String,
        value: '',
        attribute: false,
      },
    };
  }

  static get defaultI18n() {
    return DEFAULT_I18N;
  }

  /**
   * The object used to localize this component. To change the default
   * localization, replace this with an object that provides all properties, or
   * just the individual properties you want to change.
   *
   * The object has the following JSON structure and default values:
   * ```js
   * {
   *   // Used for adjusting the year value when parsing dates with short years.
   *   // The year values between 0 and 99 are evaluated and adjusted.
   *   // Example: for a referenceDate of 1970-10-30;
   *   //   dateToBeParsed: 40-10-30, result: 1940-10-30
   *   //   dateToBeParsed: 80-10-30, result: 1980-10-30
   *   //   dateToBeParsed: 10-10-30, result: 2010-10-30
   *   // Supported date format: ISO 8601 `"YYYY-MM-DD"` (default)
   *   // The default value is the current date.
   *   referenceDate: '',
   *
   *   // A function to format given `Object` as
   *   // date string. Object is in the format `{ day: ..., month: ..., year: ... }`
   *   // Note: The argument month is 0-based. This means that January = 0 and December = 11.
   *   formatDate: d => {
   *     // returns a string representation of the given
   *     // object in 'MM/DD/YYYY' -format
   *   },
   *
   *   // A function to parse the given text to an `Object` in the format `{ day: ..., month: ..., year: ... }`.
   *   // Must properly parse (at least) text formatted by `formatDate`.
   *   // Note: The argument month is 0-based. This means that January = 0 and December = 11.
   *   parseDate: text => {
   *     // Parses a string in 'MM/DD/YY', 'MM/DD' or 'DD' -format to
   *     // an `Object` in the format `{ day: ..., month: ..., year: ... }`.
   *   }
   * }
   * ```
   * @type {DateRangePickerI18n | undefined}
   */
  get i18n() {
    return super.i18n;
  }

  set i18n(value) {
    super.i18n = value;
  }

  #startInput;

  #endInput;

  #pointerDownOutsideInputs = false;

  #tooltipController;

  /** @type {Date | null} */
  #startDate = null;

  /** @type {Date | null} */
  #endDate = null;

  #committedValue = '';

  /** @protected */
  render() {
    return html`
      <div class="vaadin-date-range-picker-container">
        <div part="label" @click="${this.#onLabelClick}">
          <slot name="label"></slot>
          <span part="required-indicator" aria-hidden="true"></span>
        </div>

        <vaadin-input-container
          part="input-field"
          .readonly="${this.readonly}"
          .disabled="${this.disabled}"
          .invalid="${this.invalid}"
          .clickFocusDisabled="${true}"
          @pointerdown="${this.#onInputContainerPointerDown}"
          @click="${this.#onInputContainerClick}"
        >
          <slot name="prefix" slot="prefix"></slot>
          <slot
            name="start-input"
            ${slotContent(this.#renderInput('start-input', this.__startText, this.startPlaceholder, this.#onStartInput))}
          ></slot>
          <span part="separator" aria-hidden="true">–</span>
          <slot
            name="end-input"
            ${slotContent(this.#renderInput('end-input', this.__endText, this.endPlaceholder, this.#onEndInput))}
          ></slot>
          <div
            part="field-button toggle-button"
            slot="suffix"
            aria-hidden="true"
            @mousedown="${this.#onToggleButtonMouseDown}"
            @click="${this.#onToggleButtonClick}"
          ></div>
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
  willUpdate(props) {
    super.willUpdate(props);

    let datesChanged = false;

    // A value that differs from the current dates was set by the application.
    // It becomes the committed value, so that it does not count as a user change.
    if (props.has('value') && this.value !== this.#formatValue()) {
      const dates = this.#parseValue(this.value);
      if (this.value && !dates) {
        this.value = props.get('value') ?? '';
      } else {
        [this.#startDate, this.#endDate] = dates ?? [null, null];
        this.value = this.#formatValue();
        this.#committedValue = this.value;
        datesChanged = true;

        if (this.hasUpdated && this.invalid) {
          this._requestValidation();
        }
      }
    }

    if (datesChanged || props.has('__effectiveI18n')) {
      this.__startText = this.#formatDate(this.#startDate);
      this.__endText = this.#formatDate(this.#endDate);
    }
  }

  /** @protected */
  firstUpdated(props) {
    super.firstUpdated(props);

    this.#startInput = this.querySelector('[slot="start-input"]');
    this.#endInput = this.querySelector('[slot="end-input"]');

    this.#tooltipController = new TooltipController(this);
    this.#tooltipController.setPosition('top');
    this.addController(this.#tooltipController);

    if (this.autofocus && !this.disabled) {
      requestAnimationFrame(() => this.focus());
    }
  }

  /** @protected */
  updated(props) {
    super.updated(props);

    if (props.has('value')) {
      this.toggleAttribute('has-value', !!this.value);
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

  /**
   * Override method from `FocusMixin` to keep the focused state while focus
   * moves between the inputs, which are both part of the field.
   *
   * @param {FocusEvent} event
   * @return {boolean}
   * @protected
   * @override
   */
  _shouldRemoveFocus(event) {
    return !this.contains(event.relatedTarget);
  }

  /**
   * Override method from `FocusMixin` to commit typed text when focus leaves the field.
   *
   * @param {boolean} focused
   * @protected
   * @override
   */
  _setFocused(focused) {
    super._setFocused(focused);

    if (!focused) {
      this.#commitInputValues('blur');
    }
  }

  /**
   * Override method from `KeyboardMixin` to commit typed text on Enter.
   *
   * @param {KeyboardEvent} _event
   * @protected
   * @override
   */
  _onEnter(_event) {
    this.#commitInputValues('enter');
  }

  #renderInput(slot, text, placeholder, onInput) {
    return html`
      <input
        type="text"
        slot="${slot}"
        autocomplete="off"
        placeholder="${ifDefined(placeholder)}"
        .disabled="${this.disabled}"
        .readOnly="${this.readonly}"
        .value="${text}"
        @input="${onInput}"
        @change="${this.#onInputChange}"
      />
    `;
  }

  #onStartInput(event) {
    this.__startText = event.target.value;
  }

  #onEndInput(event) {
    this.__endText = event.target.value;
  }

  #onInputChange(event) {
    event.stopPropagation();
  }

  #onLabelClick() {
    this.focus({ focusVisible: isKeyboardActive() });
  }

  #onInputContainerPointerDown(event) {
    this.#pointerDownOutsideInputs = event.target === event.currentTarget;
  }

  #onInputContainerClick(event) {
    // A text selection that starts in an input and ends outside of it also
    // results in a click on the input container, and must not move focus.
    if (event.target !== event.currentTarget || !this.#pointerDownOutsideInputs) {
      return;
    }

    const input = this.#getClosestInput(event.clientX);
    if (!isElementFocused(input)) {
      input.focus();
    }
  }

  #onToggleButtonMouseDown(event) {
    // Keep focus in the focused input
    event.preventDefault();
  }

  #onToggleButtonClick() {
    if (!this.hasAttribute('focused')) {
      this.focus({ focusVisible: isKeyboardActive() });
    }
  }

  #getClosestInput(x) {
    const distance = (input) => {
      const { left, right } = input.getBoundingClientRect();
      return Math.max(left - x, x - right, 0);
    };
    return distance(this.#endInput) < distance(this.#startInput) ? this.#endInput : this.#startInput;
  }

  /**
   * @param {'blur' | 'enter'} source what caused the commit
   */
  #commitInputValues(source) {
    if (this.readonly) {
      return;
    }

    this.#startDate = this.#parseDate(this.__startText);
    this.#endDate = this.#parseDate(this.__endText);

    if (this.#startDate) {
      this.__startText = this.#formatDate(this.#startDate);
    }
    if (this.#endDate) {
      this.__endText = this.#formatDate(this.#endDate);
    }

    const committedValue = this.#committedValue;
    this.value = this.#formatValue();
    const changed = committedValue !== this.value;

    // Validate an unchanged value only on blur, and not when the document
    // lost focus, which happens on browser tab switch.
    if (changed || (source === 'blur' && document.hasFocus())) {
      this._requestValidation();
    }

    if (changed) {
      this.#committedValue = this.value;
      this.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }

  #formatValue() {
    if (!this.#startDate || !this.#endDate) {
      return '';
    }
    return `${formatISODate(this.#startDate)}/${formatISODate(this.#endDate)}`;
  }

  #parseValue(value) {
    if (!value || typeof value !== 'string') {
      return null;
    }
    const parts = value.split('/');
    const [start, end] = parts.map((part) => parseDate(part));
    if (parts.length !== 2 || !start || !end) {
      return null;
    }
    return [start, end];
  }

  #formatDate(date) {
    return date ? this.__effectiveI18n.formatDate(extractDateParts(date)) : '';
  }

  #parseDate(text) {
    if (!text) {
      return null;
    }
    const parts = this.__effectiveI18n.parseDate(text);
    const date = parts && parseDate(`${parts.year}-${parts.month + 1}-${parts.day}`);
    if (date && !isNaN(date.getTime())) {
      return date;
    }
    return null;
  }
}

defineCustomElement(DateRangePicker);

export { DateRangePicker };
